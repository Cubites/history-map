// 명·후금 전쟁(1618~1642)·청의 중국 정복(1644~1662) 점령 지역 geojson 생성기 (scripts/wars, 사용: npm run gen:wars [-- --only ming-qing-transition])
// - 2026-12-11: 명청 교체 전쟁 한 보기의 전역 둘을 전쟁 보기 둘로 나눴다(기간이 겹치지 않으면 다른 전쟁 보기). 생성기 이름·전역 id는 그대로 두고 출력 폴더만 전쟁마다.
// - 진영 다섯: qing(후금·청 — 1635년까지 hugeum, 1636년부터 qing을 칠함)·ming(명, 1644-04-25 장면까지)·southern-ming(남명, 1644-06-06 장면부터)·
//   shun(대순, 이자성)·daxi(대서, 장헌충과 그 뒤의 대서군). 전쟁 보기마다 전역 하나: liaodong(명·후금 전쟁 ming-hugeum-war, 진영 qing·ming)·conquest(청의 중국 정복 qing-conquest-of-china).
// - 칠하는 법(몽골의 정복 전쟁 꼴): 장면마다 그 날짜에 싸우는 나라만 YAML의 entities(그 해 나라 영토)로 칠하고, 이 생성기는
//   ① 군이 실제로 쥔 남의 땅과 ② 연 단위 영토(그해 말 모습)가 장면 날짜와 1만 km² 넘게 어긋나는 땅을 진영별 geojson 한 덩어리로 만든다
//   (YAML에서 entities 뒤에 두어 덮음). 대순·대서는 연 단위 영토가 없는 항목이고(지도에는 땅을 그리지 않음),
//   청의 중국 정복 전역은 청·남명 연 단위 영토(1644~1658 남명 땅·비운 쓰촨, 그해 말 모습)를 replaces로 쓰지 않으므로 세 진영과 청의 장악 지역 전부를 여기서 만든다.
//   휩쓸고 떠난 땅(약탈·원정)은 칠하지 않고 YAML 화살표로 보인다.
// - 도형은 경유점 다각형 ∩ 그 땅 주인 나라의 그 해 영토(저장소 연 단위 국경)다. 경유점은 '그 날짜에 어느 성·도시를 누가 쥐었나'를 이은 어림이고,
//   이름 붙은 지명 좌표는 위키백과 API 좌표(전역 파일마다 표 C), 함락·항복 날짜는 위키백과 전쟁·전투 문서로 확인했다. 지도 그림을 따라 그리지 않았다.
// 전역마다 파일 하나: 장면 정의와 그 전역 지명 좌표는 liaodong.mjs·conquest.mjs, 공통 도우미는 lib.mjs.
//   각 전역 파일은 scenes()가 [{ date, parts: { 진영: [도형, 설명] } }]를 돌려준다. 새 전역 파일은 아래 THEATERS에 한 줄 더한다.
// 출력: <data/wars>/<전쟁 id>/<전역>/<날짜>-<진영>.geojson (ming-hugeum-war/liaodong·qing-conquest-of-china/conquest, 좌표 소수 넷째 자리, 땅이 없는 진영은 파일을 만들지 않음).
//   YAML(cn-06-ming-hugeum-war.yaml·cn-07-qing-conquest-of-china.yaml)은 손으로 쓴 파일이라 쓰지 않는다.
import path from 'node:path';
import { G, WARS, resetDir, roundSafe, writeGeojson } from '../engine.mjs';
import { scenes as liaodong } from './liaodong.mjs';
import { scenes as conquest } from './conquest.mjs';

/** [전역 id, 전쟁 id(출력 폴더), 장면 목록] — 전역 파일을 더하면 여기에 한 줄 */
const THEATERS = [
  ['liaodong', 'ming-hugeum-war', liaodong()],
  ['conquest', 'qing-conquest-of-china', conquest()],
];

for (const [, war] of THEATERS) resetDir(path.join(WARS, war));

const written = [];
for (const [theater, war, list] of THEATERS) {
  for (const s of list) {
    for (const [faction, [coords, note]] of Object.entries(s.parts).sort(([a], [b]) => a.localeCompare(b))) {
      // 여섯째 자리로 퇴화 고리를 먼저 정리하고 넷째 자리로, 1km² 미만 조각(경유점 다각형과 나라 경계가 스친 부스러기)은 뺀다
      const r = roundSafe(roundSafe(coords, 6), 4).filter((poly) => G.areaKm2([poly]) >= 1);
      if (!r.length) continue;
      writeGeojson(path.join(WARS, war, theater, `${s.date}-${faction}.geojson`), r, { note });
      written.push(`${war}/${theater}/${s.date}-${faction}`);
    }
  }
}
console.log(`명·후금 전쟁·청의 중국 정복: geojson ${written.length}개`);
console.log(written.join('\n'));
