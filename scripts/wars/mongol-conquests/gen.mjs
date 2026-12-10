// 몽골의 정복 전쟁(1205~1279) 점령 지역 geojson 생성기 (scripts/wars, 사용: npm run gen:wars [-- --only mongol-conquests])
// - 진영 여덟(나라마다 하나): mongol(몽골 제국, 1271부터 원)·xixia(서하)·jin(금)·song(송)·khwarazm(호라즘)·rus(루스 공국들)·hungary(헝가리·폴란드)·abbasid(아바스 칼리프국).
//   전역 셋: jin-xixia(서하·금 정복 1205~1234)·west(호라즘·서방 원정 1219~1258)·song(남송 정복 1235~1279).
// - 칠하는 법(나폴레옹 전쟁 꼴): 장면마다 그 전역에서 그 날짜에 싸우는 나라만 YAML의 entities(그 해 나라 영토)로 칠하고, 이 생성기는
//   ① 군이 실제로 쥔 남의 땅과 ② 연 단위 영토(그해 말 모습)가 장면 날짜와 1만 km² 넘게 어긋나는 땅만 진영별 geojson 한 덩어리로 만든다
//   (YAML에서 entities 뒤에 두어 덮음). 몽골군이 휩쓸고 떠난 땅(약탈·원정)은 칠하지 않고 YAML 화살표로 보인다.
// - 도형은 경유점 다각형 ∩ 칠하려는 나라의 그 해 영토(저장소 연 단위 국경)다. 경유점은 '그 날짜에 어느 성·도시를 누가 쥐었나'를 이은 어림이고,
//   이름 붙은 지명 좌표는 위키백과 API 좌표(전역 파일마다 표 C), 함락·항복 날짜는 위키백과 전쟁·전투 문서와 『원사』 본기(위키문헌)로 확인했다.
//   지도 그림을 따라 그리지 않았다.
// 전역마다 파일 하나: 장면 정의와 그 전역 지명 좌표는 jin-xixia.mjs·west.mjs·song.mjs, 공통 도우미는 lib.mjs.
//   각 전역 파일은 scenes()가 [{ date, parts: { 진영: [도형, 설명] } }]를 돌려준다. 새 전역 파일은 아래 THEATERS에 한 줄 더한다.
// 출력: <data/wars>/mongol-conquests/<전역>/<날짜>-<진영>.geojson (좌표 소수 넷째 자리, 땅이 없는 진영은 파일을 만들지 않음).
//   YAML(cn-05-mongol-conquests.yaml)은 손으로 쓴 파일이라 쓰지 않는다.
import path from 'node:path';
import { G, WARS, resetDir, roundSafe, writeGeojson } from '../engine.mjs';
import { scenes as jinXixia } from './jin-xixia.mjs';
import { scenes as west } from './west.mjs';
import { scenes as song } from './song.mjs';

/** [전역 id, 장면 목록] — 전역 파일을 더하면 여기에 한 줄 */
const THEATERS = [
  ['jin-xixia', jinXixia()],
  ['west', west()],
  ['song', song()],
];

const OUT = path.join(WARS, 'mongol-conquests');
resetDir(OUT);

const written = [];
for (const [theater, list] of THEATERS) {
  for (const s of list) {
    for (const [faction, [coords, note]] of Object.entries(s.parts).sort(([a], [b]) => a.localeCompare(b))) {
      // 여섯째 자리로 퇴화 고리를 먼저 정리하고 넷째 자리로, 1km² 미만 조각(경유점 다각형과 나라 경계가 스친 부스러기)은 뺀다
      const r = roundSafe(roundSafe(coords, 6), 4).filter((poly) => G.areaKm2([poly]) >= 1);
      if (!r.length) continue;
      writeGeojson(path.join(OUT, theater, `${s.date}-${faction}.geojson`), r, { note });
      written.push(`${theater}/${s.date}-${faction}`);
    }
  }
}
console.log(`몽골의 정복 전쟁: geojson ${written.length}개`);
console.log(written.join('\n'));
