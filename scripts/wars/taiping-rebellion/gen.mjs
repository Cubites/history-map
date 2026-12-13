// 태평천국 운동(1851~1864) 점령 지역 geojson 생성기 (scripts/wars, 사용: npm run gen:wars [-- --only taiping-rebellion])
// - 진영 둘: qing(청 — 상승군·영국·프랑스군도 이 진영)·taiping(태평천국, 땅 없는 항목). 전역 하나 yangtze.
// - 칠하는 법(명청 교체 liaodong·몽골의 정복 꼴): 청은 YAML entities: [qing](그해 청 영토)로 칠하고, 이 생성기는 장면마다 태평군이 실제로 쥔 땅만
//   taiping geojson 한 덩어리로 만든다(YAML에서 entities 뒤에 두어 덮음). 연 단위 지도는 태평천국 땅을 그리지 않는다(청이 중국 전체).
// - 도형은 '그 날짜에 태평군이 쥔 성·고을'(위키백과로 함락·탈환 날짜 확인) 둘레 원·창장강 물길 회랑·고을 묶음 껍질 ∩ 그해 청 영토. 지도 그림을 따라 그리지 않았다.
//   장면 정의와 근거는 yangtze.mjs, 지명 좌표는 places.mjs(위키백과 API·위키데이터), 도우미는 lib.mjs(명청 교체 생성기 도우미를 다시 내보냄).
// 출력: <data/wars>/taiping-rebellion/yangtze/<날짜>-taiping.geojson (좌표 소수 넷째 자리, 땅이 없는 장면은 파일을 만들지 않음).
//   YAML(data/wars/cn-07-taiping-rebellion.yaml)은 손으로 쓴 파일이라 쓰지 않는다.
import path from 'node:path';
import { G, WARS, resetDir, roundSafe, writeGeojson } from '../engine.mjs';
import { scenes as yangtze } from './yangtze.mjs';

/** [전역 id, 장면 목록] — 전역 파일을 더하면 여기에 한 줄 */
const THEATERS = [['yangtze', yangtze()]];
const WAR = 'taiping-rebellion';

resetDir(path.join(WARS, WAR));

const written = [];
for (const [theater, list] of THEATERS) {
  for (const s of list) {
    for (const [faction, [coords, note]] of Object.entries(s.parts).sort(([a], [b]) => a.localeCompare(b))) {
      // 여섯째 자리로 퇴화 고리를 먼저 정리하고 넷째 자리로, 1km² 미만 조각(원·회랑과 나라 경계가 스친 부스러기)은 뺀다
      const r = roundSafe(roundSafe(coords, 6), 4).filter((poly) => G.areaKm2([poly]) >= 1);
      if (!r.length) continue;
      writeGeojson(path.join(WARS, WAR, theater, `${s.date}-${faction}.geojson`), r, { note });
      written.push(`${WAR}/${theater}/${s.date}-${faction}`);
    }
  }
}
console.log(`태평천국 운동: geojson ${written.length}개`);
console.log(written.join('\n'));
