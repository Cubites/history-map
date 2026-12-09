// 국가유산 모드의 세계유산 자료 만들기 (2026-12-05 배포).
// 인계 폴더의 sites.yaml(세계유산 문화·복합 1,033건)을 앱이 바로 읽을 작은 JSON(public/heritage/unesco.json)으로 바꾼다.
// 앱은 국가유산 모드를 켤 때 이 파일을 한 번 읽고, 없으면 조용히 건너뛴다(src/heritage/heritage.ts).
// 쓰는 법(저장소 폴더에서): node scripts/make-unesco-heritage.mjs [sites.yaml 경로]
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

const here = dirname(fileURLToPath(import.meta.url));
const src = process.argv[2] ?? 'E:/Claude_collection/history-map-handoff/unesco-heritage/sites.yaml';
const sites = YAML.parse(readFileSync(src, 'utf8'));

/** 천문 연도를 화면 글로 (기원전 N년 = 1-N) */
const yearText = (y) => (y <= 0 ? `기원전 ${1 - y}년` : `${y}년`);
const centuryText = (y) => (y <= 0 ? `기원전 ${Math.ceil((1 - y) / 100)}세기` : `${Math.ceil(y / 100)}세기`);

/**
 * 표기 글: sites.yaml의 period.label을 그대로 쓴다. 다만 위키데이터 값만 있는 건은 label이 "위키데이터 제작 시기 801년(정밀도 7)"처럼
 * 출처 설명이라, 정밀도대로 "9세기"·"1719년"·"1710년대" 꼴로 바꾼다. label이 없으면 범위로 만든다
 */
function labelOf(p) {
  const wd = typeof p.label === 'string' && p.label.match(/^위키데이터 제작 시기 (-?\d+)년\(정밀도 (\d+)\)$/);
  if (wd) {
    const [y, precision] = [Number(wd[1]), Number(wd[2])];
    if (precision <= 7) return centuryText(y);
    if (precision === 8) return y > 0 ? `${Math.floor(y / 10) * 10}년대` : yearText(y) + ' 무렵';
    return yearText(y);
  }
  if (p.label) return p.label;
  if (p.to == null || p.to === p.from) return yearText(p.from);
  return `${yearText(p.from)}~${yearText(p.to)}`;
}

const out = sites.map((s) => {
  const p = s.period && s.period.from != null ? s.period : null;
  const at = Array.isArray(s.coord?.value) ? [s.coord.value[1], s.coord.value[0]] : null; // sites.yaml은 [위도, 경도] → 앱은 [경도, 위도]
  return {
    id: String(s.unesco_id),
    ko: s.name.ko,
    en: s.name.en ?? null,
    countries: (s.countries ?? []).map((c) => c.ko),
    at,
    representative: !!s.coord?.representative,
    period: p ? { from: p.from, to: p.to ?? null, label: labelOf(p) } : null,
    links: { ko: s.links?.ko ?? null, en: s.links?.en ?? null },
    summary: s.summary?.ko ?? null,
    // 설명글의 원문 위키백과 글 주소(CC BY-SA 4.0 표기용). 글이 없으면 넣지 않는다
    ...(s.summary?.ko && s.summary.wiki?.length ? { summaryWiki: s.summary.wiki } : {}),
  };
});

const file = join(here, '..', 'public', 'heritage', 'unesco.json');
writeFileSync(file, JSON.stringify(out));
console.log(`${out.length}건 → ${file} (시기 없음 ${out.filter((s) => !s.period).length}건, 좌표 없음 ${out.filter((s) => !s.at).length}건)`);
