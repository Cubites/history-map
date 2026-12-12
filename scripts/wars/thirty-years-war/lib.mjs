// 30년 전쟁 생성기 공통 도우미 (gen.mjs와 장면 파일 empire.mjs가 씀)
// - 나라 영토: T(id, 해)는 저장소 연 단위 국경(engine.mjs — 뒤 권역이 늘린 나라는 원래 권역 모양 data/geo/home/, 이 전쟁에서 칠하는 나라는 home/ 판이 없음)을
//   넷째 자리로 정리한 것. 연 단위 영토는 그해 '말' 모습이라 장면 날짜와 어긋나지 않는지 empire.mjs에서 장면마다 적는다.
// - 도형: P(경유점 다각형)·box(상자)·disc(점 둘레 원). 합·교·차는 engine.mjs의 U·I·D.
// - 행정구역 조각: frag(권역)는 scripts/geo/lib.mjs의 loadFragments(권역).F (data/base/fragments, Natural Earth admin-1, 읽기만 함).
// - inside(점, 도형)·areaKm2(도형): 장면 확인용(전선 도시가 어느 쪽인지, 넓이).
// 7년 전쟁 생성기(seven-years-war/lib.mjs)와 같은 꼴이지만, 한쪽을 고쳐도 다른 전쟁 결과가 바뀌지 않게 따로 둔다.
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

/** 점 둘레 반지름 km인 16각형 (버틴 요새의 구멍·작은 점령지) */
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
