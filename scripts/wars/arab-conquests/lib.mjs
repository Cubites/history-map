// 아랍의 정복 전쟁 생성기 공통 도우미 (gen.mjs와 전역 파일 west.mjs·east.mjs가 씀)
// - 나라 영토: T(id, 해)는 저장소 연 단위 국경(engine.mjs, 뒤 권역이 늘린 나라는 원래 권역 모양 data/geo/home/)을 넷째 자리로 정리한 것.
//   연 단위 영토는 그해 '말' 모습이라, 장면이 그해 중간이면 정복·철수 뒤 모습이 나올 수 있다(전역 파일에서 장면마다 확인).
// - Tfull(id, 해)은 home/이 아닌 data/geo/<id>.geojson 전체 모양. 전쟁 장면의 entities는 home/ 판을 칠하는데, 이 전쟁의 두 칼리프국과 동로마는
//   home 판이 전체 판과 다르다(2026-12-13 잼: umayyad-caliphate home은 이베리아만, byzantine-empire home은 레반트·이집트·아프리카가 빠짐,
//   rashidun-caliphate·sasanian-empire는 home = 전체). 그래서 이 나라들은 전체 판을 빌드 상자로 자른 geojson으로 칠한다.
// - 도형: P(경유점 다각형)·box(상자)·disc(점 둘레 원). 합·교·차는 engine.mjs의 U·I·D.
// - inside(점, 도형)·areaKm2(도형): 장면 확인용.
// 몽골의 정복 전쟁·30년 전쟁 생성기(lib.mjs)와 같은 꼴이지만, 한쪽을 고쳐도 다른 전쟁 결과가 바뀌지 않게 따로 둔다.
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
    fullCache.set(k, roundSafe(U(...parts), 4));
  }
  return fullCache.get(k);
}

/** 빌드가 진영 덩어리를 자르는 상자(전역 bounds에 사방 폭의 1/4 여백: scripts/build-data/wars.ts boundsBox) */
export function buildBox([[w, s], [e, n]]) {
  const dx = (e - w) / 4, dy = (n - s) / 4;
  return box(w - dx, s - dy, e + dx, n + dy);
}

/** 점 둘레 반지름 km인 16각형 (버틴 요새의 구멍·작은 점령지) */
export function disc([x, y], km) {
  const dy = km / 111.32, dx = dy / Math.cos((y * Math.PI) / 180);
  return P([...Array(16)].map((_, k) => [x + dx * Math.cos((k * Math.PI) / 8), y + dy * Math.sin((k * Math.PI) / 8)]));
}

// 시리아 북부·자지라 위쪽의 빈 땅: 저장소 연 단위 국경은 637년부터 안티오키아·에데사·사모사타·아미다 둘레(642년 빈 땅 약 8.9만 km², 그 가운데 아래 선 안쪽 약 6만 km²를 덮음)를 어느 나라에도 넣지 않는다
//   (rashidun-caliphate·umayyad-caliphate·byzantine-empire 모두 비움, 2026-12-13 잼). 안티오키아는 637~638년, 에데사·아미다는 639~640년 아랍군에 넘어갔으므로
//   (위키백과 「Muslim conquest of the Levant」), 이 전쟁 화면에서는 637년 뒤 장면에서 이 빈 땅을 칼리프국으로 덮는다(몽골의 정복 전쟁 west 1221 꼴).
//   북쪽 선은 아마누스산맥 동쪽 기슭 → 마라시 남쪽 → 사모사타 북쪽 → 아미다 북쪽 → 티그리스강 상류의 어림(타우루스산맥 남쪽 기슭)이고,
//   그 북쪽의 타우루스·아르메니아 고원과 킬리키아는 오래 양쪽이 비워 둔 변경이라 덮지 않는다. 연 단위 국경 쪽은 결과 노트 '후보'.
const NORTH_SYRIA = P([
  [35.75, 35.8], [35.75, 36.55], [36.3, 36.95], [36.9, 37.35], [37.6, 37.55], [38.48, 37.75], [39.4, 37.95], [40.5, 38.15], [41.6, 38.05], [42.4, 37.3], [42.4, 35.8],
]);
/** 그 해 시리아 북부·자지라 위쪽 빈 땅(칼리프국·동로마·사산 전체 판 어디에도 들지 않는 곳) — 637년 뒤 장면에서 칼리프국에 더한다 */
export const northSyriaGap = (year) =>
  D(NORTH_SYRIA, Tfull('rashidun-caliphate', year), Tfull('umayyad-caliphate', year), Tfull('byzantine-empire', year), Tfull('sasanian-empire', year));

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
