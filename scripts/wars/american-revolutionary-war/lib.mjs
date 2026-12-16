// 미국 독립 전쟁 생성기 공통 도우미 (gen.mjs와 장면 파일 scenes.mjs가 씀)
// - 명청 교체 생성기의 도우미(ming-qing-transition/lib.mjs)를 그대로 다시 내보낸다: T(id, 해)·disc(점, km)·corridor(줄기, km)·inside·areaKm2 등.
//   T는 저장소 연 단위 국경(engine.mjs)을 넷째 자리로 정리한 것이다. usa·식민지 항목·province-of-quebec 국경을 고치면 이 전쟁 점령 파일도 다시 만들어진다.
export { D, G, I, P, T, U, areaKm2, box, corridor, disc, inside } from '../ming-qing-transition/lib.mjs';
