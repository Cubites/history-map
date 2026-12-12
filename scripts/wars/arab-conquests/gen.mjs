// 아랍의 정복 전쟁(633~732) 점령 지역 geojson 생성기 (scripts/wars, 사용: npm run gen:wars [-- --only arab-conquests])
// - 진영 여덟(나라마다 하나, 몽골의 정복 전쟁 꼴): caliphate(칼리프국 — 661년 전 rashidun-caliphate, 661년부터 umayyad-caliphate)·byzantine(동로마)·
//   sasanian(사산)·visigoth(서고트)·asturias(아스투리아스)·frank(프랑크와 아키텐)·sogd(소그드·토하라·투르기시)·sindh(신드).
//   전역 둘: west(서방 — 시리아·이집트·북아프리카·이베리아, 634~732)·east(동방 — 이라크·이란·중앙아시아·신드, 633~731).
// - 칠하는 법: 장면마다 그 전역에서 그 날짜에 싸우는 나라만 칠한다. 칼리프국·동로마(·사산)는 home 판이 전체 판과 달라 전체 판을 빌드 상자로 자른
//   geojson 한 덩어리로 칠하고(lib.mjs Tfull), home 판이 없는 나라는 YAML의 entities(그 해 나라 영토)로 칠한다. 이 생성기는 그 위에
//   ① 군이 실제로 쥔 남의 땅과 ② 연 단위 영토(그해 말 모습)가 장면 날짜와 1만 km² 넘게 어긋나는 땅을 진영별 한 덩어리로 만든다.
//   휩쓸고 떠난 원정·약탈은 칠하지 않고 YAML 화살표로 보인다.
// - 도형은 경유점 다각형 ∩ 칠하려는 나라의 그 해 영토(저장소 연 단위 국경)다. 경유점은 '그 날짜에 어느 도시·요새를 누가 쥐었나'를 이은 어림이고,
//   이름 붙은 지명 좌표는 위키백과 API 좌표(places.mjs), 함락·항복 날짜는 위키백과 전쟁·전투 문서로 확인했다. 지도 그림을 따라 그리지 않았다.
// 전역마다 파일 하나: 장면 정의는 west.mjs·east.mjs, 지명 좌표는 places.mjs, 공통 도우미는 lib.mjs.
//   각 전역 파일은 scenes()가 [{ date, parts: { 진영: [도형, 설명] } }]를 돌려준다. 새 전역 파일은 아래 THEATERS에 한 줄 더한다.
// 한 장면의 진영 덩어리끼리는 겹치지 않아야 한다(전역 파일이 그렇게 만들고, 여기서 1km² 넘게 겹치면 멈춘다).
// 출력: <data/wars>/arab-conquests/<전역>/<날짜>-<진영>.geojson (좌표 소수 넷째 자리, 땅이 없는 진영은 파일을 만들지 않음).
//   YAML(me-03-arab-conquests.yaml)은 손으로 쓴 파일이라 쓰지 않는다.
import path from 'node:path';
import { G, I, WARS, resetDir, roundSafe, writeGeojson } from '../engine.mjs';
import { scenes as west } from './west.mjs';
import { scenes as east } from './east.mjs';

/** [전역 id, 장면 목록] — 전역 파일을 더하면 여기에 한 줄 */
const THEATERS = [
  ['west', west()],
  ['east', east()],
];

const OUT = path.join(WARS, 'arab-conquests');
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
console.log(`아랍의 정복 전쟁: geojson ${written.length}개`);
console.log(written.join('\n'));
