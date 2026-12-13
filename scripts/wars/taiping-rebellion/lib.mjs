// 태평천국 운동 생성기 공통 도우미 (gen.mjs와 전역 파일 yangtze.mjs가 씀)
// - 명청 교체 생성기의 도우미(ming-qing-transition/lib.mjs)를 그대로 다시 내보낸다: T(id, 해)·disc(점, km)·corridor(점들, km)·inside·areaKm2 등.
//   T는 저장소 연 단위 국경(engine.mjs, home/ 판)을 넷째 자리로 정리한 것이다. 그 파일을 고치면 이 전쟁 점령 파일도 다시 만들어진다.
// - blob(점들, km): 여러 성(城)을 둘러싼 땅 — 점마다 km 원을 그리고 그 꼭짓점들의 볼록 껍질. 이어진 고을 묶음(안후이 서남부·장시 중부)에 쓴다.
import { convexHull } from '../engine.mjs';
import { D, G, I, P, T, U, areaKm2, box, corridor, disc, inside } from '../ming-qing-transition/lib.mjs';
import { repoModule } from '../engine.mjs';

export { D, G, I, P, T, U, areaKm2, box, corridor, disc, inside };

/** 점들을 km 여유를 두고 감싼 볼록 껍질 */
export function blob(pts, km) {
  const verts = pts.flatMap((p) => disc(p, km)[0][0].slice(0, -1)); // 16각형(닫는 점 뺌)
  return P(convexHull(verts));
}

const { loadFragments } = await repoModule('scripts/geo/lib.mjs');
/** 중국 성 조각(data/base/fragments/china — Natural Earth admin-1, 지금 성 경계). 읽기만 한다 */
export const { F } = loadFragments('china');
