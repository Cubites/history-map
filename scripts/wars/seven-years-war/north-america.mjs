// 7년 전쟁 north-america 전역(북아메리카·카리브, 1754~1762) 장면별 점령 도형
// scenes()가 [{ date, parts: { 진영: [도형, 설명] } }]를 돌려준다(gen.mjs가 geojson으로 씀).
// 진영 본토는 YAML의 entities(그 해 나라 영토)로 칠한다: 영국 = 열한 식민지 항목·노바스코샤·뉴펀들랜드·자메이카·바하마,
// 프랑스 = 누벨프랑스 캐나다·프랑스령 루이지애나·일루아얄(1758-07-26 루이스버그 항복까지)·생도맹그, 1762년부터 스페인의 쿠바 총사령부·스페인령 플로리다와 산토도밍고·유카탄·과테말라 총사령부·누에바에스파냐 부왕령(YAML entities — 검토 R1).
// 여기서는 연 단위 영토와 장면 날짜에 그 땅을 쥔 쪽이 다른 곳만 만든다:
//   ① 영국 식민지 항목 안에서 프랑스군이 요새로 쥔 땅(펜실베이니아 서부 오하이오강 상류, 뉴욕의 샹플랭호·조지호 길목),
//   ② 누벨프랑스 캐나다 안에서 영국군이 차지한 땅(1759 퀘벡·나이아가라 둘레, 1762 캐나다 전체),
//   ③ 1762 판 프랑스령 루이지애나에서 빠진 미시시피강 서쪽(퐁텐블로 밀약 1762-11-03 전이라 장면 날짜엔 아직 프랑스 땅 — 결정 SY-8),
//   ④ 1762 아바나 둘레(영국 점령)와 세인트존스 둘레(프랑스 점령).
// 저장소 연 단위 판: new-france-canada 1753~1763, french-louisiana 1712~1762·1762~1763, nova-scotia 1713~1758·1758~1776(1758 판부터
// 케이프브레턴섬·뉴브런즈윅 포함), ile-royale 1713~1758, 영국 식민지 항목은 1754~1762 동안 판이 바뀌지 않는다(장면마다 확인함).
// 경유점은 '그 날짜에 어느 요새를 누가 쥐었나'를 이은 어림이고, 근거 날짜는 위키백과 en 전투·포위전·요새 문서에서 확인했다(지도 그림을 따라 그리지 않음).
// 이름 붙은 점은 아래 표 C(위키백과 API 좌표), 이름 없는 점은 산줄기·강줄기·두 요새 사이 어림이다. 도형은 모두 땅 주인 항목의 영토와 겹쳐(교집합) 쓴다.
import { D, I, P, T, U, corridor, disc } from './lib.mjs';

/** 지명 좌표 [경도, 위도] — 위키백과 en API(prop=coordinates) 2026-12-10, 괄호는 문서 제목 */
export const C = {
  duquesne: [-80.0109, 40.4416], // Fort Duquesne
  necessity: [-79.5872, 39.8142], // Battle of Fort Necessity
  presqueIsle: [-80.085, 42.1294], // Erie, Pennsylvania (프레스크일 요새 자리)
  leBoeuf: [-79.9839, 41.9436], // Waterford, Pennsylvania (르뵈프 요새 자리)
  machault: [-79.8314, 41.3978], // Fort Machault
  kittanning: [-79.5214, 40.82], // Kittanning, Pennsylvania
  cumberlandMd: [-78.7653, 39.6511], // Fort Cumberland (Maryland) — 윌스크리크
  bedford: [-78.5038, 40.0199], // Fort Bedford
  ligonier: [-79.2378, 40.2408], // Fort Ligonier
  oswego: [-76.5142, 43.4617], // Fort Oswego
  frontenac: [-76.4786, 44.2333], // Fort Frontenac
  niagara: [-79.0631, 43.2628], // Fort Niagara
  stanwix: [-75.4553, 43.2106], // Fort Stanwix
  schenectady: [-73.9372, 42.8142], // Schenectady, New York
  albany: [-73.7572, 42.6525], // Albany, New York
  fortEdward: [-73.5847, 43.2683], // Fort Edward (village), New York
  williamHenry: [-73.7111, 43.4203], // Fort William Henry
  lakeGeorge: [-73.5467, 43.6222], // Lake George (New York)
  carillon: [-73.3875, 43.8417], // Fort Ticonderoga (카리용 요새)
  crownPoint: [-73.4311, 44.0292], // Fort Saint-Frédéric
  rousesPoint: [-73.3675, 44.9875], // Rouses Point, New York (샹플랭호 북쪽 끝)
  ileAuxNoix: [-73.2644, 45.1231], // Île aux Noix
  montreal: [-73.5542, 45.5089], // Montreal
  troisRivieres: [-72.5433, 46.3431], // Trois-Rivières
  quebec: [-71.2081, 46.8139], // Quebec City
  plainsOfAbraham: [-71.2208, 46.7997], // Plains of Abraham
  levis: [-71.2403, 46.7581], // Lévis
  capRouge: [-71.35, 46.75], // Cap-Rouge, Quebec City
  orleans: [-70.9472, 46.9358], // Île d'Orléans
  detroit: [-83.0478, 42.3281], // Fort Pontchartrain du Détroit
  louisbourg: [-59.985, 45.8925], // Fortress of Louisbourg
  halifax: [-63.5906, 44.6475], // Halifax, Nova Scotia
  stJohns: [-52.7119, 47.5614], // St. John's, Newfoundland and Labrador
  placentia: [-53.9611, 47.2458], // Placentia, Newfoundland and Labrador
  havana: [-82.3589, 23.1367], // Havana
  morro: [-82.3567, 23.1505], // Castillo de los Tres Reyes Del Morro
  guanabacoa: [-82.2636, 23.1078], // Guanabacoa
  matanzas: [-81.5753, 23.0511], // Matanzas
  santiagoCuba: [-75.8294, 20.0217], // Santiago de Cuba
  newOrleans: [-90.0783, 29.9761], // New Orleans
  stAugustine: [-81.3042, 29.8892], // St. Augustine, Florida
  fortDeFrance: [-61.0667, 14.6], // Fort-de-France
};

// ══ 1754-07-04 (네세서티 요새 항복 이튿날) ══
/** 오하이오강 상류의 프랑스 요새 줄: 1753년 프레스크일(이리호 기슭)·르뵈프, 1754년 마쇼(베낭고)와 오하이오 분기점의 뒤켄 요새(04-17 영국 쪽 요새를 빼앗음).
 *  프렌치크리크·앨러게니강을 따라 분기점까지, 오하이오강을 따라 펜실베이니아 서쪽 끝까지 폭 30km 띠에 더해, 7월 3일 프랑스군이 이긴
 *  모논가헬라강 상류(네세서티 요새가 있던 그레이트메도스)까지 폭 25km 띠. 워싱턴의 민병대는 이날 윌스크리크(컴벌랜드 요새, 메릴랜드) 쪽으로 물러남.
 *  펜실베이니아 항목과 겹쳐 쓴다(버지니아 항목의 오하이오강 남쪽 땅은 넣지 않음). 오차 ±30km */
const OHIO54 = I(
  T('province-of-pennsylvania', 1754),
  U(
    corridor([C.presqueIsle, C.leBoeuf, C.machault, C.kittanning, C.duquesne, [-80.52, 40.64]], 30),
    corridor([C.duquesne, [-79.89, 40.02], C.necessity], 25),
  ),
);
/** 샹플랭호의 생프레데리크 요새(크라운포인트, 1734년부터 프랑스): 호수 북쪽 끝(라우지스포인트)에서 크라운포인트까지 폭 18km 띠.
 *  땅은 뉴욕 식민지 항목 안에 있다. 카리용 요새(타이컨더로가)는 1755년에야 세워져 이 장면엔 넣지 않음. 오차 ±15km */
const CHAMP54 = I(T('province-of-new-york', 1754), corridor([C.rousesPoint, C.crownPoint], 18));

// ══ 1757-08-09 (윌리엄헨리 요새 항복) ══
/** 펜실베이니아 서부(앨러게니 산줄기 서쪽): 1755-07-09 모논가헬라 전투로 브래독 원정이 무너진 뒤 1758-11 포브스 원정까지 프랑스와 그 편 원주민이 쥠.
 *  영국 쪽 변경 요새(컴벌랜드 요새·쥬니아타강·서스케하나강 줄)는 산줄기 동쪽. 동쪽 선은 뉴욕 경계 남쪽 → 앨러게니 프런트(-78.45 안팎) → 메릴랜드 경계,
 *  레이스타운(베드퍼드)은 선 동쪽. 북쪽 세네카 땅은 어느 쪽도 쥐지 않았으나 펜실베이니아 항목 그대로 둘 수 없어 같은 선으로 자름. 오차 ±40km */
const OHIO57 = I(
  T('province-of-pennsylvania', 1757),
  P([[-80.7, 42.6], [-79.76, 42.6], [-79.76, 42.0], [-78.9, 42.05], [-78.6, 41.5], [-78.45, 40.9], [-78.55, 40.3], [-78.85, 39.6], [-80.7, 39.6]]),
);
/** 샹플랭호·조지호 길목: 생프레데리크 요새와 1755년 세운 카리용 요새(타이컨더로가)에 더해 이날 항복한 조지호 남쪽 끝의 윌리엄헨리 요새까지.
 *  호수 줄기를 따라 폭 18km, 조지호 가운데에서 윌리엄헨리 요새까지는 폭 8km(남쪽 17km의 에드워드 요새는 영국 — 밖). 프랑스군은 요새를 허물고
 *  8월 중순 카리용으로 돌아감. 1756-08-14 오스위고 요새도 프랑스군이 허물고 떠나 칠하지 않음(뉴욕 항목 그대로). 오차 ±15km */
const CHAMP57 = I(
  T('province-of-new-york', 1757),
  U(corridor([C.rousesPoint, C.crownPoint, C.carillon, C.lakeGeorge], 18), corridor([C.lakeGeorge, C.williamHenry], 8)),
);

// ══ 1759-09-18 (퀘벡 항복) ══
// 펜실베이니아 서부(뒤켄 요새 1758-11-24 프랑스군이 불태우고 떠남 → 피트 요새, 마쇼 요새 1759-08-06 불태움)·샹플랭호(카리용 1759-07-26,
// 생프레데리크 07-31 프랑스군이 허물고 떠남)·케이프브레턴섬(루이스버그 1758-07-26, 1758 판 노바스코샤에 들어감)은 영국 식민지 항목 그대로 영국.
// 프롱트나크 요새(1758-08-27 함락)는 영국군이 허물고 떠나 누벨프랑스 항목 그대로 둠.
/** 퀘벡 둘레: 6월 말부터 영국군이 자리 잡은 오를레앙섬·레비(남쪽 기슭)와 이날 항복한 퀘벡 도시. 서쪽 끝은 카프루주(프랑스군은 자크카르티에강으로 물러남),
 *  북쪽은 보포르 기슭 뒤 어림. 누벨프랑스 캐나다 항목과 겹쳐 쓴다. 오차 ±15km */
const QUEBEC59 = I(
  T('new-france-canada', 1759),
  P([[-71.4, 46.72], [-71.4, 46.83], [-71.25, 46.92], [-71.0, 46.97], [-70.78, 47.08], [-70.72, 46.98], [-70.95, 46.82], [-71.1, 46.7], [-71.3, 46.65]]),
);
/** 나이아가라 요새(7월 26일 항복) 둘레 반지름 25km. 북쪽 온타리오호 건너 루이예 요새(토론토)는 프랑스군이 불태우고 떠나 칠하지 않음 */
const NIAGARA59 = I(T('new-france-canada', 1759), disc(C.niagara, 25));

// ══ 1762-08-13 (아바나 항복) ══
/** 누벨프랑스 캐나다 전체: 1760-09-08 몬트리올 항복으로 캐나다와 오대호 요새(디트로이트 1760-11-29 등)가 영국군에 넘어감.
 *  항목(1753~1763 판)에 든 우아바슈강 쪽 빈센 둘레는 루이지애나 관할로 남았으나 작은 땅이라 같이 칠함(알려진 근사) */
const CANADA62 = T('new-france-canada', 1762);
/** 프랑스령 루이지애나의 미시시피강 서쪽과 뉴올리언스: 1762 판이 퐁텐블로 밀약(11-03) 뒤 모습이라 1761 판에서 1762 판을 뺀 땅을 프랑스로 덮는다 */
const WEST_LA62 = D(T('french-louisiana', 1761), T('french-louisiana', 1762));
/** 아바나 둘레(영국 점령): 6월 7일 상륙한 동쪽 코히마르·과나바코아에서 도시 서쪽까지, 남쪽은 도시 뒤 15km 안팎. 마탄사스(동쪽 80km)는 스페인. 오차 ±15km */
const HAVANA62 = I(T('cuba-captaincy-general', 1762), P([[-82.55, 23.2], [-82.5, 22.97], [-82.15, 22.97], [-82.1, 23.25]]));
/** 세인트존스 둘레(프랑스 점령): 6월 27일 드 테르네의 원정대가 빼앗아 9월 18일까지 쥠. 반지름 20km(플래센티아는 영국 — 밖) */
const STJOHNS62 = I(T('newfoundland', 1762), disc(C.stJohns, 20));

/** 장면 목록: parts는 { 진영: [도형, 설명] } */
export function scenes() {
  return [
    {
      date: '1754-07-04',
      parts: { france: [U(OHIO54, CHAMP54), '프랑스군이 요새로 쥔 오하이오강 상류와 샹플랭호(생프레데리크 요새)'] },
    },
    {
      date: '1757-08-09',
      parts: { france: [U(OHIO57, CHAMP57), '프랑스군이 쥔 펜실베이니아 서부와 샹플랭호·조지호 길목'] },
    },
    {
      date: '1759-09-18',
      parts: { britain: [U(QUEBEC59, NIAGARA59), '영국군이 차지한 퀘벡 둘레와 나이아가라 요새'] },
    },
    {
      date: '1762-08-13',
      parts: {
        britain: [U(CANADA62, HAVANA62), '영국군이 차지한 누벨프랑스 캐나다와 아바나 둘레'],
        france: [U(WEST_LA62, STJOHNS62), '프랑스령 루이지애나의 미시시피강 서쪽과 프랑스군이 차지한 세인트존스 둘레'],
      },
    },
  ];
}
