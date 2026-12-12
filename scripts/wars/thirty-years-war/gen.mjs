// 30년 전쟁(1618~1648) 점령 지역 geojson 생성기 (scripts/wars, 사용: npm run gen:wars [-- --only thirty-years-war])
// - 진영 다섯: imperial(황제와 가톨릭 쪽 — 합스부르크 군주국·신성 로마 제국 영방 묶음·스페인, 1634년부터 망명한 로렌 공)·bohemia(보헤미아 반란 신분과 팔츠, 1618~1620)·
//   denmark(덴마크와 니더작센 관구, 1625~1629)·sweden(스웨덴과 개신교 동맹, 1630~1648)·france(프랑스, 1635~1648). 전역 하나: empire(신성 로마 제국).
// - 칠하는 법(7년 전쟁 꼴): 장면마다 그 날짜에 싸우는 나라를 YAML의 entities(그 해 나라 영토)로 칠하고 — 신성 로마 제국 묶음은 황제 쪽 — 이 생성기는
//   ① 묶음·합스부르크 땅 안에서 편이 다른 영방(보헤미아 왕관령·팔츠·니더작센 관구의 덴마크 편 땅·스웨덴 편 영방)을 떼어 내는 땅,
//   ② 군이 실제로 쥔 남의 땅, ③ 연 단위 영토(그해 말 모습)가 장면 날짜와 어긋나는 땅만 진영별 geojson 한 덩어리로 만든다(YAML에서 entities 뒤에 두어 덮음).
//   휩쓸고 떠난 땅(만스펠트의 슐레지엔 행군 등)은 칠하지 않고 화살표.
// - 도형은 경유점 다각형 ∩ 그 땅 주인 나라의 그 해 영토(저장소 연 단위 국경)이고, 필요한 곳은 행정구역 조각(data/base/fragments, lib.mjs의 frag)을 쓴다.
//   경유점은 '그 날짜에 어느 도시·요새를 누가 쥐었나'를 이은 어림이고, 이름 붙은 지명 좌표는 위키백과 API 좌표(places.mjs),
//   함락·항복 날짜는 위키백과 전투·포위전·조약 문서로 확인했다. 지도 그림을 따라 그리지 않았다.
// 장면 정의는 empire.mjs, 지명 좌표는 places.mjs, 공통 도우미는 lib.mjs.
// 한 장면의 진영 덩어리끼리는 겹치지 않아야 한다(장면 파일이 그렇게 만들고, 여기서 1km² 넘게 겹치면 멈춘다).
// 출력: <data/wars>/thirty-years-war/empire/<날짜>-<진영>.geojson (좌표 소수 넷째 자리, 땅이 없는 진영은 파일을 만들지 않음).
//   YAML(eu-00-thirty-years-war.yaml)은 손으로 쓴 파일이라 쓰지 않는다.
import path from 'node:path';
import { G, I, WARS, resetDir, roundSafe, writeGeojson } from '../engine.mjs';
import { scenes as empire } from './empire.mjs';

/** [전역 id, 장면 목록] */
const THEATERS = [['empire', empire()]];

const OUT = path.join(WARS, 'thirty-years-war');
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
console.log(`30년 전쟁: geojson ${written.length}개`);
console.log(written.join('\n'));
