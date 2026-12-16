// 미국 독립 전쟁(1775~1783) 점령 지역 geojson 생성기 (scripts/wars, 사용: npm run gen:wars [-- --only american-revolutionary-war])
// - 진영 넷: usa(미국·대륙군 — 대표 usa, 1775년 장면은 식민지 항목)·britain(영국 — 대표 uk)·france(프랑스)·spain(스페인). 전역 하나 north-america.
// - 칠하는 법(7년 전쟁 북아메리카 꼴, 결정 AM-7): 장면마다 싸우는 나라의 그해 영토를 YAML의 entities로 칠하고, 이 생성기는 군이 실제로 쥔 남의 땅만
//   진영별 geojson 한 덩어리로 만든다(YAML에서 entities 뒤에 두어 덮음). 작은 거점(보스턴·퀘벡·타이컨더로가 등)은 YAML holds.
//   장면 정의와 근거는 scenes.mjs, 지명 좌표는 places.mjs(위키백과 API·위키데이터), 도우미는 lib.mjs(명청 교체 생성기 도우미를 다시 내보냄).
// - 한 장면의 진영 덩어리끼리는 겹치지 않아야 한다(scenes.mjs가 그렇게 만들고, 여기서 1km² 넘게 겹치면 멈춘다).
// 출력: <data/wars>/american-revolutionary-war/<날짜>-<진영>.geojson (전역 하나라 전역 폴더 없이, 좌표 소수 넷째 자리, 땅이 없는 진영은 파일을 만들지 않음).
//   YAML(data/wars/am-05-american-revolutionary-war.yaml)은 손으로 쓴 파일이라 쓰지 않는다.
import path from 'node:path';
import { G, I, WARS, resetDir, roundSafe, writeGeojson } from '../engine.mjs';
import { scenes } from './scenes.mjs';

const WAR = 'american-revolutionary-war';
resetDir(path.join(WARS, WAR));

const written = [];
for (const s of scenes()) {
  const done = [];
  for (const [faction, [coords, note]] of Object.entries(s.parts).sort(([a], [b]) => a.localeCompare(b))) {
    // 여섯째 자리로 퇴화 고리를 먼저 정리하고 넷째 자리로, 1km² 미만 조각(경유점 다각형과 나라 경계가 스친 부스러기)은 뺀다
    const r = roundSafe(roundSafe(coords, 6), 4).filter((poly) => G.areaKm2([poly]) >= 1);
    if (!r.length) continue;
    for (const [other, oc] of done) {
      const o = I(r, oc);
      const km2 = o.length ? G.areaKm2(o) : 0;
      if (km2 > 1) throw new Error(`${s.date}: ${faction}와 ${other}가 ${km2.toFixed(1)}km² 겹침`);
    }
    done.push([faction, r]);
    writeGeojson(path.join(WARS, WAR, `${s.date}-${faction}.geojson`), r, { note });
    written.push(`${s.date}-${faction} 조각 ${r.length} 넓이 ${Math.round(G.areaKm2(r)).toLocaleString('en')}`);
  }
}
console.log(`미국 독립 전쟁: geojson ${written.length}개`);
console.log(written.join('\n'));
