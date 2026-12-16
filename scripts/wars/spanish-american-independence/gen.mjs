// 스페인령 남아메리카 독립 전쟁(1810~1826) 점령 지역 geojson 생성기 (scripts/wars, 사용: npm run gen:wars [-- --only spanish-american-independence])
// - 진영 둘: patriots(독립파 — 대표 gran-colombia)·royalists(왕당파 — 대표 spain). 전역 둘: south(리오데라플라타·칠레·페루)·north(베네수엘라·누에바그라나다·키토).
// - 칠하는 법(러시아 내전·미국 독립 꼴, 결정 LA-7): 장면마다 그해 부왕령·신생국 항목을 YAML의 entities로 진영에 나눠 칠하고, 이 생성기는 한 항목 안이
//   두 진영으로 갈린 곳만 진영별 geojson 한 덩어리로 만든다(YAML에서 entities 뒤에 두어 덮음). 작은 거점(카야오·푸에르토카베요 등)은 YAML holds.
//   장면 정의와 근거는 south.mjs·north.mjs, 지명 좌표는 places.mjs(위키백과 API·위키데이터), 도우미는 lib.mjs(명청 교체 생성기 도우미를 다시 내보냄).
// - 한 장면의 진영 덩어리끼리는 겹치지 않아야 한다(장면 파일이 그렇게 만들고, 여기서 1km² 넘게 겹치면 멈춘다).
// 출력: <data/wars>/spanish-american-independence/<전역>/<날짜>-<진영>.geojson (좌표 소수 넷째 자리, 땅이 없는 진영은 파일을 만들지 않음).
//   YAML(data/wars/am-05-spanish-american-independence.yaml)은 손으로 쓴 파일이라 쓰지 않는다.
import path from 'node:path';
import { G, I, WARS, resetDir, roundSafe, writeGeojson } from '../engine.mjs';
import { scenes as north } from './north.mjs';
import { scenes as south } from './south.mjs';

const WAR = 'spanish-american-independence';
resetDir(path.join(WARS, WAR));

const written = [];
for (const [theater, list] of [['south', south()], ['north', north()]]) {
  resetDir(path.join(WARS, WAR, theater));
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
      writeGeojson(path.join(WARS, WAR, theater, `${s.date}-${faction}.geojson`), r, { note });
      written.push(`${theater}/${s.date}-${faction} 조각 ${r.length} 넓이 ${Math.round(G.areaKm2(r)).toLocaleString('en')}`);
    }
  }
}
console.log(`스페인령 남아메리카 독립 전쟁: geojson ${written.length}개`);
console.log(written.join('\n'));
