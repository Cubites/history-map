// 7년 전쟁 india 전역(인도 — 벵골과 3차 카르나타카 전쟁, 1756~1761) 장면별 회사 땅·점령 도형
// scenes()가 [{ date, parts: { 진영: [도형, 설명] } }]를 돌려준다(gen.mjs가 geojson으로 씀).
// 칠하는 법(결정 SY-9): 영국·프랑스 동인도 회사가 쥔 땅만 칠한다. 벵골 나와브·카르나타카 나와브·하이데라바드 니잠·마라타·마이소르는 칠하지 않는다.
//   프랑스는 YAML의 entities로 french-india(퐁디셰리·카리칼·야남 — 판 1674~1757·1757~1947이 같은 모양이고 샹데르나고르는 들어 있지 않음)를 칠하고,
//   영국 회사 땅은 저장소 항목 company-india의 도형이 1765년부터라 모두 여기서 만든다(britain 진영).
//   1만 km² 밑 작은 회사 땅·요새는 반지름 6~15km 원으로 보이게 한다(끝 기준 5).
// 육지 바탕: 원과 다각형은 그 해 나와브·니잠 영토(bengal-nawabs·carnatic-nawab·hyderabad-state)와 french-india의 합과 겹쳐(교집합) 바다를 뺀다.
//   이 항목들은 1757년에 판이 바뀌지만 1756·1757·1759·1760·1761 넓이가 거의 같다(재봄, 결과 노트).
// 근거 날짜(위키백과 en 머리글·전문, fr): 캘커타 1756-06-20 나와브가 빼앗음 → 1757-01-02 영국이 되찾음, 샹데르나고르 1757-03-23 영국 점령(1763년까지),
//   플라시 1757-06-23, 포트 세인트 데이비드 1758 프랑스(랠리) → 1760 프랑스군이 버리고 영국 분견대가 되찾음, 마드라스 포위 1758-12~1759-02-16,
//   마술리파트남 1759-04-07 영국, 북부 시르카르는 1759년 프랑스에서 영국으로 넘어갔으나 마술리파트남 말고는 니잠 관할로 남김(「Northern Circars」),
//   카리칼 1760-04-05 영국, 퐁디셰리 포위 1760-09-04~1761-01-15, 진지 요새 1761년 영국(「Gingee Fort」).
// 이름 붙은 점은 아래 표 C(위키백과 API 좌표), 이름 없는 점은 강 어귀·산줄기 어림이다(지도 그림을 따라 그리지 않음).
import { D, I, P, T, U, box, disc } from './lib.mjs';

/** 지명 좌표 [경도, 위도] — 위키백과 en API(prop=coordinates) 2026-12-10, 괄호는 문서 제목 */
export const C = {
  calcutta: [88.37, 22.5675], // Kolkata (윌리엄 요새는 좌표 없음)
  chandernagore: [88.38, 22.87], // Chandannagar
  barrackpore: [88.37, 22.76], // Barrackpore
  budgeBudge: [88.1739, 22.4737], // Budge Budge
  diamondHarbour: [88.1895, 22.1927], // Diamond Harbour, India
  kulpi: [88.2449, 22.0815], // Kulpi
  baruipur: [88.4323, 22.3607], // Baruipur
  plassey: [88.25, 23.8], // Battle of Plassey
  murshidabad: [88.27, 24.18], // Murshidabad
  madras: [80.2869, 13.0797], // Fort St. George
  fortStDavid: [79.7811, 11.7403], // Fort St. David (쿠달로르)
  pondicherry: [79.829, 11.934], // Pondicherry
  karikal: [79.8319, 10.9327], // Karaikal
  gingee: [79.3948, 12.2501], // Gingee Fort
  wandiwash: [79.62, 12.5], // Vandavasi
  tindivanam: [79.6504, 12.2267], // Tindivanam
  conjeeveram: [79.7037, 12.832], // Kanchipuram
  chingleput: [79.9888, 12.6819], // Chengalpattu
  masulipatam: [81.1302, 16.1813], // Machilipatnam
  vizagapatam: [83.2922, 17.6939], // Visakhapatnam
  vinukonda: [79.75, 16.05], // Vinukonda
  bhadrachalam: [80.8826, 17.6669], // Bhadrachalam
  paderu: [82.6667, 18.0833], // Paderu
  rayagada: [83.42, 19.17], // Rayagada
  chilika: [85.3167, 19.7167], // Chilika Lake
  // 1760-09-27 회사에 넘어간 세 지방의 경유점(검토 R2)
  katwa: [88.13, 23.65], // Katwa
  ilambazar: [87.53, 23.63], // Ilambazar
  asansol: [86.99, 23.68], // Asansol
  durgapur: [87.3167, 23.55], // Durgapur
  arambagh: [87.78, 22.88], // Arambagh
  khanakul: [87.8666, 22.7292], // Khanakul
  tribeni: [88.4, 22.99], // Tribeni, Hooghly
  kalna: [88.3522, 23.2172], // Kalna, India
  garhbeta: [87.36, 22.86], // Garbeta
  ghatal: [87.72, 22.67], // Ghatal
  tamluk: [87.92, 22.3], // Tamluk
  haldia: [88.0698, 22.0667], // Haldia
  contai: [87.75, 21.78], // Contai
  digha: [87.5096, 21.6384], // Digha
  dantan: [87.27, 21.9106], // Dantan
  gopiballavpur: [86.9, 22.22], // Gopiballavpur
  jhargram: [86.98, 22.45], // Jhargram
  chittagong: [91.8325, 22.335], // Chittagong
  sitakunda: [91.66, 22.62], // Sitakunda
  fatikchhari: [91.7811, 22.6878], // Fatikchhari
  rangunia: [92.0469, 22.4661], // Rangunia
  satkania: [92.0806, 22.1033], // Satkania Upazila
  chakaria: [92.076, 21.764], // Chakaria
  ramu: [92.1, 21.4583], // Ramu Upazila
  coxsBazar: [92.005, 21.4272], // Cox's Bazar
};

/** 육지 바탕: 그 해 벵골·카르나타카 나와브, 하이데라바드 니잠, 프랑스령 인도 영토의 합 */
const LAND = (y) => U(T('bengal-nawabs', y), T('carnatic-nawab', y), T('hyderabad-state', y), T('french-india', y));
/** 육지 위의 원 */
const ring = (y, at, km) => I(LAND(y), disc(at, km));
/** 퐁디셰리·카리칼 둘레를 덮는 상자(french-india에서 이 둘만 고를 때 — 마헤·야남은 밖) */
const POND_KARIKAL = box(79.6, 10.8, 80.0, 12.1);

// ══ 영국 회사 땅 ══
/** 캘커타(윌리엄 요새와 도시) 둘레 반지름 8km: 1757-01-02 클라이브·왓슨이 되찾음 */
const CALCUTTA = (y) => ring(y, C.calcutta, 8);
/** 샹데르나고르(찬데르나고르) 둘레 반지름 6km: 1757-03-23 영국 점령, 1763 파리 조약까지 군정 */
const CHANDERNAGORE = (y) => ring(y, C.chandernagore, 6);
/** 24개 파르가나: 플라시 뒤 미르 자파르가 1757년 12월 회사에 넘긴 지주권 땅. 캘커타 북쪽(배럭포어 앞)에서 남쪽 쿨피까지 후글리강 동쪽 기슭,
 *  동쪽은 바루이푸르 너머 어림. 서쪽 선은 후글리강(버지버지·다이아몬드하버) 동쪽 기슭. 넓이 약 2,300km²(문헌의 882제곱마일 안팎), 오차 ±10km */
const PARGANAS = (y) =>
  I(LAND(y), P([[88.42, 22.74], [88.6, 22.66], [88.62, 22.35], [88.5, 22.1], [88.3, 22.03], [88.21, 22.07], [88.2, 22.2], [88.17, 22.3], [88.17, 22.47], [88.3, 22.53], [88.34, 22.6], [88.36, 22.74]]));
/** 마드라스(세인트조지 요새와 블랙타운) 둘레 반지름 10km */
const MADRAS = (y) => ring(y, C.madras, 10);
/** 포트 세인트 데이비드(쿠달로르) 둘레 반지름 8km — 북쪽 퐁디셰리 땅과 겹치는 곳은 뺌 */
const FSD = (y) => D(ring(y, C.fortStDavid, 8), T('french-india', y));
/** 마술리파트남 둘레 반지름 15km: 1759-04-07 영국이 빼앗고, 북부 시르카르 가운데 이 항구만 영국이 직접 쥠 */
const MASULIPATAM = (y) => ring(y, C.masulipatam, 15);
/** 부르드완·미드나포르·치타공: 미르 카심이 나와브 자리를 얻는 대가로 1760-09-27 회사에 넘긴 세 지방(즉위 10-20)(위키백과 en 「Burdwan Raj」 — 같은 날 세 지방 할양,
 *  「Midnapore district」 — 1760년 부르드완·치타공과 함께 넘어감). 24개 파르가나와 같은 지주권·세입권 근거라 1761 장면부터 칠한다(결정 SY-33 뒤집음, 검토 R2).
 *  경유점은 위 표 C의 위키백과 좌표이고, 이름 없는 점은 강줄기 어림이다. 오차 ±20km.
 *  부르드완: 북쪽은 아자이강(카트와 → 일람바자르 → 아산솔 북쪽), 서쪽은 아산솔 서쪽, 남서쪽은 두르가푸르에서 다모다르강 남쪽의 인다스·코툴푸르 둘레까지(비슈누푸르의 말라부미는 뺌),
 *    남쪽은 아람바그·카나쿨과 하우라 쪽 후글리강 서쪽 기슭, 동쪽은 후글리강 서쪽 기슭(트리베니 → 칼나 → 카트와). 문헌 넓이 5,174제곱마일(약 1만 3천 km²)과 견줌 */
const BURDWAN = P([
  C.katwa, C.ilambazar, [87.0, 23.74], [86.83, 23.67], [86.95, 23.55], C.durgapur, [87.35, 23.38], [87.4, 23.12], [87.55, 22.95], [C.arambagh[0] - 0.12, C.arambagh[1] - 0.02],
  [C.khanakul[0] - 0.08, C.khanakul[1] - 0.06], [87.95, 22.55], [88.1, 22.47], [88.25, 22.55], [88.3, 22.75], C.tribeni, C.kalna, [88.2, 23.45],
]);
/** 미드나포르: 루프나라얀강 서쪽(가탈 → 탐루크 → 할디아)에서 바다(콘타이·디가), 수바르나레카강 어귀(단탄 남쪽), 서쪽 자르그람·고피발라브푸르 너머 숲 지대 어귀, 북쪽 가르베타·찬드라코나 둘레까지 */
const MIDNAPORE = P([
  [87.25, 23.02], [87.55, 22.85], C.ghatal, [87.85, 22.5], C.tamluk, C.haldia, [87.95, 21.9], C.contai, C.digha, [87.35, 21.58], C.dantan,
  [87.0, 22.0], C.gopiballavpur, [86.72, 22.3], [86.75, 22.6], [87.0, 22.8],
]);
/** 치타공: 페니강(북쪽 끝)에서 해안을 따라 콕스바자르 남쪽까지, 동쪽은 구릉 가장자리(파티크차리 → 랑구니아 → 사트카니아 → 차카리아 → 라무) 어림 */
const CHITTAGONG_P = P([
  [91.45, 22.9], [91.65, 23.0], C.fatikchhari, [91.95, 22.6], [C.rangunia[0] + 0.08, C.rangunia[1]], [C.satkania[0] + 0.08, C.satkania[1]],
  [C.chakaria[0] + 0.08, C.chakaria[1]], [C.ramu[0] + 0.07, C.ramu[1]], [92.05, 21.3], [91.9, 21.4], [91.82, 21.8], [91.75, 22.2], [91.6, 22.5], [91.45, 22.75],
]);
/** 세 지방 합(육지): 약 2만 8,700km² — 부르드완 약 1만 650·미드나포르 약 1만 2,300·치타공 약 5,700(문헌 합 약 3만과 견줌) */
const CEDED1760 = (y) => I(LAND(y), U(BURDWAN, MIDNAPORE, CHITTAGONG_P));

// ══ 프랑스 쪽 땅 ══
/** 진지(센지) 요새 둘레 반지름 8km: 1750년부터 프랑스 수비대, 1761년 영국에 넘어감 */
const GINGEE = (y) => ring(y, C.gingee, 8);
/** 북부 시르카르(1757): 니잠 살라바트 장이 1753년 부시에게 준 다섯 시르카르 — 군들라캄마강에서 칠리카 호수까지의 해안 띠.
 *  안쪽 선은 비누콘다 서쪽(군투르 시르카르 서쪽 끝) → 팔나두 → 크리슈나강 북쪽 → 바드라찰람(고다바리강) → 파데루 → 라야가다 → 칠리카 호수 어림(동고츠산맥 기슭).
 *  하이데라바드 항목과 겹쳐 쓴다(남쪽 끝은 항목 경계 — 옹골은 카르나타카 쪽). 위키백과 「Northern Circars」의 넓이 약 7만 8천km²와 견줌. 오차 ±40km */
const CIRCARS57 = I(
  T('hyderabad-state', 1757),
  P([
    [79.45, 15.3], [79.45, 15.6], [C.vinukonda[0] - 0.2, C.vinukonda[1]], [79.4, 16.45], [79.9, 16.75], [80.6, 17.15],
    C.bhadrachalam, [81.3, 17.95], C.paderu, [82.7, 18.6], C.rayagada, [84.2, 19.55], [84.9, 20.0], [85.4, 19.95],
    [85.7, 19.5], [84.5, 18.2], [83.0, 17.0], [82.4, 16.3], [81.3, 15.6], [80.3, 15.25],
  ]),
);

/** 장면 목록: parts는 { 진영: [도형, 설명] } */
export function scenes() {
  return [
    {
      // 플라시 전투 날. 24개 파르가나는 12월에야 받음, 포트 세인트 데이비드는 아직 영국
      date: '1757-06-23',
      parts: {
        britain: [U(CALCUTTA(1757), CHANDERNAGORE(1757), MADRAS(1757), FSD(1757)), '영국 동인도 회사의 캘커타·찬데르나고르(3월 점령)·마드라스·포트 세인트 데이비드'],
        france: [U(CIRCARS57, GINGEE(1757)), '부시가 쥔 북부 시르카르와 프랑스 수비대의 진지 요새'],
      },
    },
    {
      // 와디와시 전투 날. 북부 시르카르는 니잠 관할로 돌아가 칠하지 않음(마술리파트남만 영국)
      date: '1760-01-22',
      parts: {
        britain: [U(CALCUTTA(1760), PARGANAS(1760), CHANDERNAGORE(1760), MADRAS(1760), MASULIPATAM(1760)), '영국 동인도 회사의 캘커타·24개 파르가나·찬데르나고르·마드라스·마술리파트남'],
        france: [U(FSD(1760), GINGEE(1760)), '프랑스군이 쥔 포트 세인트 데이비드(1758년 6월부터)와 진지 요새'],
      },
    },
    {
      // 퐁디셰리 항복 날. 카리칼(1760-04-05)·포트 세인트 데이비드(1760)도 영국
      date: '1761-01-15',
      parts: {
        britain: [
          U(CALCUTTA(1761), PARGANAS(1761), CEDED1760(1761), CHANDERNAGORE(1761), MADRAS(1761), MASULIPATAM(1761), FSD(1761), I(T('french-india', 1761), POND_KARIKAL)),
          '영국 동인도 회사의 땅(1760년 9월 받은 부르드완·미드나포르·치타공 포함)과 영국군이 차지한 퐁디셰리·카리칼·포트 세인트 데이비드',
        ],
        france: [GINGEE(1761), '아직 프랑스 수비대가 지키는 진지 요새'],
      },
    },
  ];
}
