// 몽골의 정복 전쟁 west 전역(호라즘·서방 원정, 1219~1258) 장면별 점령 도형
// scenes()가 [{ date, parts: { 진영: [도형, 설명] } }]를 돌려준다(gen.mjs가 씀).
// 진영 본토는 YAML의 entities(그 해 나라 영토)로 칠하고, 여기서는 '군이 실제로 쥔 남의 땅'과 '연 단위 영토(그해 말 모습)가 장면 날짜와 어긋나는 땅'만 만든다.
// 근거: 위키백과 en 「Mongol invasion of the Khwarazmian Empire」·「Otrar Catastrophe」·「Siege of Bukhara」·「Siege of Samarkand (1220)」·「Siege of Gurganj」·
//   「Battle of Parwan」·「Battle of the Indus」·「Battle of the Kalka River」·「Siege of Kiev (1240)」·「First Mongol invasion of Poland」·「First Mongol invasion of Hungary」·
//   「Battle of Mohi」·「Siege of Baghdad」. 지도 그림을 따라 그리지 않았다. 이름 붙은 점은 아래 표 C(위키백과 API 좌표), 이름 없는 점은 강줄기·두 도시 사이 어림이다.
//
// home 판 주의: 전쟁 장면의 entities는 data/geo/home/ 판(뒤 권역이 늘리기 전 모양)을 칠한다. mongol-empire의 home 판은 이 전역 상자(빌드 여백 포함)
//   안에서 동경 85도 동쪽에만 있고, khwarazmian-empire의 home 판은 이란 쪽(동경 61.3도 서쪽)뿐이다. 그래서 몽골 진영은 entities를 쓰지 않고
//   전체 판(Tfull) mongol-empire를 장면 날짜에 맞게 고친 geojson 한 덩어리로 칠하고, 호라즘 진영은 entities(home)에 전체 판에만 있는 땅을 geojson으로 더한다.
//   이 전역에서 서방 칸국(golden-horde·chagatai-khanate·ilkhanate)은 따로 칠하지 않는다(YAML 머리 주석).
//
// 장면별로 확인한 연 단위 영토(2026-12-10, 빌드 여백 상자 안):
//   1220: mongol-empire 전체 판이 오트라르·부하라·사마르칸트를 덮음(그해 말 모습). 사마르칸트 남쪽(테르메즈·후탈 쪽, 북위 38.6도 남쪽) 약 5만 km²도
//         몽골로 나오나 테르메즈는 1220년 가을에야 함락 → 3월 장면에서는 호라즘으로 고침. khwarazmian-empire 전체 판은 구르간지·메르브·니샤푸르·헤라트·발흐·가즈니.
//   1221: khwarazmian-empire 전체 판 = home 판(이란 서부·케르만, 약 61만 km²). mongol-empire 전체 판은 구르간지·니샤푸르·헤라트를 덮으나 메르브·발흐·가즈니
//         둘레(1220년 호라즘 땅 약 30만 km²)는 어느 나라에도 들지 않음 → 동경 56.5도 동쪽·북위 31.8도 북쪽은 몽골로 덮음.
//   1240·1241: rus-principalities(1199~1242 한 판)·ryazan·volga-bulgaria·cuman-tribes(1242 앞 판)가 그대로 남음 → 몽골이 쥔 곳을 덮음.
//   1258: abbasid-caliphate 끝(1258 판 없음), mongol-empire 1258 전체 판이 1257년 아바스 땅을 다 덮음 → 장면 날의 아바스 땅은 1257년 판에서 몽골이 쥔 곳을 뺀 것.
import { D, I, P, T, Tfull, U, box, corridor, disc } from './lib.mjs';

/** 지명 좌표 [경도, 위도] — 위키백과 API(en, prop=coordinates)로 받은 문서 좌표(2026-12-10). 괄호는 문서 제목 */
export const C = {
  otrar: [68.3028, 42.8525],
  bukhara: [64.4231, 39.7667],
  samarkand: [66.9758, 39.6547],
  qarshi: [65.7847, 38.8611], // 나흐샤브 (Qarshi)
  termez: [67.2833, 37.2167],
  sighnaq: [66.9583, 44.1583],
  tashkent: [69.2797, 41.3111],
  khujand: [69.6319, 40.2794], // 후잔드
  gurganj: [59.152, 42.3257], // 구르간지 (Konye-Urgench)
  merv: [62.1925, 37.6628],
  nishapur: [58.7933, 36.2061],
  herat: [62.2031, 34.3419],
  balkh: [66.898, 36.7581],
  bamyan: [67.8333, 34.825],
  ghazni: [68.4233, 33.5492],
  kabul: [69.1783, 34.5253],
  parwan: [69.0, 35.0], // (Battle of Parwan)
  indus: [72.18, 33.77], // (Battle of the Indus)
  peshawar: [71.5675, 34.0144],
  damghan: [54.3408, 36.1642],
  rayy: [51.4344, 35.5975], // 레이 (Ray, Iran)
  isfahan: [51.6703, 32.6653],
  hamadan: [48.5147, 34.7983],
  kerman: [57.0575, 30.2625],
  tabriz: [46.3, 38.0667],
  derbent: [48.2889, 42.0578],
  kalka: [37.4956, 47.2508], // (Battle of the Kalka River)
  bilar: [50.3977, 54.9853], // 빌랴르 (Bilär)
  oldRyazan: [40.3833, 54.4], // 옛 랴잔 자리 (Spassk-Ryazansky) — 'Siege of Ryazan' 문서에는 좌표가 없음
  ryazan: [39.7425, 54.63],
  kolomna: [38.7833, 55.0833],
  moscow: [37.6178, 55.7558],
  vladimir: [40.4058, 56.1286], // (Vladimir, Russia)
  sit: [37.8519, 58.0686], // (Battle of the Sit River)
  torzhok: [34.9667, 57.0333],
  kozelsk: [35.7767, 54.0353],
  chernihiv: [31.2947, 51.4939],
  pereiaslav: [31.445, 50.065], // 페레야슬라블
  kyiv: [30.5233, 50.45], // 키예프
  smolensk: [32.0453, 54.7828],
  novgorod: [31.2667, 58.55], // (Veliky Novgorod)
  halych: [24.7286, 49.1247],
  volodymyr: [24.3222, 50.8481], // (Volodymyr, Ukraine)
  lublin: [22.5667, 51.25],
  sandomierz: [21.75, 50.6833],
  krakow: [19.9372, 50.0614],
  opole: [17.9242, 50.6667],
  wroclaw: [17.0325, 51.11],
  legnica: [16.2228, 51.1453], // (Battle of Legnica)
  veretsky: [23.1758, 48.8271], // 베레케 고개 (Veretskyi Pass)
  tihuta: [25.025, 47.28], // 보르고 고개 (Tihuța Pass)
  mohi: [20.9131, 47.9778], // (Battle of Mohi)
  pest: [19.1, 47.5], // 페슈트 (Pest, Hungary)
  esztergom: [18.7403, 47.7856],
  debrecen: [21.6244, 47.5317],
  oradea: [21.9211, 47.0722], // 바라드 (Oradea)
  sibiu: [24.1519, 45.7928],
  zagreb: [15.9775, 45.8131],
  alamut: [50.5861, 36.4447], // (Alamut Castle)
  kermanshah: [47.0911, 34.3369],
  khanaqin: [45.3919, 34.3475],
  baqubah: [44.6333, 33.75],
  baghdad: [44.3661, 33.3153],
  mosul: [43.1292, 36.3417],
  tikrit: [43.68, 34.61],
  samarra: [43.8742, 34.1983],
  erbil: [44.0092, 36.1912],
  hillah: [44.4314, 32.4775],
  wasit: [46.298, 32.188],
  kufa: [44.4, 32.03],
  basra: [47.81, 30.515],
};

// 빌드가 진영 덩어리를 자르는 상자와 같은 범위(전역 bounds [[14, 25], [80, 60]]에 폭의 1/4 여백: scripts/build-data/wars.ts boundsBox)
const BUILD_BOX = box(-2.5, 16.25, 96.5, 68.75);
/** 그 해 mongol-empire 전체 판을 빌드 상자로 자른 것 */
const MG = (year) => I(Tfull('mongol-empire', year), BUILD_BOX);

// ══ 1220-03-00 (부하라·사마르칸트 함락) ══
// 오트라르(1219년 12월 ~ 1220년 2월)·부하라(2월 10일 시가 항복)·사마르칸트(3월)가 몽골 손에. 테르메즈는 1220년 가을 11일 포위 끝에 함락(「Siege of Termez」),
//   그래서 사마르칸트·나흐샤브 남쪽(북위 38.6도 남쪽, 동경 64.5~71도: 테르메즈·차가니얀·후탈)은 3월에 아직 호라즘 땅으로 둔다.
//   호라즘 진영: entities(home 판 = 이란 쪽) + 전체 판에만 있는 땅(구르간지·호라산·발흐·가즈니 쪽) + 위의 남쪽 트란스옥시아나.
const SOUTH1220 = P([[64.5, 38.6], [71.0, 38.6], [71.0, 35.5], [64.5, 35.5]]);
const s1220 = () => {
  const mg = D(MG(1220), SOUTH1220);
  const kh = D(U(Tfull('khwarazmian-empire', 1220), I(Tfull('mongol-empire', 1220), SOUTH1220)), T('khwarazmian-empire', 1220), mg);
  return {
    mongol: [mg, '몽골 제국 땅(시르다리야강 유역과 부하라·사마르칸트 둘레를 몽골군이 쥠)'],
    khwarazm: [kh, '호라즘 땅 가운데 home 판에 없는 곳(구르간지·호라산·발흐·가즈니, 사마르칸트 남쪽)'],
  };
};

// ══ 1221-11-24 (인더스강 전투) ══
// 구르간지(1221년 4월)·니샤푸르(1221년 4월 10일)·메르브(1221년 봄)·발흐(1221년 초)가 함락, 잘랄 앗딘은 9월 파르완에서 이겼으나 가즈니를 버리고 인더스강까지 쫓김.
//   연 단위 mongol-empire 1221 전체 판 + 1220년 호라즘 땅 가운데 1221년 판 어느 나라에도 들지 않은 동쪽(동경 56.5도 동쪽·북위 31.8도 북쪽: 메르브·발흐·바미얀·
//   가즈니·카불)을 몽골로 덮는다. 마잔다란(동경 50~54도)과 칸다하르·시스탄 쪽(북위 31.8도 남쪽)은 누가 쥐었는지 자료가 모자라 칠하지 않는다.
//   헤라트는 파르완 전투(1221년 9월) 소식을 듣고 몽골 다루가치를 죽이고 들고일어났고, 엘지기데이의 두 번째 포위가 1221년 11~12월에 시작돼 1222년 6월 함락되었다
//   (위키백과 en 「Herat」·Encyclopaedia Iranica 요지). 장면 날(11월 24일)에는 반란군 손이었으나 성 하나(1만 km² 미만)라 연 단위대로 몽골 안에 둔다(알려진 근사).
//   호라즘 진영은 entities(home 1221 = 전체 판, 이란 서부·케르만)뿐이라 geojson을 만들지 않는다.
const EAST1221 = box(56.5, 31.8, 75.0, 46.0);
const s1221 = () => ({
  mongol: [D(U(MG(1221), I(Tfull('khwarazmian-empire', 1220), EAST1221)), T('khwarazmian-empire', 1221)), '몽골 제국 땅(트란스옥시아나·구르간지·호라산·발흐·가즈니까지)'],
});

// ══ 1240-12-06 (키예프 함락) ══
// 볼가 불가리아(1236)·랴잔(1237-12-21)·블라디미르(1238-02)·시티강(1238-03-04)·토르조크·코젤스크(1238 봄)·페레야슬라블·체르니히우(1239)·키예프(1240-11-28 ~ 12-06).
//   연 단위로는 그대로 남은 volga-bulgaria·ryazan·cuman-tribes와 rus-principalities의 동쪽·남쪽(블라디미르·체르니히우·페레야슬라블·키예프 땅)을 몽골로 덮는다.
//   rus 쪽 선(RUSEAST)은 스몰렌스크 동쪽 → 체르니히우 북쪽 → 키예프 서쪽 → 드니프로강 서쪽 기슭(경도 30.6도) 어림이다. 그 서쪽의 폴로츠크·투로우와
//   스몰렌스크·갈리치아-볼히니아는 rus 진영 entities, 노브고로드(novgorod-republic)는 공격받지 않아 칠하지 않는다.
//   쿠만은 드니프로강 동쪽(크림반도 포함)만 덮는다 — 강 서쪽 초원은 1241년 봄 몽골군이 헝가리로 가며 지나갔다(EASTDNIEPER의 강줄기 점은 키예프·체르카시·
//   크레멘추크·드니프로·자포리자·니코폴·헤르손 어림).
const RUSEAST = P([
  [32.5, 64.5], [32.5, 56.2], [33.5, 55.3], [33.2, 53.6], [31.2, 52.3], [30.4, 51.3], [30.0, 50.7], [30.1, 50.1], [30.6, 49.4], [30.6, 45.5], [52.0, 45.5], [52.0, 64.5],
]);
const EASTDNIEPER = P([
  [30.6, 53.0], [30.6, 50.4], [32.06, 49.44], [33.42, 49.07], [35.05, 48.46], [35.14, 47.84], [34.4, 47.57], [32.6, 46.64], [31.5, 46.3], [31.5, 43.5], [62.0, 43.5], [62.0, 53.0],
]);
const rusConquered = (year) => U(T('volga-bulgaria', year), T('ryazan', year), I(T('rus-principalities', year), RUSEAST));
const s1240 = () => ({
  mongol: [U(MG(1240), rusConquered(1240), I(T('cuman-tribes', 1240), EASTDNIEPER)), '몽골 제국 땅과 몽골군이 쥔 볼가 불가리아·쿠만 초원(드니프로강 동쪽)·랴잔·블라디미르·체르니히우·키예프'],
});

// ══ 1241-04-11 (레그니차·모히 전투) ══
// 폴란드: 산도미에시(2월 13일)·크라쿠프(3월 24일까지 불탐)·레그니차(4월 9일) — 휩쓸고 지나가 칠하지 않음(화살표). 헝가리: 바투의 본군이 베레케 고개로,
//   다른 갈래가 보르고 고개로 들어옴. 4월 11일 모히. 티서강 동쪽(샤요강 어귀 북쪽은 샤요강 서쪽 기슭, 미슈콜츠 서쪽)과 트란실바니아를 몽골로 덮는다.
//   선(HUNEAST)의 강줄기 점: 티서강 티서퓌레드·솔노크·촌그라드·세게드 서쪽 기슭, 남쪽은 다뉴브강. 쿠만(몰다비아·왈라키아 포함)은 이때 다 몽골군이 지나가 덮는다.
//   갈리치아-볼히니아는 1240년 12월 ~ 1241년 초 휩쓸고 지나가 칠하지 않는다(rus 진영은 이 장면에 없음).
const HUNEAST = P([
  [20.6, 49.8], [20.6, 48.3], [20.75, 47.95], [20.76, 47.62], [20.2, 47.18], [20.14, 46.71], [20.15, 46.25], [20.3, 45.1], [23.0, 44.3], [30.0, 44.3], [30.0, 49.8],
]);
const s1241 = () => ({
  mongol: [U(MG(1241), rusConquered(1241), T('cuman-tribes', 1241), I(T('hungary-kingdom', 1241), HUNEAST)), '몽골 제국 땅과 몽골군이 쥔 루스 동부·남부·쿠만 초원·헝가리 동부(티서강 동쪽·트란실바니아)'],
});

// ══ 1258-02-10 (바그다드 함락) ══
// 1월 22일 몽골군이 바그다드 동쪽에 닿고 1월 말 총공격, 2월 10일 칼리프 항복(「Siege of Baghdad」). 장면 날 몽골이 쥔 이라크: 바그다드 둘레 반지름 60km와
//   동쪽 길(카나킨 → 바쿠바 → 바그다드) 30km 띠. 나머지 1257년 아바스 땅(사마라·티크리트·에르빌·힐라·쿠파·와시트·바스라)은 아바스 진영 geojson으로 둔다
//   (이들 도시가 언제 항복했는지는 사료마다 달라 장면 날에는 아바스로 둠).
const IRAQ1258 = U(disc(C.baghdad, 60), corridor([C.khanaqin, C.baqubah, C.baghdad], 30));
const s1258 = () => {
  const abb = D(T('abbasid-caliphate', 1257), IRAQ1258);
  return {
    abbasid: [abb, '아바스 칼리프국에 남은 땅(1257년 영토에서 몽골군이 쥔 바그다드 둘레를 뺌)'],
    mongol: [D(MG(1258), abb), '몽골 제국 땅(이란과 바그다드 둘레)'],
  };
};

export function scenes() {
  return [
    { date: '1220-03-00', parts: s1220() },
    { date: '1221-11-24', parts: s1221() },
    { date: '1240-12-06', parts: s1240() },
    { date: '1241-04-11', parts: s1241() },
    { date: '1258-02-10', parts: s1258() },
  ];
}
