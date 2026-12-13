// 제2차 포에니 전쟁 생성기 공통 도우미 (gen.mjs와 전역 파일 med.mjs가 씀)
// - 나라 영토: T(id, 해)는 저장소 연 단위 국경(engine.mjs, 뒤 권역이 늘린 나라는 원래 권역 모양 data/geo/home/)을 넷째 자리로 정리한 것.
//   연 단위 영토는 그해 '말' 모습이라, 장면이 그해 중간이면 그해 뒤에 바뀐 모습이 나올 수 있다(med.mjs에서 장면마다 확인).
//   해는 천문 연도다(기원전 218년 = -217). 나라 영토의 from·to도 천문 연도라 from <= 해 < to 비교가 음수 해에서도 그대로 맞다.
// - Tfull(id, 해)은 home/이 아닌 data/geo/<id>.geojson 전체 모양. 전쟁 장면의 entities는 home/ 판을 칠하는데, 이 전쟁의 카르타고는
//   home 판이 전체 판과 다르다(2026-12-13 잼: carthage home은 기원전 218년 판(-218~-217)부터 이베리아 몫만이고, 아프리카 본토가 빠짐).
//   roman-republic은 home = 전체지만 장면마다 같은 꼴로 칠하려고 두 진영 모두 전체 판을 빌드 상자로 자른 geojson으로 칠한다(아랍의 정복 전쟁 꼴).
// - 도형: P(경유점 다각형)·box(상자)·disc(점 둘레 원). 합·교·차는 engine.mjs의 U·I·D.
// - inside(점, 도형)·areaKm2(도형): 장면 확인용.
// 알렉산드로스 원정 생성기(lib.mjs)와 같은 꼴이지만, 한쪽을 고쳐도 다른 전쟁 결과가 바뀌지 않게 따로 둔다.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { D, G, I, P, REPO, U, box, roundSafe, terrOrEmpty } from '../engine.mjs';

export { D, G, I, P, U, box };

const terrCache = new Map();
/** 그 해 나라 영토(home 판, 넷째 자리로 정리. 다섯째 자리 원본끼리 합치면 polyclip이 겹친 변에서 깨짐) */
export function T(id, year) {
  const k = `${id}@${year}`;
  if (!terrCache.has(k)) terrCache.set(k, roundSafe(terrOrEmpty(id, year), 4));
  return terrCache.get(k);
}

const fullCache = new Map();
/** home/이 아닌 전체 모양의 그 해 영토(뒤 권역이 늘린 땅까지, 넷째 자리로 정리) */
export function Tfull(id, year) {
  const k = `${id}@${year}`;
  if (!fullCache.has(k)) {
    const fc = JSON.parse(readFileSync(path.join(REPO, 'data', 'geo', `${id}.geojson`), 'utf8'));
    const parts = fc.features.filter((f) => f.properties.from <= year && (f.properties.to == null || year < f.properties.to)).map((f) => G.toMulti(f.geometry));
    fullCache.set(k, parts.length ? roundSafe(U(...parts), 4) : []);
  }
  return fullCache.get(k);
}

/** 빌드가 진영 덩어리를 자르는 상자(전역 bounds에 사방 폭의 1/4 여백: scripts/build-data/wars.ts boundsBox) */
export function buildBox([[w, s], [e, n]]) {
  const dx = (e - w) / 4, dy = (n - s) / 4;
  return box(w - dx, s - dy, e + dx, n + dy);
}

/** 점 둘레 반지름 km인 16각형 (도시와 그 둘레 땅·버틴 성) */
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
