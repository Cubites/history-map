import { useEffect, useState } from 'react';
import { PREHISTORY, formatYear, prehistoryStage } from '../lib/year.ts';
import { REGION_FILTERS, REGION_FILTER_INFO, type RegionFilter, type RegionFilterUnit } from '../schema/regions.ts';
import type { Heritage } from './heritage.ts';

// 생활상 블럭 (노션 「전세계 사료 추가」 2.1.1 "시대 생활상 글의 자리", 2.1.2 "시대 생활상 글").
// public/heritage/life.json(scripts/make-life.mjs가 data/life/<권역>.yaml로 만듦)을 국가유산 모드에서 한 번 읽는다. 없으면 빈 목록.
// 사건 지도의 선사 시대 항목 '시대 특징'도 이 자료를 쓴다(전에 사건 자료의 tags era 글 2건이던 것을 블럭으로 나눠 옮김)

/** 단위: 권역 / 국가(지도의 역사 속 나라 항목) / 지역(그 시대 지명) */
export type LifeUnit = 'region' | 'country' | 'area';
/** 글의 갈래 */
export type LifeTopic = '의식주' | '생업·경제' | '신분·가족' | '신앙·풍습';

export interface LifeBlock {
  id: string;
  /** 블럭이 속한 권역(자료 파일 이름) */
  region: RegionFilterUnit;
  unit: LifeUnit;
  /** country: 나라 항목 id */
  entity?: string;
  /** area: 그 시대 지명(현대 지명) */
  area?: string;
  /** country·area: 다루는 오늘날 나라 이름(세계유산 자료의 나라 이름 표기) */
  modern: string[];
  era: string;
  from: number;
  to: number;
  topic: LifeTopic;
  title: string;
  text: string;
  /** 글에 이름이 나오는 국가유산 id (Heritage.id — 선사 자료는 사건 id, 세계유산은 wh-<번호>) */
  heritage: string[];
  sources: string[];
}

/** 출처에 위키백과 글 주소가 있는 블럭 — 그 글은 CC BY-NC-SA가 아니라 CC BY-SA 4.0을 따른다(data/LICENSE '생활상 블럭의 예외') */
const WIKIPEDIA_URL = /https?:\/\/(?:[\w-]+\.)*wikipedia\.org\//i;
export const isWikiDerived = (b: Pick<LifeBlock, 'sources'>): boolean => b.sources.some((s) => WIKIPEDIA_URL.test(s));
export const CC_BY_SA_URL = 'https://creativecommons.org/licenses/by-sa/4.0/deed.ko';

const UNIT_ORDER: LifeUnit[] = ['region', 'country', 'area'];
const TOPIC_ORDER: LifeTopic[] = ['의식주', '생업·경제', '신분·가족', '신앙·풍습'];
const UNIT_LABEL: Record<LifeUnit, string> = { region: '권역', country: '국가', area: '지역' };

/** 단위 꼬리표: "권역 · 동아시아" / "국가 · 고려" / "지역 · 강남(장쑤·저장)" */
export function lifeUnitLabel(b: LifeBlock, entityName: (id: string) => string): string {
  const name = b.unit === 'region' ? REGION_FILTER_INFO[b.region].short : b.unit === 'country' ? entityName(b.entity ?? '') : (b.area ?? '');
  return `${UNIT_LABEL[b.unit]} · ${name}`;
}

/** 블럭의 해 글. 2만 년보다 먼 과거에서 시작하면 시대 이름만 보이므로 빈 글 */
export function lifeYears(b: LifeBlock): string {
  if (1 - b.from >= 20000) return '';
  if (b.to <= 0) return `기원전 ${1 - b.from}–${1 - b.to}년`;
  return `${formatYear(b.from)}–${formatYear(b.to)}`;
}

/**
 * 보는 해의 범위: 선사 단계면 그 단계 전체(다음 단계 시작 앞까지, 마지막 단계는 연도 막대 왼쪽 끝 해 앞까지), 아니면 그 해 하나.
 * start는 연도 막대 왼쪽 끝 해(data.timeline.range[0])
 */
function viewSpan(year: number, start: number): [number, number] {
  if (year >= start) return [year, year];
  const i = PREHISTORY.findIndex((s) => s.year === prehistoryStage(year).year);
  return [PREHISTORY[i].from, i + 1 < PREHISTORY.length ? PREHISTORY[i + 1].from - 1 : start - 1];
}

/** 이 해에 보일까: 보는 해(선사 단계면 그 단계)가 블럭의 해 범위와 겹침 */
export function lifeShownAt(b: LifeBlock, year: number, start: number): boolean {
  const [a, z] = viewSpan(year, start);
  return b.from <= z && a <= b.to;
}

/** 블럭 차례: 권역(REGION_FILTERS 차례) → 단위(권역 → 국가 → 지역) → 국가는 나라끼리 모음 → 시작 해 → 갈래 */
export const byLifeOrder = (a: LifeBlock, b: LifeBlock) =>
  REGION_FILTERS.indexOf(a.region) - REGION_FILTERS.indexOf(b.region) || UNIT_ORDER.indexOf(a.unit) - UNIT_ORDER.indexOf(b.unit) ||
  (a.entity ?? '').localeCompare(b.entity ?? '') ||
  a.from - b.from ||
  TOPIC_ORDER.indexOf(a.topic) - TOPIC_ORDER.indexOf(b.topic);

/** 생활상 탭에 보일 블럭(권역 고르기를 따름, '전체'면 모든 권역) */
export function lifeAt(blocks: LifeBlock[], year: number, start: number, filter: RegionFilter): LifeBlock[] {
  return blocks.filter((b) => (filter === 'all' || b.region === filter) && lifeShownAt(b, year, start)).sort(byLifeOrder);
}

/** 이 국가유산에 맞는 블럭인가: 만든 나라가 같거나, 블럭이 다루는 오늘날 나라에 그 유산이 있음 */
export const lifeMatches = (b: LifeBlock, h: Heritage) => (!!h.madeBy && b.entity === h.madeBy) || b.modern.some((n) => h.presentCountryNames.includes(n));

/**
 * "이 무렵의 생활" 링크의 갈 곳: 그 유산의 권역 가운데 보는 해에 보일 블럭이 있는 첫 권역과, 그 가운데 맞는 블럭 id.
 * 보일 블럭이 없으면 null(링크를 붙이지 않음)
 */
export function lifeLinkOf(blocks: LifeBlock[], h: Heritage, year: number, start: number): { region: RegionFilterUnit; ids: string[] } | null {
  for (const region of h.units) {
    const shown = lifeAt(blocks, year, start, region);
    if (shown.length) return { region, ids: shown.filter((b) => lifeMatches(b, h)).map((b) => b.id) };
  }
  return null;
}

// ── 불러오기 ─────────────────────────────────────────────

let lifeLoad: Promise<LifeBlock[]> | null = null;

/** 파일이 없으면(dev 서버는 없는 주소에 index.html을 돌려줌) 빈 목록 */
function loadLife(): Promise<LifeBlock[]> {
  lifeLoad ??= fetch(`${import.meta.env.BASE_URL}heritage/life.json`)
    .then((res) => (res.ok && (res.headers.get('content-type') ?? '').includes('json') ? (res.json() as Promise<LifeBlock[]>) : []))
    .then((list) => (Array.isArray(list) ? list : []))
    .catch(() => []);
  return lifeLoad;
}

const NO_LIFE: LifeBlock[] = [];
let loadedLife: LifeBlock[] = NO_LIFE;

/** 생활상 블럭 전부. enabled일 때 한 번 불러온다(여러 화면이 같은 배열을 함께 씀) */
export function useLife(enabled = true): LifeBlock[] {
  const [blocks, setBlocks] = useState<LifeBlock[]>(loadedLife);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    loadLife().then((list) => {
      if (list.length) loadedLife = list;
      if (live) setBlocks(loadedLife);
    });
    return () => {
      live = false;
    };
  }, [enabled]);
  return blocks;
}
