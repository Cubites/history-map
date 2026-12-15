// 동학 농민 전쟁(1894~1895) 농민군 장악 지역 geojson 생성기 (scripts/wars, 사용: npm run gen:wars [-- --only donghak-peasant-war])
// - 진영 셋: donghak(동학 농민군 — 나라 항목이 없어 joseon 항목 + 진영 색)·joseon(조선 정부군, 민보군 포함)·japan(일본군). 전역 하나 main.
// - 칠하는 법(태평천국 운동 꼴): 조선 정부군은 YAML entities: [joseon](그해 조선 영토)로 칠하고, 이 생성기는 장면마다 농민군·집강소가 실제로 쥔 고을만
//   donghak geojson 한 덩어리로 만든다(YAML에서 entities 뒤에 두어 덮음). 일본군 땅은 칠하지 않는다.
// - 도형은 '그 날짜에 농민군이 쥔 고을'(위키백과로 점령·해산·탈환 날짜 확인) 치소 둘레 원·고을 묶음 껍질 ∩ 그해 조선 영토. 지도 그림을 따라 그리지 않았다.
//   장면 정의와 근거는 scenes.mjs, 지명 좌표는 places.mjs(위키백과 API·위키데이터), 도우미는 lib.mjs(명청 교체 생성기 도우미를 다시 내보냄).
// 출력: <data/wars>/donghak-peasant-war/<날짜>-donghak.geojson (전역 하나라 청일 전쟁처럼 전역 폴더 없이, 좌표 소수 넷째 자리, 땅이 없는 장면은 파일을 만들지 않음).
//   YAML(data/wars/donghak-peasant-war.yaml)은 손으로 쓴 파일이라 쓰지 않는다.
import path from 'node:path';
import { G, WARS, resetDir, roundSafe, writeGeojson } from '../engine.mjs';
import { scenes } from './scenes.mjs';

const WAR = 'donghak-peasant-war';
resetDir(path.join(WARS, WAR));

const written = [];
for (const s of scenes()) {
  for (const [faction, [coords, note]] of Object.entries(s.parts).sort(([a], [b]) => a.localeCompare(b))) {
    // 여섯째 자리로 퇴화 고리를 먼저 정리하고 넷째 자리로, 1km² 미만 조각(원·껍질과 해안이 스친 부스러기)은 뺀다
    const r = roundSafe(roundSafe(coords, 6), 4).filter((poly) => G.areaKm2([poly]) >= 1);
    if (!r.length) continue;
    writeGeojson(path.join(WARS, WAR, `${s.date}-${faction}.geojson`), r, { note });
    written.push(`${WAR}/${s.date}-${faction}`);
  }
}
console.log(`동학 농민 전쟁: geojson ${written.length}개`);
console.log(written.join('\n'));
