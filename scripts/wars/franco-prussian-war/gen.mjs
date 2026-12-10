// 프로이센-프랑스 전쟁(1870~1871) 점령 지역 geojson 생성기 (scripts/wars, 사용: npm run gen:wars [-- --only franco-prussian-war])
// - 진영 둘: germany(프로이센과 독일 연방 국가들 — 1870년 장면은 북독일 연방·남독일 국가들, 1871년 장면은 독일 제국)·france(프랑스).
//   전역 하나: france(프랑스 1870~1871).
// - 칠하는 법(나폴레옹 전쟁·7년 전쟁 꼴): 장면마다 두 진영의 본토는 YAML의 entities(그 해 나라 영토)로 칠하고, 이 생성기는 독일군이 실제로 쥔
//   프랑스 땅(경유점 다각형 ∩ 그 해 france 영토 − 버틴 요새 원)과 1871년 장면에서 독일 제국 영토 안에 아직 버틴 요새(비치)만 진영별 geojson 한 덩어리로
//   만든다(YAML에서 entities 뒤에 두어 덮음). 휩쓸고 지나간 기병 정찰은 칠하지 않는다. 중립국(벨기에·룩셈부르크·스위스)과 파리 코뮌은 칠하지 않는다.
// - 경유점은 '그 날짜에 어느 도시·요새를 누가 쥐었나'를 이은 어림이고, 지명 좌표는 위키백과 API 좌표(places.mjs), 점령·함락·탈환 날짜는 위키백과 전투·포위전·
//   조약 문서로 확인했다(지도 그림을 따라 그리지 않음). 장면 정의는 france.mjs, 공통 도우미는 lib.mjs.
// 한 장면의 진영 덩어리끼리는 겹치지 않아야 한다(1km² 넘게 겹치면 멈춘다).
// 출력: <data/wars>/franco-prussian-war/<전역>/<날짜>-<진영>.geojson (좌표 소수 넷째 자리, 땅이 없는 진영은 파일을 만들지 않음).
//   YAML(eu-01-franco-prussian-war.yaml)은 손으로 쓴 파일이라 쓰지 않는다.
import path from 'node:path';
import { G, I, WARS, resetDir, roundSafe, writeGeojson } from '../engine.mjs';
import { scenes as france } from './france.mjs';

/** [전역 id, 장면 목록] */
const THEATERS = [['france', france()]];

const OUT = path.join(WARS, 'franco-prussian-war');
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
      written.push(`${theater}/${s.date}-${faction} ${Math.round(G.areaKm2(r))}km² 조각 ${r.length}`);
    }
  }
}
console.log(`프로이센-프랑스 전쟁: geojson ${written.length}개`);
console.log(written.join('\n'));
