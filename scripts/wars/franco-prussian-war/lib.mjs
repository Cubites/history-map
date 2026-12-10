// 프로이센-프랑스 전쟁 생성기 공통 도우미 (gen.mjs와 장면 파일 france.mjs가 씀). 7년 전쟁 lib.mjs와 같은 꼴
// - 나라 영토: T(id, 해)는 저장소 연 단위 국경(engine.mjs, home/ 판이 있으면 그것)을 넷째 자리로 정리한 것.
//   연 단위 영토는 그해 '말' 모습이다: france 판은 1860~1871(알자스-로렌 포함)·1871~1919(뺌), 독일 쪽은 north-german-confederation·south-german-states 1866~1871, german-empire 1871~1918.
//   이 전쟁에서 칠하는 나라는 모두 home/ 판이 없어 장면(entities)과 생성기가 같은 모양을 쓴다.
// - 도형: P(경유점 다각형)·box(상자)·disc(점 둘레 16각형)·corridor(줄기를 따라 폭을 둔 띠). 합·교·차는 engine.mjs의 U·I·D.
// - 행정구역 조각: frag(권역)는 scripts/geo/lib.mjs의 loadFragments(권역).F (data/base/fragments, Natural Earth admin-1 — 프랑스는 데파르트망 FR-xx, 읽기만 함).
// - inside(점, 도형)·areaKm2(도형): 장면 확인용(전선 도시가 어느 쪽인지, 넓이).
import { D, G, I, P, U, box, repoModule, roundSafe, terrOrEmpty } from '../engine.mjs';

export { D, G, I, P, U, box };

const { loadFragments } = await repoModule('scripts/geo/lib.mjs');
/** 행정구역 조각 묶음의 F(...id) — 권역 이름은 data/base/fragments/<권역>.topo.json */
export const frag = (region) => loadFragments(region).F;

const terrCache = new Map();
/** 그 해 나라 영토(넷째 자리로 정리. 다섯째 자리 원본끼리 합치면 polyclip이 겹친 변에서 깨짐) */
export function T(id, year) {
  const k = `${id}@${year}`;
  if (!terrCache.has(k)) terrCache.set(k, roundSafe(terrOrEmpty(id, year), 4));
  return terrCache.get(k);
}
/** 여러 나라 영토의 합 */
export const TU = (year, ...ids) => U(...ids.map((id) => T(id, year)));

/** 점 둘레 반지름 km인 16각형 (포위되어 버틴 요새의 구멍) */
export function disc([x, y], km) {
  const dy = km / 111.32, dx = dy / Math.cos((y * Math.PI) / 180);
  return P([...Array(16)].map((_, k) => [x + dx * Math.cos((k * Math.PI) / 8), y + dy * Math.sin((k * Math.PI) / 8)]));
}

/** 줄기(점 목록)를 따라 양쪽으로 km씩 폭을 둔 띠 (강 기슭을 따라 자르는 띠) */
export function corridor(pts, km) {
  const parts = pts.map((p) => disc(p, km));
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const lat = (a[1] + b[1]) / 2, kx = 111.32 * Math.cos((lat * Math.PI) / 180), ky = 111.32;
    const vx = (b[0] - a[0]) * kx, vy = (b[1] - a[1]) * ky, len = Math.hypot(vx, vy);
    const nx = (-vy / len) * km / kx, ny = (vx / len) * km / ky;
    parts.push(P([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]));
  }
  return U(...parts);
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
