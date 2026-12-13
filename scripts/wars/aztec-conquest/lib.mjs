// 스페인의 아즈텍 정복 생성기 공통 도우미 (gen.mjs와 전역 파일 mexico.mjs가 씀)
// - 나라 영토: Tfull(id, 해)은 data/geo/<id>.geojson 전체 모양의 그 해 영토(넷째 자리로 정리). 이 전쟁의 나라들(aztec·new-spain-viceroyalty)은
//   data/geo/home/ 판이 없어 전체 판이 곧 화면이 칠하는 모양이다(2026-12-13 잼). 연 단위 영토는 그해 '말' 모습이라 장면 날짜와 어긋날 수 있다(mexico.mjs 머리의 표).
// - frag(…id): 저장소 행정구역 조각(data/base/fragments, Natural Earth admin-1)을 합친 것. 예: frag('MX-TLA') = 지금의 틀락스칼라주(남북 전쟁 생성기와 같은 loadFragments).
// - 도형: P(경유점 다각형)·box(상자)·disc(점 둘레 원). 합·교·차는 engine.mjs의 U·I·D.
// - inside(점, 도형)·areaKm2(도형): 장면 확인용.
// 알렉산드로스 원정 생성기(lib.mjs)와 같은 꼴이지만, 한쪽을 고쳐도 다른 전쟁 결과가 바뀌지 않게 따로 둔다. 잉카 정복 생성기도 이 파일을 import해 쓸 수 있다.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { D, G, I, P, REPO, U, box, repoModule, roundSafe } from '../engine.mjs';

export { D, G, I, P, U, box };

const fullCache = new Map();
/** data/geo/<id>.geojson 전체 모양의 그 해 영토(넷째 자리로 정리. 다섯째 자리 원본끼리 합치면 polyclip이 겹친 변에서 깨짐) */
export function Tfull(id, year) {
  const k = `${id}@${year}`;
  if (!fullCache.has(k)) {
    const fc = JSON.parse(readFileSync(path.join(REPO, 'data', 'geo', `${id}.geojson`), 'utf8'));
    const parts = fc.features.filter((f) => f.properties.from <= year && (f.properties.to == null || year < f.properties.to)).map((f) => G.toMulti(f.geometry));
    fullCache.set(k, roundSafe(U(...parts), 4));
  }
  return fullCache.get(k);
}

const fragCache = new Map();
let fragLib = null;
/** 아메리카 행정구역 조각(admin-1)을 합친 도형 (넷째 자리로 정리) */
export async function loadFrag() {
  if (!fragLib) {
    const { loadFragments } = await repoModule('scripts/geo/lib.mjs');
    fragLib = loadFragments('americas');
  }
  return fragLib;
}
export function frag(...ids) {
  const k = ids.join(',');
  if (!fragCache.has(k)) {
    if (!fragLib) throw new Error('frag: loadFrag()를 먼저 기다려야 함');
    fragCache.set(k, roundSafe(fragLib.F(...ids), 4));
  }
  return fragCache.get(k);
}

/** 빌드가 진영 덩어리를 자르는 상자(전역 bounds에 사방 폭의 1/4 여백: scripts/build-data/wars.ts boundsBox) */
export function buildBox([[w, s], [e, n]]) {
  const dx = (e - w) / 4, dy = (n - s) / 4;
  return box(w - dx, s - dy, e + dx, n + dy);
}

/** 점 둘레 반지름 km인 16각형 (동맹 도시·거점) */
export function disc([x, y], km) {
  const dy = km / 111.32, dx = dy / Math.cos((y * Math.PI) / 180);
  return P([...Array(16)].map((_, k) => [x + dx * Math.cos((k * Math.PI) / 8), y + dy * Math.sin((k * Math.PI) / 8)]));
}

/** 점이 도형(MultiPolygon 좌표) 안에 있는가 — 짝홀 규칙, 구멍 포함 */
export function inside([x, y], mp) {
  let hit = false;
  for (const poly of mp) {
    for (const ring of poly) {
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i], [xj, yj] = ring[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
      }
    }
  }
  return hit;
}

/** 넓이 km² */
export const areaKm2 = (mp) => (mp.length ? G.areaKm2(mp) : 0);
