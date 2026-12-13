// 스페인의 아즈텍 정복 mexico 전역(멕시코 중부, 1519~1521) 장면별 점령 도형
// scenes()가 [{ date, parts: { 진영: [도형, 설명] } }]를 돌려준다(gen.mjs가 씀).
// 칠하는 법: 전역 replaces가 aztec·new-spain-viceroyalty라 두 나라의 평소 영토는 전쟁 보기에서 숨고, 이 파일이 만든 두 진영 덩어리만 칠해진다.
//   aztec 진영 = aztec 1520 판(1519·1520 판은 같은 조각) − 틀락스칼라 − 그날 스페인 쪽이 쥔 땅. spain 진영 = 그날 스페인과 원주민 동맹이 쥔 땅.
//   원주민 동맹 땅은 틀락스칼라(1519년 9월 중순 화친부터)만 행정구역 조각(지금의 틀락스칼라주 MX-TLA, 근사)으로 칠하고, 그 밖 동맹·점령 도시는
//   사료에 날짜가 있는 곳만 반지름 원(disc)으로 둔다. 휩쓸고 지나간 행군은 칠하지 않고 YAML 화살표·진군로로 보인다.
//   빌드 상자(bounds + 사방 1/4 여백)가 aztec 판 전체(서경 101.7~94.9도, 북위 16.3~21.3도)를 덮어 상자 변에서 진영 색이 잘리지 않는다(whole 없음).
// 근거: 위키백과 en 「Spanish conquest of the Aztec Empire」(Timeline 절)·「Fall of Tenochtitlan」·「La Noche Triste」·「Battle of Otumba」·「Cholula massacre」·
//   「Massacre in the Great Temple of Tenochtitlan」·「Battle of Cempoala」·「Tlaxcala (Nahua state)」·「Potonchán」, es 「Huaquechula」. 지도 그림을 따라 그리지 않았다.
//   이름 붙은 점은 places.mjs(위키백과 API·위키데이터 좌표), 이름 없는 점은 호숫가 어림이다.
//
// 장면별로 확인한 연 단위 영토(2026-12-13 잼, 전체 판 = 화면 판):
//   aztec 판은 1492~1521 한 조각(21.2만 km², 구멍 없음)이라 1519·1520 장면이 같은 모양이다. 이 판은 틀락스칼라(MX-TLA 3,887 km²)를 통째로 덮는다
//     — 틀락스칼라는 아즈텍에 둘러싸인 독립국이었으므로 모든 장면에서 aztec 진영에서 뺀다(A1은 어느 진영도 아님, A2부터 스페인 동맹).
//   1521 장면(A5·A6): aztec 판이 없고 new-spain-viceroyalty 1521~1528 판(30.7만 km²)이 aztec 판을 모두 덮고 9.7만 km²(판우코·오악사카 남부·
//     테우안테펙 쪽, 1521년 가을~1523년에 넘어간 땅)를 더 담는다 → 1521 장면은 aztec 1520 판으로 되돌리고 그날 스페인 쪽이 쥔 땅만 뺀다.
//     누에바에스파냐 판에만 있는 9.7만 km²는 replaces로 숨겨 칠하지 않는다(그날 어느 진영도 쥐지 않음).
//   스페인 쪽 땅(틀락스칼라 조각과 원)은 모두 aztec 판 안이라 aztec 진영에서 뺀다. 연 단위 판과 장면 날짜가 1만 km² 넘게 어긋나는 땅은 위 1521 되돌림뿐이다.
//   타라스코 왕국(tarascan)은 참전하지 않아 칠하지 않는다(평소 영토로 보임).
import { D, I, P, U, Tfull, buildBox, disc, frag, loadFrag } from './lib.mjs';
import { C } from './places.mjs';

await loadFrag();

/** 전역 bounds (YAML mexico 전역과 같게) */
export const BOUNDS = [[-100.6, 17.0], [-95.8, 20.5]];
const BB = buildBox(BOUNDS);
const AZTEC = () => I(Tfull('aztec', 1520), BB);
const TLAX = () => frag('MX-TLA');

// 동맹·점령 도시 원 (반지름 km는 어림 — 도시와 그 둘레 마을. 실제 다스린 땅의 경계는 사료로 정할 수 없다)
const VILLA_RICA = () => disc(C.quiahuiztlan, 12); // 1519년 6월 초 키아우이스틀란 곁 바닷가로 옮겨 세운 비야리카데라베라크루스(「Spanish conquest of the Aztec Empire」 Timeline)
const CEMPOALA = () => disc(C.cempoala, 15); // 1519년 6월 동맹(토토낙 연합의 중심, 같은 Timeline). 1520-05-27 나르바에스를 깬 뒤에도 스페인 쪽
const CHOLULA = () => disc(C.cholula, 10); // 1519-10-18 학살 뒤 틀락스칼라 쪽 귀족으로 지도층을 바꿈(「Cholula massacre」·Timeline). 1521년 포위 때 전사를 보냄(「Fall of Tenochtitlan」)
const TEPEACA = () => disc(C.tepeaca, 15); // 1520-08-01 응징 원정 뒤 스페인 쪽(Timeline), 천연두 때 '동맹 도시'(「Fall of Tenochtitlan」)
const HUAQUECHULA = () => disc(C.huaquechula, 10); // 1520년 9월 스페인 쪽에 복속(es 「Huaquechula」 'sometida en septiembre de 1520'), 테페아카와 같은 꼴의 원(검토 R1)
const TEXCOCO = () => disc(C.texcoco, 12); // 1520년 12월 말 들어가 익스틀릴소치틀 2세를 세움(「Fall of Tenochtitlan」)
const CHALCO = () => U(disc(C.chalco, 12), disc(C.tlalmanalco, 8)); // 1521년 1~2월 스페인 쪽으로 넘어옴(같은 문서, 3월 찰코 둘레 싸움 앞)
const HUEJOTZINGO = () => disc(C.huejotzingo, 10); // 1521-04-06 찰코 회합에 전사를 보냄(같은 문서)
const MORELOS = () => U(disc(C.cuernavaca, 12), disc(C.yautepec, 10)); // 1521년 4월 초 공격·약탈 뒤 넘어옴(Timeline, 「Fall of Tenochtitlan」 Shifting alliances)
// 멕시코 분지(호수와 호숫가 도시) — 1521-08-13 테노치티틀란·틀라텔롤코가 항복. 호숫가 이스타팔라파·추루부스코·콜우아칸·믹스킥은 6월에 이미 화친(「Fall of Tenochtitlan」).
//   선: 틀라코판(타쿠바) → 아스카포찰코 → 테나유카 → 호수 북쪽 끝(어림) → 텍스코코 → 찰코 → 믹스킥 → 소치밀코 → 코요아칸. 바깥쪽으로 0.03~0.05도 넉넉히(어림)
const VALLEY = () => P([
  [-99.22, 19.45], [-99.21, 19.49], [-99.19, 19.55], [-99.05, 19.66], [-98.93, 19.6], [-98.86, 19.53], [-98.86, 19.27], [-98.95, 19.2], [-99.1, 19.22], [-99.18, 19.33],
]);

/** 장면 하나: spain 진영 = 쥔 땅 합, aztec 진영 = aztec 판 − 틀락스칼라 − 스페인 쪽 */
function scene(spainParts, spainNote, aztecNote, { tlaxSpain = true } = {}) {
  const spain = I(U(...spainParts, ...(tlaxSpain ? [TLAX()] : [])), BB);
  const aztec = D(AZTEC(), TLAX(), spain);
  return { spain: [spain, spainNote], aztec: [aztec, aztecNote] };
}

// ══ A1 1519-08-16 (셈포알라를 떠나 내륙으로) ══
// 4월 22일(성금요일) 산후안데울루아 앞에 상륙, 6월 초 비야리카를 키아우이스틀란 곁으로 옮기고 셈포알라와 동맹, 8월 16일 내륙 행군 시작(Timeline).
//   틀락스칼라는 아직 동맹 전(8월 31일부터 싸움)이라 어느 진영도 아님.
const a1 = () => scene([VILLA_RICA(), CEMPOALA()], '비야리카데라베라크루스와 동맹 도시 셈포알라', '아즈텍 삼각 동맹과 조공 지역(틀락스칼라 제외)', { tlaxSpain: false });

// ══ A2 1519-11-08 (테노치티틀란 입성) ══
// 8월 31일~9월 틀락스칼라와 싸운 끝에 9월 중순 화친하고 9월 23일 틀락스칼라에 들어감, 10월 18일 촐룰라 학살, 11월 8일 테노치티틀란 입성(Timeline·「Cholula massacre」).
//   스페인군은 손님으로 도읍에 들어갔으므로 테노치티틀란은 아즈텍 땅으로 둔다.
const a2 = () => scene([VILLA_RICA(), CEMPOALA(), CHOLULA()], '해안의 비야리카·셈포알라와 동맹국 틀락스칼라, 촐룰라', '아즈텍 삼각 동맹과 조공 지역');

// ══ A3 1520-07-07 (오툼바 전투) ══
// 6월 30일 밤 테노치티틀란에서 빠져나와(슬픈 밤) 7월 7일 오툼바에서 추격군을 뚫고 11~12일 틀락스칼라로 물러남(「La Noche Triste」·「Battle of Otumba」).
//   해안의 비야리카·셈포알라는 5월 27일 나르바에스를 깬 뒤에도 스페인 쪽. 촐룰라는 1519년 10월 바꾼 지도층이 그대로라 스페인 쪽으로 둔다(바뀌었다는 사료 없음).
const a3 = () => scene([VILLA_RICA(), CEMPOALA(), CHOLULA()], '물러난 곳 틀락스칼라와 해안의 비야리카·셈포알라, 촐룰라', '아즈텍 삼각 동맹과 조공 지역(도읍을 되찾음)');

// ══ A4 1520-12-31 (텍스코코 입성) ══
// 8월 1일 테페아카 응징 원정, 10~12월 천연두(쿠이틀라우악 12월 4일 죽음), 12월 26일 틀락스칼라를 떠나 말일 무렵 텍스코코에 들어감(Timeline·「Fall of Tenochtitlan」).
//   9월에는 테페아카 남서쪽 우아케출라도 스페인 쪽에 복속했다(es 「Huaquechula」).
const a4 = () => scene([VILLA_RICA(), CEMPOALA(), CHOLULA(), TEPEACA(), HUAQUECHULA(), TEXCOCO()], '틀락스칼라·촐룰라·테페아카·우아케출라와 해안, 새로 편을 바꾼 텍스코코', '아즈텍 삼각 동맹과 조공 지역');

// ══ A5 1521-05-26 (테노치티틀란 포위 시작) ══
// 1~4월 찰코·틀랄마날코가 넘어오고 쿠아우나우악·야우테펙을 친 뒤, 5월 22일 세 부대가 틀라코판·코요아칸·이스타팔라파에 자리를 잡고 26일부터 포위(「Fall of Tenochtitlan」).
//   세 진지는 YAML holds(땅으로 칠하지 않음). 이 날 aztec 판은 1521년에 없어 aztec 1520 판으로 되돌린다(머리 표).
const a5 = () => scene(
  [VILLA_RICA(), CEMPOALA(), CHOLULA(), TEPEACA(), HUAQUECHULA(), TEXCOCO(), CHALCO(), HUEJOTZINGO(), MORELOS()],
  '틀락스칼라와 동맹 도시(촐룰라·우에호친고·테페아카·우아케출라·텍스코코·찰코), 쿠아우나우악·야우테펙, 해안',
  '아즈텍 삼각 동맹과 남은 조공 지역',
);

// ══ A6 1521-08-13 (테노치티틀란 함락) ══
// 이날 테노치티틀란(틀라텔롤코)이 항복하고 쿠아우테목이 붙잡힘(「Fall of Tenochtitlan」). 멕시코 분지는 스페인 쪽. 분지 밖 조공 지역은 아직 스페인에 복속하지 않아
//   aztec 진영으로 남긴다(오악사카 등은 1521년 가을부터 차례로 넘어감 — 다른 사건).
const a6 = () => scene(
  [VILLA_RICA(), CEMPOALA(), CHOLULA(), TEPEACA(), HUAQUECHULA(), TEXCOCO(), CHALCO(), HUEJOTZINGO(), MORELOS(), VALLEY()],
  '멕시코 분지(함락한 테노치티틀란)와 동맹 땅',
  '아직 복속하지 않은 옛 조공 지역',
);

export function scenes() {
  return [
    { date: '1519-08-16', parts: a1() },
    { date: '1519-11-08', parts: a2() },
    { date: '1520-07-07', parts: a3() },
    { date: '1520-12-31', parts: a4() },
    { date: '1521-05-26', parts: a5() },
    { date: '1521-08-13', parts: a6() },
  ];
}
