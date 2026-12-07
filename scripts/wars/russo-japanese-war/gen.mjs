// 러일 전쟁(1904~1905) 점령·주둔 지역 geojson 생성기 (scripts/wars, 사용: npm run gen:wars [-- --only russo-japanese-war])
// - 대한제국 땅은 진영으로 칠하지 않는다. 대한제국 안에서는 일본군이 실제로 머문·지나며 차지한 길만 회랑(길을 따라 폭 일정한 띠)으로 덮는다.
//   빌드가 바다 쪽을 육지로 자르므로 회랑은 바다로 나가도 된다. 함경도에는 러시아 기병이 잠깐 드나든 기록뿐이라 어느 진영도 칠하지 않는다.
// - 만주: 러시아군 점령 지역 = 랴오허 동쪽(랴오허 서쪽 중립 지대는 칠하지 않음) ∩ (그해 청 영토 + 간도 귀속 논쟁 지역 gando-disputed). 관둥주(러시아 조차지)는 YAML의 entities: [russia]가 칠한다.
//   간도는 주권이 아니라 1900년부터의 러시아군 점령(훈춘 1900-07~1905)을 칠한다(결정 RJ-16). 그해 그 항목이 없으면 빈 도형이라 청 영토만 남는다.
//   일본군 점령지는 전선 경유점 다각형(서쪽 끝은 랴오허 동쪽 땅으로 자름) ∩ 그해 만주 땅(청·러시아·일본 영토 합)이고, 러시아 진영 도형에서는 이것을 뺀다.
//   뤼순 요새(1905-01-02 함락 전)는 일본 점령지에서 빼 러시아 영토(관둥주)로 남긴다.
// - 사할린: 1905-07-31 러시아군 항복 뒤 섬 전체(타타르 해협 가운데 선 동쪽 다각형, 빌드가 해안선으로 자름)를 일본 점령으로.
// - 이름 붙은 경유점 좌표는 위키백과 API(좌표, en·zh·ru)·위키데이터(P625)로 대조했다(2026-12-07). 이름 없는 점은 바다·전선·강줄기 어림이다.
// 출력: <data/wars>/russo-japanese-war/<전역>/<날짜>-<진영>.geojson (좌표 소수 넷째 자리, 장면·진영마다 한 덩어리). YAML(russo-japanese-war.yaml)은 손으로 쓴 파일이라 쓰지 않는다.
import path from 'node:path';
import { D, I, P, U, WARS, box, convexHull, resetDir, roundSafe, terrOrEmpty, writeGeojson } from '../engine.mjs';

const OUT = path.join(WARS, 'russo-japanese-war');
resetDir(OUT);

// ── 지명 좌표 [경도, 위도] (위키백과 API 좌표 또는 위키데이터 P625) ──
const C = {
  // 대한제국 (청일 전쟁 생성기와 같은 값)
  incheon: [126.6333, 37.4833], // en Incheon (제물포)
  seoul: [126.99, 37.56], // en Seoul
  kaesong: [126.5528, 37.9717], // en Kaesong
  pyeongsan: [126.4167, 38.3333], // ko 평산군
  seoheung: [126.1681, 38.4264], // ko 서흥군
  bongsan: [125.9678, 38.4947], // ko 봉산군
  hwangju: [125.7478, 38.7058], // ko 황주군
  junghwa: [125.8289, 38.8592], // ko 중화군
  pyongyang: [125.7475, 39.0167], // en Pyongyang
  nampo: [125.4089, 38.7356], // en Nampo (진남포, 1904-03 일본 제1군 주력 상륙지)
  sukchon: [125.6167, 39.4167], // ko 숙천군
  anju: [125.66, 39.62], // en Anju, South Pyongan
  pakchon: [125.586, 39.722], // en Pakchon County
  jongju: [125.2101, 39.6928], // ko 정주시
  seoncheon: [124.9173, 39.7991], // ko 선천군
  cheolsan: [124.6431, 39.7492], // ko 철산군
  ryongchon: [124.4635, 39.9839], // ko 룡천군
  uiju: [124.5319, 40.1969], // en Uiju County
  // 만주 (전선 경유점 옆 이름 붙은 곳 — 다각형이 이 점들을 어느 쪽에 두는지 확인용)
  jiuliancheng: [124.4626, 40.2013], // 위키데이터 Q10879020 九连城镇
  hushan: [124.5153, 40.2217], // en Hushan Great Wall
  fenghuangcheng: [124.0667, 40.45], // en Fengcheng, Liaoning
  dagushan: [123.5899, 39.8974], // zh 孤山镇 (东港市)
  pikou: [122.3336, 39.3971], // zh 皮口街道 (피쯔워)
  jinzhou: [121.7202, 39.0985], // en Jinzhou District
  lushun: [121.2569, 38.8508], // en Lüshunkou District
  hill203: [121.1934, 38.8286], // ja 二〇三高地
  liaoyang: [123.176, 41.279], // en Liaoyang
  yantai: [123.3333, 41.4333], // en Dengta (옌타이 탄광)
  benxihu: [123.768, 41.329], // en Xihu District, Benxi
  sandepu: [123.0869, 41.5215], // 위키데이터 Q11138385 沈旦堡镇
  qinghecheng: [124.2254, 41.4546], // zh 清河城镇
  mukden: [123.4281, 41.8025], // en Shenyang
  fushun: [123.957, 41.881], // en Fushun
  tieling: [123.726, 42.2237], // en Tieling
  liaoMouth: [122.1489, 40.6692], // en Liao River (어귀)
  tianzhuangtai: [122.1395, 40.8392], // zh 田庄台镇 (랴오허 서쪽 기슭)
  xinmin: [122.823, 41.997], // en Xinmin, Liaoning (랴오허 서쪽, 중립 지대)
};

// ── 도형 도우미 ──
/** 점 하나를 반지름 km인 12각형으로 */
const ring = ([x, y], km) => {
  const dy = km / 111.32, dx = dy / Math.cos((y * Math.PI) / 180);
  return [...Array(12)].map((_, k) => [x + dx * Math.cos((k * Math.PI) / 6), y + dy * Math.sin((k * Math.PI) / 6)]);
};
/** 길을 따라 한쪽 폭 halfKm인 회랑: 구간마다 두 끝의 12각형을 볼록 껍질로 잇고 합친다 */
const corridor = (pts, halfKm) => U(...pts.slice(1).map((b, i) => P(convexHull([...ring(pts[i], halfKm), ...ring(b, halfKm)]))));

// ── 대한제국 안 일본군 회랑 ──
// 인천·한성 → 개성·평산·서흥·봉산·황주·중화 → 평양 (1904-02-21 선발대 평양 입성)
const ROAD_SOUTH = [C.incheon, C.seoul, C.kaesong, C.pyeongsan, C.seoheung, C.bongsan, C.hwangju, C.junghwa, C.pyongyang];
// 평양~진남포는 한쪽 5km(넓히면 대동강 하구 건너 남쪽 기슭에 떨어진 조각이 생김)
// 평양 → 숙천·안주(1904-03-18)·박천·정주·선천·철산·용천 → 의주 (4월 하순 제1군 집결)
const ROAD_NORTH = [C.pyongyang, C.sukchon, C.anju, C.pakchon, C.jongju, C.seoncheon, C.cheolsan, C.ryongchon, C.uiju];
const KOREA_FULL = () => [corridor(ROAD_SOUTH, 15), corridor(ROAD_NORTH, 15), corridor([C.pyongyang, C.nampo], 5)];

// ── 랴오허: 러시아군 점령 지역(동쪽)과 청의 중립 지대(서쪽)의 경계 ──
// 어귀(위키 좌표)에서 톈좡타이 동쪽, 랴오중 서쪽, 신민 동쪽, 톄링 서쪽을 지나 동·서 랴오허가 만나는 곳(창투 서쪽)까지. 이름 없는 점은 강줄기 어림
const LIAO = [[122.15, 40.66], [122.17, 40.84], [122.3, 41.05], [122.52, 41.3], [122.6, 41.5], [122.78, 41.75], [122.92, 42.0], [123.2, 42.2], [123.5, 42.35], [123.62, 42.6], [123.65, 42.8], [123.6, 42.98]];
// 랴오허 동쪽 땅: 랴오허 → 합류점에서 정북(동경 123.6, 북위 48.6까지 — 전역 범위 여백 밖) → 동쪽 → 남쪽 바다(북위 38.4, 산둥반도는 밖) → 랴오둥만 바다로 어귀에 닫음
const EAST_OF_LIAO = P([...LIAO, [123.6, 48.6], [135.5, 48.6], [135.5, 38.4], [120.5, 38.4], [120.5, 39.5], [121.9, 40.55]]);

// ── 일본군 점령지 (만주) ──
/** 전선(서→동 경유점) 남쪽 전부: 동쪽 끝은 대한제국 땅까지 넘겨 두고 만주 땅과 겹쳐 자른다 */
const southOf = (front) => P([...front, [125.8, front.at(-1)[1]], [125.8, 37.8], [120.6, 37.8], [120.6, front[0][1]]]);
// 뤼순 요새 둘레(1904-08 일본군이 다가선 선, 서쪽 루이자만 ~ 동쪽 해안). 203고지는 안쪽(12-5 점령), 남쪽은 바다
const PORT_ARTHUR = P([[121.0, 38.6], [121.0, 38.84], [121.08, 38.845], [121.15, 38.875], [121.22, 38.89], [121.3, 38.885], [121.36, 38.86], [121.42, 38.8], [121.5, 38.6]]);
const JP = {
  // 1904-04-30~05-01 압록강 전투: 후산·주롄청·하마탕 다리목. 안둥(단둥)은 넣지 않음
  yalu: P([[124.42, 40.12], [124.38, 40.2], [124.3, 40.3], [124.35, 40.38], [124.5, 40.4], [124.65, 40.35], [124.72, 40.25], [124.6, 40.12], [124.5, 40.08]]),
  // 1904-05 제1군 펑황청(5월 초)·안둥과 제10사단 다구산 상륙지(5월 중순). 슈옌(6-8)·콴뎬은 밖
  firstArmyMay: P([[124.35, 39.8], [123.9, 39.75], [123.45, 39.78], [123.45, 39.95], [123.6, 40.08], [123.8, 40.3], [123.9, 40.55], [124.1, 40.6], [124.35, 40.5], [124.6, 40.4], [124.75, 40.25], [124.6, 40.05]]),
  // 1904-05-05 피쯔워 상륙 ~ 05-26 난산: 푸란뎬 철도를 끊고 진저우 목까지(남쪽 끝은 난산 남쪽 약 5km, 북위 39.03). 와팡뎬·더리쓰(러시아군)와 다롄(5-30 입성)은 밖
  secondArmyMay: P([[122.7, 39.15], [122.55, 39.45], [122.3, 39.56], [122.05, 39.55], [121.85, 39.52], [121.6, 39.45], [121.5, 39.2], [121.55, 39.05], [121.65, 39.03], [121.8, 39.03], [121.9, 39.0], [122.2, 38.98]]),
  // 1904-09-04 랴오양 점령: 타이쯔허 북쪽 옌타이 탄광 앞, 동쪽은 롄산관·모톈링(6-27)과 콴뎬 쪽 산지. 번시후는 아직 밖
  liaoyang: southOf([[121.9, 41.1], [122.5, 41.2], [122.85, 41.3], [123.1, 41.36], [123.3, 41.39], [123.45, 41.36], [123.6, 41.25], [123.75, 41.1], [123.95, 41.0], [124.25, 40.92], [124.6, 40.8], [124.95, 40.68], [125.4, 40.6]]),
  // 1904-10-17 사허 전투 뒤 겨울 전선(1905-01까지 그대로): 훈허 건너 산데푸(선단바오) 앞, 사허 역 앞, 완바오산 남쪽, 번시후 북쪽, 동쪽 산지는 칭허청 남쪽
  shaho: southOf([[121.9, 41.2], [122.45, 41.3], [122.6, 41.42], [122.85, 41.5], [123.05, 41.58], [123.25, 41.6], [123.38, 41.62], [123.5, 41.6], [123.62, 41.5], [123.72, 41.42], [123.85, 41.4], [123.98, 41.3], [124.1, 41.15], [124.35, 41.0], [124.65, 40.85], [125.0, 40.72], [125.4, 40.62]]),
  // 1905-03-10 펑톈 점령: 펑톈 북쪽 푸허 선(약 25km), 푸순(압록강군 3-10)과 칭허청(2월 하순) 포함. 톄링(3-16)은 밖
  mukden: southOf([[122.6, 41.8], [122.95, 42.05], [123.2, 42.07], [123.45, 42.05], [123.7, 42.0], [123.95, 41.98], [124.15, 41.9], [124.35, 41.7], [124.45, 41.45], [124.6, 41.2], [124.85, 41.0], [125.1, 40.85], [125.45, 40.7]]),
};

// ── 장면 × 진영 ──
// korea: 대한제국 땅 위 일본군 도형(그대로), manchuria: 만주 땅과 겹칠 일본군 도형, portArthur: 뤼순 요새가 아직 러시아군 손에 있으면 true
const MAIN = [
  { date: '1904-02-09', korea: [corridor([C.incheon, C.seoul], 12)], manchuria: [], portArthur: true, note: '일본군 제물포 상륙·한성 입성' },
  { date: '1904-05-01', korea: KOREA_FULL(), manchuria: [JP.yalu], portArthur: true, note: '일본군 인천·한성~의주 길, 압록강 다리목(후산·주롄청)' },
  { date: '1904-05-26', korea: KOREA_FULL(), manchuria: [JP.firstArmyMay, JP.secondArmyMay], portArthur: true, note: '일본군 한성~의주 길, 제1군(펑황청·안둥)·다구산 상륙지, 제2군(피쯔워~진저우)' },
  { date: '1904-09-04', korea: KOREA_FULL(), manchuria: [JP.liaoyang], portArthur: true, note: '일본군 한성~의주 길, 랴오양 남쪽 랴오둥 전체(뤼순 요새 빼고)' },
  { date: '1904-10-17', korea: KOREA_FULL(), manchuria: [JP.shaho], portArthur: true, note: '일본군 한성~의주 길, 사허 남쪽(뤼순 요새 빼고)' },
  { date: '1905-01-02', korea: KOREA_FULL(), manchuria: [JP.shaho], portArthur: false, note: '일본군 한성~의주 길, 사허 남쪽과 뤼순' },
  { date: '1905-03-10', korea: KOREA_FULL(), manchuria: [JP.mukden], portArthur: false, note: '일본군 한성~의주 길, 펑톈·푸순까지' },
];

const out = [];
const MANCHURIA_BOX = box(119, 37.5, 131, 49);
for (const s of MAIN) {
  const year = Number(s.date.slice(0, 4));
  const qing = terrOrEmpty('qing', year);
  // 만주 땅: 청 영토 + 관둥주(1904 러시아, 1905 일본 — 연 단위 영토는 해 끝 모습). 대한제국 땅은 들어가지 않는다
  const manchuriaLand = I(U(qing, terrOrEmpty('russia', year), terrOrEmpty('japan', year)), MANCHURIA_BOX);
  let jpManchuria = s.manchuria.length ? I(I(U(...s.manchuria), EAST_OF_LIAO), manchuriaLand) : [];
  if (s.portArthur) jpManchuria = D(jpManchuria, PORT_ARTHUR);
  // 대한제국 회랑은 만주 땅 밖으로 자른다(의주 둘레 원이 압록강 건너 안둥까지 덮지 않게 — 청 땅은 경유점 다각형만)
  const japan = roundSafe(U(D(U(...s.korea), manchuriaLand), jpManchuria), 4);
  // 러시아군 점령 지역: 랴오허 동쪽 ∩ (그해 청 영토 + 간도 귀속 논쟁 지역), 일본군 점령지 뺌
  const russia = roundSafe(D(I(EAST_OF_LIAO, U(qing, terrOrEmpty('gando-disputed', year))), jpManchuria), 4);
  writeGeojson(path.join(OUT, 'main', `${s.date}-russia.geojson`), russia, { note: '러시아군 점령 지역(랴오허 동쪽 만주, 1900년부터 주둔)' });
  writeGeojson(path.join(OUT, 'main', `${s.date}-japan.geojson`), japan, { note: s.note });
  out.push(`main/${s.date}`);
}

// ── 사할린: 1905-07-31 러시아군 항복 → 섬 전체 일본 점령 ──
// 타타르 해협 가운데 선 동쪽(라페루즈 해협 북쪽, 홋카이도는 밖) 다각형을 그대로 쓴다. 빌드가 러시아 영토 해안선·육지로 자른다. 남쪽 절반은 연 단위 영토(1905)에서 이미 일본.
// (그해 영토와 겹쳐 만들었더니 반올림 차이로 북부 서해안에 넓이 0 러시아 조각이 남았다)
// 해협 선은 육지 자료(50m) 양쪽 해안 경도의 가운데(가장 좁은 북위 52.2도: 대륙 141.49·섬 141.66 → 141.575). 바다 쪽을 넉넉히 두어 빌드가 해안선으로 자른다
// (처음에 육지 자료의 섬 조각을 그대로 썼더니 코르사코프·알렉산드롭스크 좌표가 그 해안선 밖 0.1~1km라 빠졌다)
const SAKHALIN_SIDE = P([[140.6, 45.75], [141.0, 47.0], [141.1, 48.6], [141.3, 50.0], [141.4, 51.0], [141.52, 51.8], [141.575, 52.2], [141.52, 52.6], [141.62, 53.0], [141.6, 53.4], [141.45, 53.8], [141.3, 54.6], [145.5, 54.6], [145.5, 45.75]]);
// 러시아 진영은 해협 선 서쪽 대륙의 그해 러시아 영토(전역 범위 근처만). entities: [russia]로 칠하면 빌드가 해안선으로 자른 북사할린과
// 일본 도형이 해안 경계를 함께 써서 북부 서해안(북위 53.34~53.39)에 폭 수십 m의 러시아 실오라기가 남았다
const russiaMainland = D(I(terrOrEmpty('russia', 1905), box(132, 44, 150, 58)), SAKHALIN_SIDE);
writeGeojson(path.join(OUT, 'sakhalin', '1905-07-31-russia.geojson'), roundSafe(russiaMainland, 4), { note: '러시아 영토(대륙 쪽)' });
writeGeojson(path.join(OUT, 'sakhalin', '1905-07-31-japan.geojson'), roundSafe(SAKHALIN_SIDE, 4), { note: '일본군 점령(7-7 남부 상륙, 7-24 북부 상륙, 7-31 러시아군 항복)' });
out.push('sakhalin/1905-07-31');

console.log(`러일 전쟁: geojson ${out.length * 2}개 (${out.join(', ')})`);
