// 청일 전쟁(1894~1895) 점령·주둔 지역 geojson 생성기 (scripts/wars, 사용: npm run gen:wars [-- --only sino-japanese-war])
// - 조선 땅은 진영으로 칠하지 않는다. 조선 안에서는 두 나라 군대가 실제로 머문·지나며 차지한 곳만 회랑(길을 따라 폭 일정한 띠)과 원으로 덮는다.
//   빌드가 바다 쪽을 육지로 자르므로 회랑은 바다로 나가도 된다.
// - 청 땅(랴오둥·남만주·산둥) 위의 일본군 점령지는 전선 경유점으로 그은 다각형을 그 해 청 영토(data/geo, entities: [qing]과 같은 모양)와 겹쳐 만든다.
//   그래서 압록강 어귀 조선 섬처럼 청 땅 밖은 덮지 않는다. 바다 쪽 경유점은 해안에서 넉넉히 떨어뜨렸다.
// - 경유점 이름 붙은 곳의 좌표는 위키백과 API(좌표)·위키데이터(P625)로 대조했다(2026-12-07). 이름 없는 점은 바다나 전선 어림이다.
// 출력: <data/wars>/sino-japanese-war/<날짜>-<진영>.geojson (좌표 소수 넷째 자리, 장면·진영마다 한 덩어리). YAML(sino-japanese-war.yaml)은 손으로 쓴 파일이라 쓰지 않는다.
import path from 'node:path';
import { I, P, U, WARS, convexHull, resetDir, roundSafe, terrOrEmpty, writeGeojson } from '../engine.mjs';

const OUT = path.join(WARS, 'sino-japanese-war');
resetDir(OUT);

// ── 지명 좌표 [경도, 위도] (en·ko·zh 위키백과 좌표 또는 위키데이터 P625) ──
const C = {
  // 조선
  incheon: [126.6333, 37.4833], // en Incheon
  seoul: [126.99, 37.56], // en Seoul
  suwon: [127.01, 37.2858], // 위키데이터 Q20714
  seonghwan: [127.1385, 36.9418], // ko 성환읍
  seonghwanBattle: [127.1208, 36.9103], // ko 성환 전투
  asan: [126.9833, 36.7833], // en Asan
  gongju: [127.1247, 36.4556], // ko 공주시
  kaesong: [126.5528, 37.9717], // en Kaesong
  pyeongsan: [126.4167, 38.3333], // ko 평산군
  seoheung: [126.1681, 38.4264], // ko 서흥군
  bongsan: [125.9678, 38.4947], // ko 봉산군
  hwangju: [125.7478, 38.7058], // ko 황주군
  junghwa: [125.8289, 38.8592], // ko 중화군
  pyongyang: [125.7475, 39.0167], // en Pyongyang
  sukchon: [125.6167, 39.4167], // ko 숙천군
  anju: [125.66, 39.62], // en Anju
  pakchon: [125.586, 39.722], // en Pakchon County
  jongju: [125.2101, 39.6928], // ko 정주시
  seoncheon: [124.9173, 39.7991], // ko 선천군
  cheolsan: [124.6431, 39.7492], // ko 철산군
  ryongchon: [124.4635, 39.9839], // ko 룡천군
  uiju: [124.5319, 40.1969], // en Uiju County
  wonsan: [127.4461, 39.1475], // en Wonsan
};

// ── 도형 도우미 ──
/** 점 하나를 반지름 km인 12각형으로 */
const ring = ([x, y], km) => {
  const dy = km / 111.32, dx = dy / Math.cos((y * Math.PI) / 180);
  return [...Array(12)].map((_, k) => [x + dx * Math.cos((k * Math.PI) / 6), y + dy * Math.sin((k * Math.PI) / 6)]);
};
/** 원(12각형) 하나 */
const circle = (p, km) => P(convexHull(ring(p, km)));
/** 길을 따라 한쪽 폭 halfKm인 회랑: 구간마다 두 끝의 12각형을 볼록 껍질로 잇고 합친다 */
const corridor = (pts, halfKm) => U(...pts.slice(1).map((b, i) => P(convexHull([...ring(pts[i], halfKm), ...ring(b, halfKm)]))));

// ── 조선 안 회랑 ──
// 일본군 주력 길(의주대로): 인천·한성 → 개성·평산·서흥·봉산·황주·중화 → 평양
const ROAD_SOUTH = [C.incheon, C.seoul, C.kaesong, C.pyeongsan, C.seoheung, C.bongsan, C.hwangju, C.junghwa, C.pyongyang];
// 평양 → 숙천·안주·박천·정주·선천·철산·용천 → 의주
const ROAD_NORTH = [C.pyongyang, C.sukchon, C.anju, C.pakchon, C.jongju, C.seoncheon, C.cheolsan, C.ryongchon, C.uiju];

// ── 청 땅 위 일본군 점령지 (전선 경유점 다각형, 그 해 청 영토와 겹침) ──
const CN = {
  // 1894-10-24~26 압록강 도하: 후산(호산)·주롄청·안둥(단둥) 다리목. 동쪽 끝은 조선 쪽(청 영토와 겹치며 잘림)
  yaluBridgehead: [[124.1, 39.95], [124.15, 40.12], [124.28, 40.25], [124.45, 40.33], [124.62, 40.32], [124.7, 40.22], [124.55, 40.05], [124.35, 39.9]],
  // 1894-11 제1군: 압록강 어귀~다구산 해안, 펑황청, 슈옌(11-15)까지
  // + 펑황청 → 차오허커우 → 롄산관(11-11 점령, 전초) 길 돌출부. 북쪽 끝은 모톈링 앞(롄산관 북쪽 약 4km). 12-5 차오허커우 철수라 1895년 장면에는 없음
  firstArmy1894: [[124.2, 39.78], [123.3, 39.65], [123.2, 39.95], [123.1, 40.2], [123.15, 40.4], [123.5, 40.45], [123.85, 40.6],
    [123.8, 40.75], [123.68, 40.9], [123.67, 40.98], [123.73, 41.005], [123.82, 40.99], [123.95, 40.9], [124.02, 40.78], [124.1, 40.62], [124.35, 40.5], [124.55, 40.4], [124.72, 40.25], [124.55, 39.95]],
  // 1894-11 제2군: 뤼순·다롄·진저우(진저우 목 북쪽까지)와 화위안커우~피커우 해안 길
  secondArmy1894: [[121.45, 39.2], [121.8, 39.24], [122.05, 39.32], [122.35, 39.52], [122.62, 39.68], [122.85, 39.6], [122.65, 39.35], [122.25, 39.12], [122.0, 38.95], [121.85, 38.68], [121.0, 38.62], [120.95, 38.9], [121.2, 39.05]],
  // 1895-02 랴오둥 남부 전체: 가이핑(1-10) 북쪽, 하이청(12-13) 돌출부·시무·슈옌·펑황청 선 남쪽. 잉커우·다스차오·뉴좡은 청군
  liaodong1895Feb: [[122.1, 40.45], [122.4, 40.5], [122.6, 40.52], [122.68, 40.62], [122.62, 40.8], [122.66, 40.92], [122.8, 40.94], [122.88, 40.85], [123.0, 40.72], [123.2, 40.55], [123.5, 40.5], [123.85, 40.62], [124.1, 40.65], [124.4, 40.55], [124.6, 40.42], [124.75, 40.25], [124.55, 39.95], [124.2, 39.75], [123.0, 39.4], [122.3, 39.0], [121.9, 38.62], [121.0, 38.62], [120.95, 38.9], [121.2, 39.4], [121.35, 39.8], [121.6, 40.15]],
  // 1895-03-09 뉴좡(3-4~5)·잉커우(3-7)·톈좡타이(3-9)까지: 랴오허 서쪽 톈좡타이를 넣고 하이청 북쪽으로 이음
  liaodong1895Mar: [[121.75, 40.7], [121.98, 40.93], [122.2, 40.96], [122.42, 41.02], [122.56, 41.04], [122.75, 40.99], [122.88, 40.92], [123.0, 40.75], [123.2, 40.55], [123.5, 40.5], [123.85, 40.62], [124.1, 40.65], [124.4, 40.55], [124.6, 40.42], [124.75, 40.25], [124.55, 39.95], [124.2, 39.75], [123.0, 39.4], [122.3, 39.0], [121.9, 38.62], [121.0, 38.62], [120.95, 38.9], [121.2, 39.4], [121.35, 39.8], [121.6, 40.15], [121.6, 40.45]],
  // 1895-01-20 룽청만 상륙 뒤 산둥반도 동쪽 끝: 룽청·웨이하이웨이(서쪽 경계는 웨이하이 서쪽 약 15km)
  shandongEast: [[121.95, 37.62], [121.97, 37.45], [122.05, 37.3], [122.25, 37.1], [122.4, 36.95], [122.85, 37.05], [122.85, 37.5], [122.3, 37.65]],
};
const HUAYUANKOU = [122.6097, 39.5514]; // 위키데이터 Q22101549 화위안커우 역
// 1894-10-24~26 화위안커우 상륙지: 해안에서 안쪽으로 약 12km, 바다 쪽은 넉넉히(원으로 그리면 해안과 비스듬히 만나 청 땅 가는 띠가 남음)
CN.huayuankou = [[122.45, 39.4], [122.45, 39.55], [122.5, 39.64], [122.62, 39.68], [122.76, 39.62], [122.82, 39.45], [122.62, 39.32]];

// ── 장면 × 진영 ──
// korea: 조선 땅 위 도형(청 영토와 겹치지 않고 그대로), china: 청 영토와 겹칠 도형
const SCENES = [
  {
    date: '1894-07-29',
    qing: { korea: [corridor([C.asan, C.gongju], 12)], note: '청군 아산·공주 주둔(성환 패전 뒤 공주로 모여 평양으로 물러나기 직전)' },
    japan: { korea: [corridor([C.incheon, C.seoul], 12), corridor([C.seoul, C.suwon, C.seonghwan, C.seonghwanBattle], 10)], note: '일본군 인천·한성~성환' },
  },
  {
    date: '1894-09-17',
    japan: { korea: [corridor(ROAD_SOUTH, 15), circle(C.wonsan, 12), corridor([C.wonsan, C.pyongyang], 8)], note: '일본군 인천·한성~평양 길과 원산(원산 지대가 넘어온 길)' },
  },
  {
    date: '1894-10-26',
    japan: { korea: [corridor(ROAD_SOUTH, 15), corridor(ROAD_NORTH, 15)], china: [P(CN.yaluBridgehead), P(CN.huayuankou)], note: '일본군 한성~의주 길, 압록강 다리목, 화위안커우 상륙지' },
  },
  {
    date: '1894-11-21',
    japan: { korea: [corridor(ROAD_SOUTH, 15), corridor(ROAD_NORTH, 15)], china: [P(CN.firstArmy1894), P(CN.secondArmy1894)], note: '일본군 한성~의주 길, 제1군(펑황청·슈옌)과 제2군(진저우·다롄·뤼순) 점령지' },
  },
  {
    date: '1895-02-12',
    japan: { korea: [corridor(ROAD_SOUTH, 15), corridor(ROAD_NORTH, 15)], china: [P(CN.liaodong1895Feb), P(CN.shandongEast)], note: '일본군 한성~의주 길, 랴오둥 남부(하이청·가이핑까지), 산둥 동쪽 끝(룽청·웨이하이웨이)' },
  },
  {
    date: '1895-03-09',
    japan: { korea: [corridor(ROAD_SOUTH, 15), corridor(ROAD_NORTH, 15)], china: [P(CN.liaodong1895Mar), P(CN.shandongEast)], note: '일본군 한성~의주 길, 랴오둥 남부(뉴좡·잉커우·톈좡타이까지), 산둥 동쪽 끝' },
  },
];

const out = [];
for (const s of SCENES) {
  const year = Number(s.date.slice(0, 4));
  const qingLand = terrOrEmpty('qing', year);
  for (const faction of ['qing', 'japan']) {
    const spec = s[faction];
    if (!spec) continue;
    const korea = U(...(spec.korea ?? []));
    const china = spec.china ? I(U(...spec.china), qingLand) : [];
    const coords = roundSafe(U(korea, china), 4);
    const file = path.join(OUT, `${s.date}-${faction}.geojson`);
    writeGeojson(file, coords, { note: spec.note });
    out.push(`${s.date}-${faction}`);
  }
}
console.log(`청일 전쟁: geojson ${out.length}개 (${out.join(', ')})`);
