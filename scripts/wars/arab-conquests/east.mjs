// 아랍의 정복 전쟁 east 전역(동방 — 이라크·이란·중앙아시아·신드, 633~731) 장면별 점령 도형
// scenes()가 [{ date, parts: { 진영: [도형, 설명] } }]를 돌려준다(gen.mjs가 씀). 꼴은 west.mjs와 같다.
// 칠하는 법: 칼리프국 진영은 west와 같이 장면마다 rashidun-caliphate(661년 전)·umayyad-caliphate(661년부터) 전체 판을 빌드 상자로 자른 geojson 한 덩어리.
//   사산은 home 판에 동경 61.8도 동쪽(호라산 동부·시스탄 동쪽)이 빠져 있어(2026-12-13 잼: 636년 home 194만 km², 전체 212만 km²) 이 전역에서는 전체 판 geojson으로 칠한다
//   (west는 빌드 상자가 동경 55도까지라 home 판으로 충분했다). 신드는 차치 왕조 판이 711년에 끝나 712년 장면은 710년 판을 잘라 칠한다.
//   동로마는 이 전역에서 칠하지 않는다(맞상대는 west 전역에서 칠함). 상자는 레반트 대부분을 비켜 가도록 서쪽 변을 동경 36.75도에 두었다.
//   소그드·토하라·투르기시 진영은 참전 기간이 장면 날짜를 덮는 해에 칠할 땅이 없어(소그드 도시 국가 판은 712년에 끝남) 화살표로만 보인다.
// 근거: 위키백과 en 「Muslim conquest of Persia」·「Battle of al-Qadisiyyah」·「Siege of Ctesiphon (637)」·「Battle of Nahavand」·「Yazdegerd III」·
//   「Muslim conquest of Transoxiana」·「Siege of Samarkand (712)」·「Arab conquest of Sindh」·「Battle of Aror」·「Siege of Debal」.
//   지도 그림을 따라 그리지 않았다. 이름 붙은 점은 places.mjs(위키백과 API 좌표), 이름 없는 선은 도시 위도를 따른 어림이다.
//
// 장면별로 확인한 연 단위 영토(2026-12-13, 빌드 상자 [36.75, 18, 80.25, 48] 안, 차례 B가 잼):
//   636: rashidun-caliphate 632~637 판은 아라비아만(북위 28.9도 남쪽, 상자 안 125만 km²). sasanian-empire 636 전체 판(212만 km²)에 하부 이라크·카지마·우불라가 든다.
//        카디시야 싸움(11-16~19) 날까지 아랍군이 쥔 것은 싸움터 둘레 사막 가장자리뿐이고 크테시폰 포위는 637년 1월, 우불라 함락은 637년 4월이라 이라크는 판 그대로 사산.
//        상자 안 레반트 동쪽 끝(동경 36.75~37.6도의 트랜스요르단 사막)은 west 636-08-20과 같은 아랍 점령지(west.mjs ARAB636)를 칼리프국에 더한다 — 야르무크 뒤 아랍군은 늘기만 했다.
//        칼리프국 636 판과 사산 636 판은 겹치지 않음.
//   642: rashidun-caliphate 642~644 판에 후제스탄·지발(하마단·이스파한·라이)이 듦. 장면 날짜를 해로만 적었고(니하반드는 642년, 날 모름), 니하반드 문서가 '이 싸움 뒤
//        이스파한 등 둘레 도시를 잃었다'고 적어 판 그대로 쓴다. 라이(「Muslim conquest of Persia」는 651년 항복으로 적음)·쿰 둘레는 결과 노트 '후보'. 사산 642 판과 겹치지 않음.
//   651: sasanian-empire 판은 651년에 끝남(650~651이 마지막). rashidun-caliphate 651~661 판에 케르만·시스탄·호라산(메르브·헤라트·니샤푸르)이 듦 — 야즈데게르드 3세가
//        메르브 가까이에서 죽은 해와 맞아 그대로. 발흐(토하라 야브구국)·타바리스탄(다부이 왕조)은 다른 항목이라 칠하지 않는다.
//   712: umayyad-caliphate 712~713 판에 사마르칸트·케슈(712)와 신드·물탄 전체가 듦. 신드는 en 기준 데발 712년(711년 출발)·아로르 전투 712-06-20·브라흐마나바드
//        여섯 달 포위·아로르·물탄 713년 순서라, 712년이 저물 무렵에도 아로르 북쪽 인더스 골짜기와 물탄은 다히르 쪽이었다. 그래서 차치 왕조 710 판 가운데 아로르(아로르)
//        바로 남쪽 북위 27.45도 선 북쪽(13.8만 km²)을 신드로 되돌리고, 포위된 브라흐마나바드(반지름 6km 원)도 신드로 둔다.
//   642~712 모든 판: 안티오키아·에데사·아미다 둘레 빈 땅은 west와 같이 칼리프국에 더한다(lib.mjs northSyriaGap, 상자 안 5.2만 km²) — 두 전역이 같은 땅을 다르게 칠하지 않게.
import { D, I, T, Tfull, U, box, buildBox, disc, northSyriaGap } from './lib.mjs';
import { ARAB636 } from './west.mjs';
import { C } from './places.mjs';

/** 전역 bounds (YAML east 전역과 같게): 서쪽은 히라·쿠파(동경 44.4도) 바로 서쪽, 동쪽은 물탄(71.5도) 동쪽, 남쪽은 데발(24.75도) 아래, 북쪽은 샤시·호라즘(42.3도) 위 */
export const BOUNDS = [[44, 23], [73, 43]];
const BB = buildBox(BOUNDS);
const R = (id, year) => I(Tfull(id, year), BB);

// ══ 636-11-19 (카디시야 전투) ══
// en 「Battle of al-Qadisiyyah」: 11월 16일 사산군이 아티크 물길을 건너 시작, 사흘 이어져 로스탐이 죽고 무너짐(장면은 끝 날).
const s636 = () => {
  const arabLevant = I(I(Tfull('byzantine-empire', 636), ARAB636), BB);
  return {
    caliphate: [U(R('rashidun-caliphate', 636), arabLevant), '정통 칼리프국 땅(아라비아)과 아랍군이 쥔 트랜스요르단 사막 동쪽 끝'],
    sasanian: [R('sasanian-empire', 636), '사산 제국 땅(이라크·이란 고원·호라산, 카디시야 싸움 날)'],
  };
};

// ══ 642-00-00 (니하반드 전투) ══
const s642 = () => ({
  caliphate: [U(R('rashidun-caliphate', 642), northSyriaGap(642)), '정통 칼리프국 땅(이라크·자지라·후제스탄·지발과 아라비아)과 안티오키아·에데사 둘레'],
  sasanian: [R('sasanian-empire', 642), '사산 제국 땅(파르스·케르만·시스탄·호라산과 카스피해 남쪽)'],
});

// ══ 651-00-00 (야즈데게르드 3세의 죽음) ══
const s651 = () => ({
  caliphate: [U(R('rashidun-caliphate', 651), northSyriaGap(651)), '정통 칼리프국 땅(이란 고원·호라산·시스탄까지)'],
});

// ══ 712-00-00 (사마르칸트 항복과 신드 정복) ══
// 북위 27.45도: 아로르(27.65도) 바로 남쪽. 이 선 북쪽 차치 왕조 땅(아로르·우치·물탄)은 713년에야 넘어갔다(「Arab conquest of Sindh」).
const SINDH_NORTH = box(60, 27.45, 80, 40);
const s712 = () => {
  const sindh = U(I(T('chach-dynasty', 710), SINDH_NORTH), disc(C.brahmanabad, 6));
  return {
    caliphate: [U(D(R('umayyad-caliphate', 712), sindh), northSyriaGap(712)), '우마이야 칼리프국 땅(이라크·이란·호라산·트란스옥시아나와 신드 남부)'],
    sindh: [I(sindh, BB), '다히르 일가가 아직 쥔 알로르 북쪽 인더스 골짜기·물탄과 포위된 브라흐마나바드'],
  };
};

export function scenes() {
  return [
    { date: '636-11-19', parts: s636() },
    { date: '642-00-00', parts: s642() },
    { date: '651-00-00', parts: s651() },
    { date: '712-00-00', parts: s712() },
  ];
}
