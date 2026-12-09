import { useEffect, useMemo, useState } from 'react';
import type { LoadedEntity, LoadedEvent, StaticData } from '../data/staticData.ts';
import { isRelic } from '../lib/events.ts';
import { isAlive, prehistoryStage } from '../lib/year.ts';
import type { LonLat } from '../schema/index.ts';
import { REGION_FILTERS, REGION_FILTER_INFO, unitsOf, type RegionFilter, type RegionFilterUnit } from '../schema/regions.ts';

// 국가유산 모드의 자료 (2026-12-04 사본 시험, 12-05 배포 — 노션 「전세계 사료 추가」 2.1.1 화면, 2.1.2 자료 틀의 칸).
// 국가유산은 아직 저장소에 자료 틀이 없어, 화면이 쓰는 형(Heritage)을 여기 두고 두 곳에서 어댑터로 바꿔 넣는다.
// - 선사 64건: data.events의 relic 사건(data/events/00-prehistory-sites.yaml). 자료 틀을 옮기면 relicToHeritage만 바꾼다
// - 세계유산 1,033건: public/heritage/unesco.json(scripts/make-unesco-heritage.mjs가 인계 폴더의 sites.yaml로 만듦).
//   국가유산 모드를 켤 때 한 번 읽고, 없으면 조용히 건너뛴다(2026-12-05부터 배포판에도 실음)

/** 종류: 사물(문화유산·유물) / 건물·유적 */
export type HeritageKind = 'object' | 'site';
/** 귀속 구분 (2.1.1 "귀속 구분"): 분명 / 분쟁 중 / 불명 */
export type Attribution = 'clear' | 'disputed' | 'unknown';

export const KIND_LABEL: Record<HeritageKind, string> = { object: '사물', site: '건물·유적' };
export const ATTRIBUTION_LABEL: Record<Attribution, string> = { clear: '귀속 분명', disputed: '귀속 분쟁 중', unknown: '귀속 불명' };

/** 자리: 이름과 경위도(없으면 null — 좌표가 없는 유산은 목록에만 나온다) */
export interface HeritagePlace {
  name: string;
  at: LonLat | null;
}

/** 옮겨진 내력 한 번 (2.1.1 "이동 화살표"). 해를 모르면 year 없이 표기 글만 */
export interface HeritageMove {
  from: HeritagePlace | null;
  to: HeritagePlace;
  year?: number;
  label: string;
}

export interface HeritageSource {
  label: string;
  url?: string;
}

/** 국가유산 하나. 지금 자료에 없는 칸은 null·빈 배열로 둔다(화면은 빈 칸의 줄을 그리지 않음) */
export interface Heritage {
  id: string;
  name: string;
  /** 한국 선사 자료의 시기 딱지(구석기·신석기 등). 연대 글 앞에 작게 붙인다 */
  periodTag?: string;
  kind: HeritageKind | null;
  /** 만든 나라: 역사 속 나라 항목 id. 없으면 null */
  madeBy: string | null;
  /**
   * 나라 없는 유산(2.1.1 "나라가 없는 시기의 유산", 정보창에서는 국가유산 탭의 "만든 나라 없음" 필터): 만든 집단을 나라로 특정할 수 없는 것(선사·족장 사회·유목 문화 등).
   * 나라가 만들었는데 지도에 그 나라 영토만 없는 유산(예: 하투샤-히타이트, 티칼-마야)은 여기에 넣지 않고
   * 만든 나라를 적어 국가유산으로 둔다(2026-12-04 운영자 결정)
   */
  stateless: boolean;
  /** 귀속 구분. 조사하지 않았으면 null */
  attribution: Attribution | null;
  /** 귀속 나라(현대 나라 id). 분쟁 중이면 자기 것이라 하는 나라 모두 */
  attributedTo: string[];
  /** 지금 있는 나라(현대 나라 id). 건물·유적은 서 있는 나라 */
  presentCountries: string[];
  /** 지금 있는 나라 이름(나라 항목을 찾지 못한 이름도 그대로 — 화면 표시용) */
  presentCountryNames: string[];
  /** 제작 시기: from·to 범위(정렬·구간 거르기)와 표기 글(화면). 모르면 null(목록에 나오지 않음) */
  period: { from: number; to: number | null; label: string } | null;
  /** 목록 순서를 정하는 해. 모르면 Infinity(맨 뒤에 이름순 — 선사 자료의 sortRelics와 같은 규칙) */
  sortYear: number;
  /**
   * 선사 단계(PREHISTORY의 year). 선사 단계에서 보이는 유산이면 그 단계, 아니면 null.
   * "보이는 구간"(2.1.1): 시작한 단계에만 보인다 — 두 단계에 걸친 것은 앞 단계(빙하기)
   */
  stage: number | null;
  /** 원래 자리(만든 곳·발굴지). 지도 자리 표시와 "이동할 곳"에 쓴다 */
  origin: HeritagePlace | null;
  /** 지금 있는 곳. 건물·유적은 원래 자리와 같다 */
  current: HeritagePlace | null;
  moves: HeritageMove[];
  /** 권역 단위(regions.ts). 두 권역에 걸친 것은 둘 다 */
  units: RegionFilterUnit[];
  relatedEvents: string[];
  sources: HeritageSource[];
  /** 설명 글(있으면 펼친 줄에 보인다) */
  summary?: string;
  /** 설명 글의 원문 위키백과 글 주소. 있으면 그 글은 CC BY-SA 4.0(data/LICENSE '세계유산 설명글의 예외') */
  summaryWiki?: string[];
}

// ── 100년 구간 (2.1.1 "시간 단위") ─────────────────────────

/** 보는 해가 든 100년 구간 [처음, 끝] (천문 연도). 서기는 1500–1599년, 기원전은 화면 글에 맞춰 기원전 100–1년(= -99–0) */
export function centuryBlock(year: number): [number, number] {
  if (year >= 1) {
    const start = Math.floor(year / 100) * 100;
    return [Math.max(1, start), start + 99];
  }
  const hi = Math.ceil((1 - year) / 100) * 100;
  return [1 - hi, 100 - hi];
}

export function formatCenturyBlock(year: number): string {
  const [a, b] = centuryBlock(year);
  return a >= 1 ? `${a}–${b}년` : `기원전 ${1 - a}–${1 - b}년`;
}

/**
 * 이 해의 목록에 보일까: 선사 단계면 그 단계에 시작한 것, 연도 막대의 해면 그 100년 구간에 제작이 시작된 것.
 * start는 연도 막대 왼쪽 끝 해(data.timeline.range[0])
 */
export function shownAt(h: Heritage, year: number, start: number): boolean {
  if (year < start) return h.stage === prehistoryStage(year).year;
  if (h.stage !== null || !h.period) return false;
  const [a, b] = centuryBlock(year);
  return h.period.from >= a && h.period.from <= b;
}

/**
 * 지도에 자리 표시를 둘까 (2.1.1 "시간 단위"의 "지도의 자리 표시"). 좌표가 없는 것은 두지 않는다.
 * - 선사 단계: 목록과 같이 그 단계에 시작한 것(shownAt)
 * - 만든 나라가 밝혀진 것(madeBy): 그 나라 항목이 그 해에 살아 있을 때(지도에 보일 때). 다만 제작이 시작된 100년 구간보다 앞의 해에는 두지 않는다
 *   (아직 만들어지지 않은 유산이 미리 보이지 않게, 2026-12-04 사본 시험의 판단)
 * - 그 밖: 목록과 같은 100년 구간 거르기(shownAt)
 * 권역 거르기는 하지 않는다(선사 점과 같이 권역과 상관없이 모두 보임)
 */
export function onMapAt(h: Heritage, year: number, start: number, entities: Map<string, LoadedEntity>): boolean {
  if (!h.origin?.at) return false;
  const maker = h.madeBy && year >= start ? entities.get(h.madeBy) : undefined;
  if (!maker) return shownAt(h, year, start);
  return isAlive(maker, year) && !!h.period && year >= centuryBlock(h.period.from)[0];
}

/** 보는 해가 제작 범위 안인가(줄 강조). 끝 해를 모르면 시작 해 하나로 본다. 선사 단계는 강조하지 않는다 */
export function inMaking(h: Heritage, year: number): boolean {
  return h.stage === null && !!h.period && h.period.from <= year && year <= (h.period.to ?? h.period.from);
}

/**
 * 이동할 해 (2.1.2 "이동할 해"): 제작 시기 범위의 가장 빠른 해, 선사 단계의 유산은 그 단계의 해.
 * 연도 막대 왼쪽 끝 해의 100년 구간 안이지만 그 해보다 앞이면(예: 기원전 2380년) 막대 왼쪽 끝 해로
 */
export function moveYearOf(h: Heritage, start: number): number | null {
  if (h.stage !== null) return h.stage;
  return h.period ? Math.max(h.period.from, start) : null;
}

/** 시간 순: 시작 해, 같으면 이름 */
export const byTime = (a: Heritage, b: Heritage) => a.sortYear - b.sortYear || a.name.localeCompare(b.name, 'ko');

export const inRegion = (h: Heritage, filter: RegionFilter) => filter === 'all' || h.units.includes(filter);

// ── 어댑터 ───────────────────────────────────────────────

/** 세계유산 자료의 나라 이름 가운데 지도 나라 항목 이름과 다른 것 (이름 → 현대 나라 id) */
const COUNTRY_ALIASES: Record<string, string> = {
  태국: 'thailand',
  러시아: 'russia-fed',
  오스트리아: 'austria-republic',
  이탈리아: 'italy-republic',
  조선민주주의인민공화국: 'dprk',
};

/** 선사 자료 가운데 사물(문화유산) 3건. 나머지는 건물·유적 */
const RELIC_OBJECTS = new Set(['pre-kr-golchok', 'pre-kr-jaksalchok', 'pre-kr-yunggimun']);

/** 선사 자료와 같은 세계유산(세계유산 번호 → 선사 자료 id). pre-wh-<번호>는 번호로 바로 잇고, 이름이 다른 것만 적는다 */
const RELIC_OF_UNESCO: Record<string, string> = { '1740': 'pre-kr-bangudae' };

const whcUrl = (id: string) => `https://whc.unesco.org/en/list/${id}/`;

/** 현대 나라 찾기: 지도 끝 해까지 이어지는 나라(polity) 항목을 이름으로 */
function modernCountryIndex(entities: Map<string, LoadedEntity>): Map<string, LoadedEntity> {
  const index = new Map<string, LoadedEntity>();
  for (const e of entities.values()) if (e.to === null && e.level === 'polity') index.set(e.names.ko, e);
  for (const [name, id] of Object.entries(COUNTRY_ALIASES)) {
    const e = entities.get(id);
    if (e) index.set(name, e);
  }
  return index;
}

/** 좌표가 든 권역(나라 항목을 찾지 못했을 때만). 권역 범위가 겹치면 REGION_FILTERS 순서의 앞 권역 */
function unitOfPoint([lon, lat]: LonLat): RegionFilterUnit | undefined {
  return REGION_FILTERS.find((unit) => {
    const box = REGION_FILTER_INFO[unit].bounds;
    if (!box) return false;
    const [[w, s], [e, n]] = box;
    if (lat < s || lat > n) return false;
    return (lon >= w && lon <= e) || (lon + 360 >= w && lon + 360 <= e);
  });
}

/** 세계유산 자료 한 건 (scripts/make-unesco-heritage.mjs의 출력) */
export interface UnescoSite {
  id: string;
  ko: string;
  en: string | null;
  countries: string[];
  at: LonLat | null;
  representative: boolean;
  period: { from: number; to: number | null; label: string } | null;
  links: { ko: string | null; en: string | null };
  /** 설명글(3~5문장). 쓸 사실이 모자라 비운 건과 선사 자료와 겹치는 건은 null */
  summary?: string | null;
  /** 설명글의 원문 위키백과 글 주소(설명글이 있을 때만) */
  summaryWiki?: string[];
}

function countriesOf(names: string[], index: Map<string, LoadedEntity>) {
  const found = names.flatMap((n) => index.get(n) ?? []);
  return { ids: [...new Set(found.map((e) => e.id))], entities: found };
}

/** 선사 relic 사건 → 국가유산 (어댑터). 나라 없는 유산이고, 보이는 단계는 시작한 단계(year)뿐이다 */
function relicToHeritage(event: LoadedEvent, index: Map<string, LoadedEntity>, unesco: Map<string, UnescoSite>): Heritage {
  const whId = event.id.match(/^pre-wh-(\d+)$/)?.[1] ?? Object.entries(RELIC_OF_UNESCO).find(([, id]) => id === event.id)?.[0];
  const site = whId ? unesco.get(whId) : undefined;
  // 지금 있는 나라: 세계유산 자료가 있으면 그 나라, 없으면 이름 끝 괄호(예: "쇼베 동굴 (프랑스)"), 한국 자료는 대한민국
  const names = site
    ? site.countries
    : event.id.startsWith('pre-kr-')
      ? ['대한민국']
      : (event.title.ko.match(/\(([^)]+)\)\s*$/)?.[1].split(/[·,]\s*/) ?? []);
  const place = event.places[0];
  const at = place ? (place.at as LonLat) : null;
  const kind: HeritageKind = RELIC_OBJECTS.has(event.id) ? 'object' : 'site';
  const origin = place ? { name: place.name, at } : null;
  const stage = prehistoryStage(event.year).year;
  return {
    id: event.id,
    name: event.title.ko,
    periodTag: event.period,
    kind,
    madeBy: null,
    stateless: true,
    attribution: null,
    attributedTo: [],
    presentCountries: countriesOf(names, index).ids,
    presentCountryNames: names,
    period: { from: event.sortYear ?? event.year, to: null, label: event.dateLabel ?? '' },
    sortYear: event.sortYear ?? Infinity,
    stage,
    origin,
    // 사물(박물관에 있는 것)은 지금 있는 곳을 아직 적지 않았다
    current: kind === 'site' ? origin : null,
    moves: [],
    units: [...unitsOf(event)],
    relatedEvents: [],
    sources: [...event.sources.map((label) => ({ label })), ...(whId ? [{ label: '유네스코 세계유산 목록', url: whcUrl(whId) }] : [])],
    summary: event.summary.ko,
  };
}

/**
 * 세계유산 자료 → 국가유산 (어댑터). 만든 나라·귀속은 아직 조사하지 않아 비운다.
 * 연도 막대 왼쪽 끝 해의 100년 구간보다 앞에 시작한 것은 나라 없는 유산으로 보고 시작한 선사 단계에 둔다.
 * 그 뒤에 시작한 것은 만든 나라를 조사하기 전이라 모두 국가유산으로 둔다(임시). 나라 없던 사회의 유산(예: 카호키아, 나스카)은 조사 뒤 나라 없는 유산으로 옮긴다
 */
function unescoToHeritage(site: UnescoSite, data: StaticData, index: Map<string, LoadedEntity>): Heritage {
  const { entities } = countriesOf(site.countries, index);
  const units = [...new Set(entities.flatMap((e) => unitsOf(e)))];
  const pointUnit = units.length === 0 && site.at ? unitOfPoint(site.at) : undefined;
  const firstBlock = centuryBlock(data.timeline.range[0])[0];
  const stage = site.period && site.period.from < firstBlock ? prehistoryStage(site.period.from).year : null;
  const origin = { name: site.representative ? `${site.ko} (연속 유산의 대표 자리)` : site.ko, at: site.at };
  return {
    id: `wh-${site.id}`,
    name: site.ko,
    kind: 'site',
    madeBy: null,
    stateless: stage !== null,
    attribution: null,
    attributedTo: [],
    presentCountries: [...new Set(entities.map((e) => e.id))],
    presentCountryNames: site.countries,
    period: site.period,
    sortYear: site.period?.from ?? Infinity,
    stage,
    origin,
    current: origin,
    moves: [],
    units: pointUnit ? [pointUnit] : units,
    relatedEvents: [],
    sources: [
      { label: '유네스코 세계유산 목록', url: whcUrl(site.id) },
      ...(site.links.ko ? [{ label: '위키백과', url: site.links.ko }] : []),
      ...(site.links.en ? [{ label: '위키백과(영어)', url: site.links.en }] : []),
    ],
    summary: site.summary ?? undefined,
    summaryWiki: site.summary ? site.summaryWiki : undefined,
  };
}

function buildHeritage(data: StaticData, sites: UnescoSite[]): Heritage[] {
  const index = modernCountryIndex(data.entities);
  const byId = new Map(sites.map((s) => [s.id, s]));
  const relics = data.events.filter(isRelic);
  const relicIds = new Set(relics.map((e) => e.id));
  const list = relics.map((e) => relicToHeritage(e, index, byId));
  for (const site of sites) {
    // 선사 자료와 같은 세계유산은 선사 자료 쪽 한 건만 둔다
    if (relicIds.has(`pre-wh-${site.id}`) || relicIds.has(RELIC_OF_UNESCO[site.id] ?? '')) continue;
    list.push(unescoToHeritage(site, data, index));
  }
  return list.sort(byTime);
}

// ── 불러오기 ─────────────────────────────────────────────

let unescoLoad: Promise<UnescoSite[]> | null = null;

/** 세계유산 자료. 파일이 없으면(dev 서버는 없는 주소에 index.html을 돌려줌) 빈 목록 */
function loadUnesco(): Promise<UnescoSite[]> {
  unescoLoad ??= fetch(`${import.meta.env.BASE_URL}heritage/unesco.json`)
    .then((res) => (res.ok && (res.headers.get('content-type') ?? '').includes('json') ? (res.json() as Promise<UnescoSite[]>) : []))
    .then((list) => (Array.isArray(list) ? list : []))
    .catch(() => []);
  return unescoLoad;
}

const built = new WeakMap<StaticData, { sites: UnescoSite[]; list: Heritage[] }>();
/** 받기 전(또는 없음)의 빈 목록. 여러 화면이 같은 값을 써야 만든 목록(built)을 함께 쓴다 */
const NO_SITES: UnescoSite[] = [];
let loadedSites: UnescoSite[] = NO_SITES;

/** 국가유산 목록(시간 순). 국가유산 모드일 때 세계유산 자료를 한 번 불러와 더한다 */
export function useHeritage(data: StaticData, enabled = true): Heritage[] {
  const [sites, setSites] = useState<UnescoSite[]>(loadedSites);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    loadUnesco().then((list) => {
      if (list.length) loadedSites = list;
      if (live) setSites(loadedSites);
    });
    return () => {
      live = false;
    };
  }, [enabled]);
  return useMemo(() => {
    const hit = built.get(data);
    if (hit && hit.sites === sites) return hit.list;
    const list = buildHeritage(data, sites);
    built.set(data, { sites, list });
    return list;
  }, [data, sites]);
}
