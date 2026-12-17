// 몽골의 정복 전쟁 생성기 공통 도우미 (gen.mjs와 지역 파일 jin-xixia.mjs·west.mjs·song.mjs가 씀)
// - 나라 영토: T(id, 해)는 저장소 연 단위 국경(engine.mjs, 뒤 권역이 늘린 나라는 원래 권역 모양 home/)을 넷째 자리로 정리한 것.
//   연 단위 영토는 그해 '말' 모습이라, 장면이 그해 중간이면 멸망·합병 뒤 모습이 나올 수 있다(전역 파일에서 장면마다 확인).
// - Tfull(id, 해)은 home/이 아닌 data/geo/<id>.geojson 전체 모양. 전쟁 장면(entities)은 home/ 판을 칠하므로, 뒤 권역이 늘린 땅
//   (mongol-empire의 트란스옥시아나·이란, khwarazmian-empire의 트란스옥시아나·호라산·아프가니스탄 등)을 칠할 때만 쓴다(west.mjs 장면).
// - 도형: P(경유점 다각형)·box(상자)·disc(점 둘레 원)·corridor(줄기를 따라 폭을 둔 띠). 합·교·차는 engine.mjs의 U·I·D.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { D, G, I, P, REPO, U, box, roundSafe, terrOrEmpty } from '../engine.mjs';

export { D, G, I, P, U, box };

const terrCache = new Map();
/** 그 해 나라 영토(넷째 자리로 정리. 다섯째 자리 원본끼리 합치면 polyclip이 겹친 변에서 깨짐) */
export function T(id, year) {
  const k = `${id}@${year}`;
  if (!terrCache.has(k)) terrCache.set(k, roundSafe(terrOrEmpty(id, year), 4));
  return terrCache.get(k);
}
/** 여러 나라 영토의 합 */
export const TU = (year, ...ids) => U(...ids.map((id) => T(id, year)));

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

/** 점 둘레 반지름 km인 16각형 (포위된 성의 구멍·작은 점령지) */
export function disc([x, y], km) {
  const dy = km / 111.32, dx = dy / Math.cos((y * Math.PI) / 180);
  return P([...Array(16)].map((_, k) => [x + dx * Math.cos((k * Math.PI) / 8), y + dy * Math.sin((k * Math.PI) / 8)]));
}

/** 줄기(점 목록)를 따라 양쪽으로 km씩 폭을 둔 띠 (강 골짜기·군 진로 회랑) */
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
