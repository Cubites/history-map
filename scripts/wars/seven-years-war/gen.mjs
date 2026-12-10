// 7년 전쟁(1754~1763) 점령 지역 geojson 생성기 (scripts/wars, 사용: npm run gen:wars [-- --only seven-years-war])
// - 진영 다섯: prussia(프로이센과 동맹국)·britain(영국)·france(프랑스와 동맹국)·austria(오스트리아와 동맹국 — 합스부르크·신성 로마 제국·스웨덴)·russia(러시아 제국).
//   전역 셋: europe(유럽 1756~1763)·north-america(북아메리카·카리브 1754~1762)·india(인도 1756~1761).
// - 칠하는 법(나폴레옹 전쟁 꼴): 장면마다 그 날짜에 싸우는 나라만 YAML의 entities(그 해 나라 영토)로 칠하고, 이 생성기는
//   ① 군이 실제로 쥔 남의 땅, ② 연 단위 영토(그해 말 모습)가 장면 날짜와 어긋나는 땅, ③ 영방 묶음(신성 로마 제국)에서 떼어 낼 프로이센 편 영방과
//   도형이 없는 회사 땅(인도)만 진영별 geojson 한 덩어리로 만든다(YAML에서 entities 뒤에 두어 덮음). 휩쓸고 떠난 땅(베를린 습격 등)은 칠하지 않고 화살표.
// - 도형은 경유점 다각형 ∩ 그 땅 주인 나라의 그 해 영토(저장소 연 단위 국경)이고, 필요한 곳은 행정구역 조각(data/base/fragments, lib.mjs의 frag)을 쓴다.
//   경유점은 '그 날짜에 어느 도시·요새를 누가 쥐었나'를 이은 어림이고, 이름 붙은 지명 좌표는 위키백과 API 좌표(전역 파일마다 표 C),
//   함락·항복 날짜는 위키백과 전투·포위전·조약 문서로 확인했다. 지도 그림을 따라 그리지 않았다.
// 전역마다 파일 하나: 장면 정의와 그 전역 지명 좌표는 europe.mjs·north-america.mjs·india.mjs, 공통 도우미는 lib.mjs.
//   각 전역 파일은 scenes()가 [{ date, parts: { 진영: [도형, 설명] } }]를 돌려준다. 새 전역 파일은 아래 THEATERS에 한 줄 더한다.
// 한 장면의 진영 덩어리끼리는 겹치지 않아야 한다(전역 파일이 그렇게 만들고, 여기서 1km² 넘게 겹치면 멈춘다).
// 출력: <data/wars>/seven-years-war/<전역>/<날짜>-<진영>.geojson (좌표 소수 넷째 자리, 땅이 없는 진영은 파일을 만들지 않음).
//   YAML(eu-00-seven-years-war.yaml)은 손으로 쓴 파일이라 쓰지 않는다.
import path from 'node:path';
import { G, I, WARS, resetDir, roundSafe, writeGeojson } from '../engine.mjs';
import { scenes as europe } from './europe.mjs';
import { scenes as northAmerica } from './north-america.mjs';
import { scenes as india } from './india.mjs';

/** [전역 id, 장면 목록] — 전역 파일을 더하면 여기에 한 줄 */
const THEATERS = [
  ['europe', europe()],
  ['north-america', northAmerica()],
  ['india', india()],
];

const OUT = path.join(WARS, 'seven-years-war');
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
console.log(`7년 전쟁: geojson ${written.length}개`);
console.log(written.join('\n'));
