// 스페인의 아즈텍 정복(1519~1521) 점령 지역 geojson 생성기 (scripts/wars, 사용: npm run gen:wars [-- --only aztec-conquest])
// - 진영 둘: spain(스페인과 원주민 동맹 — entity spain)·aztec(아즈텍 삼각 동맹 — entity aztec). 전역 하나: mexico(멕시코 중부).
// - 칠하는 법: 전역 replaces(aztec·new-spain-viceroyalty)로 두 나라의 평소 영토를 숨기고, 장면마다 두 진영을 geojson 한 덩어리씩으로 칠한다.
//   aztec 진영은 aztec 1520 판(저장소 연 단위 국경)에서 틀락스칼라와 그날 스페인 쪽이 쥔 땅을 뺀 것, spain 진영은 틀락스칼라(행정구역 조각 MX-TLA 근사)와
//   사료에 날짜가 있는 동맹·점령 도시의 원, 마지막 장면의 멕시코 분지 다각형이다(장면 파일 mexico.mjs 머리의 표).
//   원주민 동맹(틀락스칼라·토토낙·텍스코코 등)은 나라 항목이 없어 진영을 따로 두지 않고 spain 진영 색으로 칠한다. 휩쓸고 지나간 행군은 YAML 화살표·진군로로 보인다.
// - 경유점은 '그 날짜에 어느 도시를 누가 쥐었나'(위키백과 en 정복·전투 문서의 날짜)를 이은 어림이고, 지명 좌표는 위키백과 API·위키데이터 좌표(places.mjs)다.
//   지도 그림을 따라 그리지 않았다.
// 장면 정의는 mexico.mjs, 지명 좌표는 places.mjs, 공통 도우미는 lib.mjs. 각 전역 파일은 scenes()가 [{ date, parts: { 진영: [도형, 설명] } }]를 돌려준다.
// 한 장면의 진영 덩어리끼리는 겹치지 않아야 한다(전역 파일이 그렇게 만들고, 여기서 1km² 넘게 겹치면 멈춘다).
// 출력: <data/wars>/aztec-conquest/<전역>/<날짜>-<진영>.geojson (좌표 소수 넷째 자리, 땅이 없는 진영은 파일을 만들지 않음).
//   YAML(am-03-aztec-conquest.yaml)은 손으로 쓴 파일이라 쓰지 않는다.
import path from 'node:path';
import { G, I, WARS, resetDir, roundSafe, writeGeojson } from '../engine.mjs';
import { scenes as mexico } from './mexico.mjs';

/** [전역 id, 장면 목록] */
const THEATERS = [['mexico', mexico()]];

const OUT = path.join(WARS, 'aztec-conquest');
resetDir(OUT);

const written = [];
for (const [theater, list] of THEATERS) {
  for (const s of list) {
    const done = [];
    for (const [faction, [coords, note]] of Object.entries(s.parts).sort(([a], [b]) => a.localeCompare(b))) {
      // 여섯째 자리로 퇴화 고리를 먼저 정리하고 넷째 자리로, 1km² 미만 조각(원과 나라 경계가 스친 부스러기)은 뺀다
      const r = roundSafe(roundSafe(coords, 6), 4).filter((poly) => G.areaKm2([poly]) >= 1);
      if (!r.length) continue;
      for (const [other, oc] of done) {
        const o = I(r, oc);
        const km2 = o.length ? G.areaKm2(o) : 0;
        if (km2 > 1) throw new Error(`${theater} ${s.date}: ${faction}와 ${other}가 ${km2.toFixed(1)}km² 겹침`);
      }
      done.push([faction, r]);
      writeGeojson(path.join(OUT, theater, `${s.date}-${faction}.geojson`), r, { note });
      written.push(`${theater}/${s.date}-${faction} ${Math.round(G.areaKm2(r))}km² ${r.length}조각`);
    }
  }
}
console.log(`스페인의 아즈텍 정복: geojson ${written.length}개`);
console.log(written.join('\n'));
