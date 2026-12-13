// 알렉산드로스 원정(기원전 335~323) 점령 지역 geojson 생성기 (scripts/wars, 사용: npm run gen:wars [-- --only alexander-campaigns])
// - 진영 셋: macedon(마케도니아 왕국 — 알렉산드로스)·persia(아케메네스 제국)·balkan(발칸 부족 — 트라키아·다키아·일리리아, 기원전 335년만).
//   전역 하나: campaign(발칸에서 인더스까지 — 한 군대가 차례로 옮겨 간 원정이라 나누지 않음).
// - 칠하는 법: 장면마다 그 날짜에 싸우는 나라만 칠한다. 마케도니아·아케메네스는 home 판이 전체 판과 달라 전체 판을 빌드 상자로 자른
//   geojson 한 덩어리로 칠하고(lib.mjs Tfull), 발칸 부족은 YAML의 entities(그 해 나라 영토)로 칠한다. 이 생성기는 그 위에
//   연 단위 영토(그해 말 모습)가 장면 날짜와 1만 km² 넘게 어긋나는 땅을 진영별 한 덩어리로 맞춘다(장면 파일 campaign.mjs 머리의 표).
//   휩쓸고 지나간 원정은 칠하지 않고 YAML 화살표·진군로로 보인다.
// - 도형은 칠하려는 나라의 그 해 영토(저장소 연 단위 국경)를 경유점 다각형·원으로 나눈 것이다. 경유점은 '그 날짜에 어느 도시·고개를 누가 쥐었나'를 이은 어림이고,
//   이름 붙은 지명 좌표는 위키백과 API·위키데이터 좌표(places.mjs), 함락·항복 날짜는 위키백과 전쟁·전투 문서로 확인했다. 지도 그림을 따라 그리지 않았다.
// - 날짜는 천문 연도(기원전 334년 = -333)라 파일 이름이 '-'로 시작한다(예: campaign/-333-05-00-macedon.geojson).
// 장면 정의는 campaign.mjs, 지명 좌표는 places.mjs, 공통 도우미는 lib.mjs. 각 전역 파일은 scenes()가 [{ date, parts: { 진영: [도형, 설명] } }]를 돌려준다.
// 한 장면의 진영 덩어리끼리는 겹치지 않아야 한다(전역 파일이 그렇게 만들고, 여기서 1km² 넘게 겹치면 멈춘다).
// 출력: <data/wars>/alexander-campaigns/<전역>/<날짜>-<진영>.geojson (좌표 소수 넷째 자리, 땅이 없는 진영은 파일을 만들지 않음).
//   YAML(eu-an4-alexander-campaigns.yaml)은 손으로 쓴 파일이라 쓰지 않는다.
import path from 'node:path';
import { G, I, WARS, resetDir, roundSafe, writeGeojson } from '../engine.mjs';
import { scenes as campaign } from './campaign.mjs';

/** [전역 id, 장면 목록] */
const THEATERS = [['campaign', campaign()]];

const OUT = path.join(WARS, 'alexander-campaigns');
resetDir(OUT);

const written = [];
for (const [theater, list] of THEATERS) {
  for (const s of list) {
    const done = [];
    for (const [faction, [coords, note]] of Object.entries(s.parts).sort(([a], [b]) => a.localeCompare(b))) {
      // 여섯째 자리로 퇴화 고리를 먼저 정리하고 넷째 자리로, 1km² 미만 조각(경유점 다각형과 나라 경계가 스친 부스러기)은 뺀다
      const r = roundSafe(roundSafe(coords, 6), 4).filter((poly) => G.areaKm2([poly]) >= 1);
      if (!r.length) continue;
      for (const [other, oc] of done) {
        const o = I(r, oc);
        const km2 = o.length ? G.areaKm2(o) : 0;
        if (km2 > 1) throw new Error(`${theater} ${s.date}: ${faction}와 ${other}가 ${km2.toFixed(1)}km² 겹침`);
      }
      done.push([faction, r]);
      writeGeojson(path.join(OUT, theater, `${s.date}-${faction}.geojson`), r, { note });
      written.push(`${theater}/${s.date}-${faction} ${Math.round(G.areaKm2(r))}km²`);
    }
  }
}
console.log(`알렉산드로스 원정: geojson ${written.length}개`);
console.log(written.join('\n'));
