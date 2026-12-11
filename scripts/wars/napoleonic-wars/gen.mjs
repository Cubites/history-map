// 프랑스 혁명 전쟁(1792~1802)·나폴레옹 전쟁(1803~1815) 점령 지역 geojson 생성기 (scripts/wars, 사용: npm run gen:wars [-- --only napoleonic-wars])
// - 2026-12-11: 두 시기를 한 전쟁의 전역 둘로 두던 것을 전쟁 보기 둘로 나눴다(기간이 겹치지 않으면 다른 전쟁 보기). 전역 id는 그대로 두고 출력 폴더만 전쟁마다.
// - 진영 셋: france(프랑스와 동맹국)·coalition(대프랑스 동맹)·russia(러시아 제국). 전쟁 보기마다 전역 하나: revolution(프랑스 혁명 전쟁 french-revolutionary-wars)·empire(나폴레옹 전쟁 napoleonic-wars).
// - 칠하는 법(1차 대전 꼴): 장면마다 그 날짜에 교전 중인 나라의 본토는 YAML의 entities(그 해 나라 영토)로 칠하고, 이 생성기는
//   ① 남의 땅을 실제로 군이 쥔 곳(국경 넘은 침공·점령지, 이집트 등)과 ② 연 단위 영토(그해 말 모습)가 장면 날짜와 어긋나는 땅만
//   진영별 geojson 한 덩어리로 만든다(YAML에서 entities 뒤에 두어 덮음). 한 장면 안의 진영 덩어리끼리는 겹치지 않게 뺀다.
// - 도형은 경유점 다각형 ∩ 칠하려는 나라의 그 해 영토(저장소 연 단위 국경)다. 경유점은 '그 날짜에 어느 도시·요새를 누가 쥐었나'를 이은 어림이고,
//   이름 붙은 지명 좌표는 위키백과 API 좌표(places.mjs), 점령·함락 날짜는 위키백과 전투·포위전 문서로 확인했다. 지도 그림을 따라 그리지 않았다.
// - 포위되어 버틴 요새는 반지름 4~10km 원을 구멍으로 빼거나(버틴 쪽 진영으로 남김) 따로 칠하고, YAML holds에 점으로도 적는다.
// 장면 정의: revolution.mjs·empire.mjs. 공통 도우미: lib.mjs. 지명 좌표: places.mjs.
// 출력: <data/wars>/<전쟁 id>/<전역>/<날짜>-<진영>.geojson (french-revolutionary-wars/revolution·napoleonic-wars/empire, 좌표 소수 넷째 자리, 땅이 없는 진영은 파일을 만들지 않음).
//   YAML(eu-01-french-revolutionary-wars.yaml·eu-01-napoleonic-wars.yaml)은 손으로 쓴 파일이라 쓰지 않는다.
import path from 'node:path';
import { G, WARS, resetDir, roundSafe, writeGeojson } from '../engine.mjs';
import { scenes as empire } from './empire.mjs';
import { scenes as revolution } from './revolution.mjs';

/** 전역 → 전쟁 id(출력 폴더) */
const WAR_OF = { revolution: 'french-revolutionary-wars', empire: 'napoleonic-wars' };
for (const id of Object.values(WAR_OF)) resetDir(path.join(WARS, id));

const written = [];
for (const [theater, list] of [['revolution', revolution()], ['empire', empire()]]) {
  for (const s of list) {
    for (const [faction, [coords, note]] of Object.entries(s.parts).sort(([a], [b]) => a.localeCompare(b))) {
      // 다섯째 자리 아래 조각을 먼저 정리하고 넷째 자리로 (반올림 뒤 퇴화 고리 정리)
      // 1km² 미만 조각(경유점 다각형과 나라 경계가 스친 부스러기)은 뺀다
      const r = roundSafe(roundSafe(coords, 6), 4).filter((poly) => G.areaKm2([poly]) >= 1);
      if (!r.length) continue;
      writeGeojson(path.join(WARS, WAR_OF[theater], theater, `${s.date}-${faction}.geojson`), r, { note });
      written.push(`${WAR_OF[theater]}/${theater}/${s.date}-${faction}`);
    }
  }
}
console.log(`프랑스 혁명 전쟁·나폴레옹 전쟁: geojson ${written.length}개`);
console.log(written.join('\n'));
