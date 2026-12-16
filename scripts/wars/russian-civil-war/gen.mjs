// 러시아 내전(1918~1922) 진영 지대 geojson 생성기 (scripts/wars, 사용: npm run gen:wars [-- --only russian-civil-war])
// - 진영 넷: red(적군 — soviet-union 항목 + 진영 색)·white(백군 — 땅 없는 항목 white-movement)·poland(폴란드)·intervention(외국 간섭군 — japan 항목 + 진영 색). 전역 하나 main.
// - 칠하는 법(결정 RC-7): 바탕은 장면 해의 soviet-union 영토이고, 장면마다 진영 넷이 겹침 없이 나눈다. 어느 진영도 아닌 땅(독일군 점령 지역·캅카스 3국·
//   마흐노·북동 시베리아 등)은 칠하지 않아 빈 땅으로 보인다(전역 replaces: [soviet-union, poland]). 폴란드 나라 땅은 YAML entities: [poland]로 칠하되,
//   1919-04-28 장면만 그날 폴란드군이 쥔 땅을 poland geojson으로 만든다(연 단위 판이 리가 조약 선이라 넓음 — 결정 RC-31).
//   장면 정의와 근거는 scenes.mjs, 지명 좌표는 places.mjs(위키백과 API·위키데이터), 도우미는 lib.mjs(명청 교체 생성기 도우미를 다시 내보냄).
// - 1차 대전 보기의 동맹국 점령 지역(data/wars/world-war-1의 1918-07-15·1918-11-11 생성 결과)을 읽는다 — gen:wars 차례에서 world-war-1이 먼저 돈다.
// 출력: <data/wars>/russian-civil-war/<날짜>-<진영>.geojson (전역 하나라 전역 폴더 없이, 좌표 소수 넷째 자리, 땅이 없는 진영은 파일을 만들지 않음).
//   YAML(data/wars/eu-02-russian-civil-war.yaml)은 손으로 쓴 파일이라 쓰지 않는다.
import path from 'node:path';
import { G, WARS, resetDir, roundSafe, writeGeojson } from '../engine.mjs';
import { scenes } from './scenes.mjs';

const WAR = 'russian-civil-war';
resetDir(path.join(WARS, WAR));

const written = [];
for (const s of scenes()) {
  for (const [faction, [coords, note]] of Object.entries(s.parts).sort(([a], [b]) => a.localeCompare(b))) {
    // 여섯째 자리로 퇴화 고리를 먼저 정리하고 넷째 자리로, 1km² 미만 조각(경계가 스친 부스러기)은 뺀다
    const r = roundSafe(roundSafe(coords, 6), 4).filter((poly) => G.areaKm2([poly]) >= 1);
    if (!r.length) continue;
    writeGeojson(path.join(WARS, WAR, `${s.date}-${faction}.geojson`), r, { note });
    written.push(`${s.date}-${faction} 조각 ${r.length} 넓이 ${Math.round(G.areaKm2(r)).toLocaleString('en')}`);
  }
}
console.log(`러시아 내전: geojson ${written.length}개`);
console.log(written.join('\n'));
