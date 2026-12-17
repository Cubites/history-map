// 전쟁 보기 생성기 진입점 (DESIGN.md 4.5, docs/guides/war.md 2절): 세계 대전 점령 지역 geojson과 전쟁 YAML 일부를 차례로 다시 만든다.
// 사용: npm run gen:wars [-- [저장소 경로] [--out 폴더] [--only 이름,...]]
//   저장소 경로   없으면 이 스크립트가 든 저장소. 입력(data/geo·data/base·node_modules)은 여기서 읽는다.
//   --out 폴더    data/wars를 저장소 대신 <폴더>/data/wars에 쓰고 거기서 읽는다(저장소 data/wars는 건드리지 않음. test:geo의 gen 검사가 씀).
//                 처음에는 저장소 data/wars 맨 위 파일(YAML)만 복사해 시작하고 geojson 폴더는 새로 만든다.
//   --only 이름   그 생성기만 돈다(쉼표로 여럿). 이름: world-war-1, europe, asia-pacific, overview, sino-japanese-war, russo-japanese-war, chinese-civil-war, spanish-civil-war, balkan-wars, american-civil-war, napoleonic-wars, mongol-conquests, ming-qing-transition, seven-years-war, franco-prussian-war, thirty-years-war, arab-conquests, alexander-campaigns, aztec-conquest, inca-conquest, second-punic-war, taiping-rebellion, donghak-peasant-war, russian-civil-war, american-revolutionary-war, spanish-american-independence (world-war-2 = europe·asia-pacific·overview 셋). 다른 이름·옵션은 오류
// 순서와 하는 일 (앞 결과를 뒤가 읽으므로 순서를 바꾸지 않는다):
//   1 world-war-1    data/wars/world-war-1/*.geojson
//   2 europe         data/wars/world-war-2/europe/*.geojson + eu-02-world-war-2.yaml의 머리와 europe 전역(뒤에 붙은 다른 전역은 그대로 둠)
//   3 asia-pacific   data/wars/world-war-2/asia-pacific/*.geojson (YAML은 손으로 쓴 asia-pacific 전역을 그대로 둠)
//   4 overview       data/wars/world-war-2/overview/*.geojson + eu-02-world-war-2.yaml 끝의 overview 전역 (2·3의 YAML·geojson을 읽음)
//   5 sino-japanese-war  data/wars/sino-japanese-war/*.geojson (청일 전쟁, 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일)
//   6 russo-japanese-war data/wars/russo-japanese-war/<전역>/*.geojson (러일 전쟁, 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일)
//   7 chinese-civil-war  data/wars/chinese-civil-war/*.geojson (국공 내전, 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일)
//   8 spanish-civil-war  data/wars/spanish-civil-war/*.geojson (스페인 내전, 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일)
//   9 balkan-wars        data/wars/first-balkan-war/first/*.geojson·second-balkan-war/second/*.geojson (제1차·제2차 발칸 전쟁, 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일)
//   10 american-civil-war data/wars/american-civil-war/*.geojson (남북 전쟁, 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일)
//   11 napoleonic-wars    data/wars/french-revolutionary-wars/revolution/*.geojson·napoleonic-wars/empire/*.geojson (프랑스 혁명 전쟁·나폴레옹 전쟁, 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일)
//   12 mongol-conquests   data/wars/mongol-conquests/main/*.geojson (몽골의 정복 전쟁, 전역 하나 — 2026-12-17 jin-xixia·west·song을 합침. 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일)
//   13 ming-qing-transition data/wars/ming-hugeum-war/liaodong/*.geojson·qing-conquest-of-china/conquest/*.geojson (명·후금 전쟁·청의 중국 정복, 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일)
//   14 seven-years-war    data/wars/seven-years-war/<전역>/*.geojson (7년 전쟁, 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일)
//   15 franco-prussian-war data/wars/franco-prussian-war/<전역>/*.geojson (프로이센-프랑스 전쟁, 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일)
//   16 thirty-years-war  data/wars/thirty-years-war/<전역>/*.geojson (30년 전쟁, 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일)
//   17 arab-conquests    data/wars/arab-conquests/main/*.geojson (아랍의 정복 전쟁, 전역 하나 — 2026-12-16 west·east를 합침. 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일)
//   18 alexander-campaigns data/wars/alexander-campaigns/<전역>/*.geojson (알렉산드로스 원정, 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일. 날짜가 기원전이라 파일 이름이 '-'로 시작)
//   19 aztec-conquest    data/wars/aztec-conquest/<전역>/*.geojson (스페인의 아즈텍 정복, 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일)
//   20 inca-conquest     data/wars/inca-conquest/<전역>/*.geojson (스페인의 잉카 정복, 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일. 도우미는 aztec-conquest/lib.mjs)
//   21 second-punic-war  data/wars/second-punic-war/<전역>/*.geojson (제2차 포에니 전쟁, 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일. 날짜가 기원전이라 파일 이름이 '-'로 시작)
//   22 taiping-rebellion data/wars/taiping-rebellion/<전역>/*.geojson (태평천국 운동, 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일. 도우미는 ming-qing-transition/lib.mjs)
//   23 donghak-peasant-war data/wars/donghak-peasant-war/*.geojson (동학 농민 전쟁, 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일. 전역 하나라 청일 전쟁처럼 전역 폴더 없이 씀. 도우미는 ming-qing-transition/lib.mjs)
//   24 russian-civil-war data/wars/russian-civil-war/*.geojson (러시아 내전, 1차 대전 결과 world-war-1/1918-07-15·1918-11-11-central.geojson을 읽음 — 저장소 data/wars에서. YAML은 손으로 쓴 파일. 전역 하나라 전역 폴더 없이 씀. 도우미는 ming-qing-transition/lib.mjs)
//   25 american-revolutionary-war data/wars/american-revolutionary-war/*.geojson (미국 독립 전쟁, 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일. 전역 하나라 전역 폴더 없이 씀. 도우미는 ming-qing-transition/lib.mjs)
//   26 spanish-american-independence data/wars/spanish-american-independence/<전역>/*.geojson (스페인령 남아메리카 독립 전쟁, 앞 결과를 읽지 않음. YAML은 손으로 쓴 파일. 전역 south·north. 도우미는 ming-qing-transition/lib.mjs)
// 생성기 이름(balkan-wars·napoleonic-wars·ming-qing-transition)은 2026-12-11 전쟁 보기를 둘씩 나눈 뒤에도 그대로 두었다(한 생성기가 전쟁 보기 둘을 만든다).
// 국경(data/geo)을 고친 뒤에는 npm run gen:geo → npm run gen:wars 순서로 돌린다. 생성기는 한 번 돌리면 같은 입력에서 바이트까지 같은 결과를 낸다.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { parseArgs } from './args.mjs';

const STEPS = [
  { id: 'world-war-1', file: 'world-war-1/gen.mjs' },
  { id: 'europe', file: 'world-war-2/europe/gen.mjs' },
  { id: 'asia-pacific', file: 'world-war-2/asia-pacific/gen.mjs' },
  { id: 'overview', file: 'world-war-2/overview/gen.mjs' },
  { id: 'sino-japanese-war', file: 'sino-japanese-war/gen.mjs' },
  { id: 'russo-japanese-war', file: 'russo-japanese-war/gen.mjs' },
  { id: 'chinese-civil-war', file: 'chinese-civil-war/gen.mjs' },
  { id: 'spanish-civil-war', file: 'spanish-civil-war/gen.mjs' },
  { id: 'balkan-wars', file: 'balkan-wars/gen.mjs' },
  { id: 'american-civil-war', file: 'american-civil-war/gen.mjs' },
  { id: 'napoleonic-wars', file: 'napoleonic-wars/gen.mjs' },
  { id: 'mongol-conquests', file: 'mongol-conquests/gen.mjs' },
  { id: 'ming-qing-transition', file: 'ming-qing-transition/gen.mjs' },
  { id: 'seven-years-war', file: 'seven-years-war/gen.mjs' },
  { id: 'franco-prussian-war', file: 'franco-prussian-war/gen.mjs' },
  { id: 'thirty-years-war', file: 'thirty-years-war/gen.mjs' },
  { id: 'arab-conquests', file: 'arab-conquests/gen.mjs' },
  { id: 'alexander-campaigns', file: 'alexander-campaigns/gen.mjs' },
  { id: 'aztec-conquest', file: 'aztec-conquest/gen.mjs' },
  { id: 'inca-conquest', file: 'inca-conquest/gen.mjs' },
  { id: 'second-punic-war', file: 'second-punic-war/gen.mjs' },
  { id: 'taiping-rebellion', file: 'taiping-rebellion/gen.mjs' },
  { id: 'donghak-peasant-war', file: 'donghak-peasant-war/gen.mjs' },
  { id: 'russian-civil-war', file: 'russian-civil-war/gen.mjs' },
  { id: 'american-revolutionary-war', file: 'american-revolutionary-war/gen.mjs' },
  { id: 'spanish-american-independence', file: 'spanish-american-independence/gen.mjs' },
];
const args = parseArgs(process.argv.slice(2));
const want = (args.only ?? STEPS.map((s) => s.id)).flatMap((n) => (n === 'world-war-2' ? ['europe', 'asia-pacific', 'overview'] : [n]));
const unknown = want.filter((n) => !STEPS.some((s) => s.id === n));
if (unknown.length) throw new Error(`모르는 생성기: ${unknown.join(', ')} (${STEPS.map((s) => s.id).join(', ')})`);

const passArgs = [...(args.repo ? [args.repo] : []), ...(args.out ? ['--out', args.out] : [])];
const t0 = Date.now();
const times = [];
for (const step of STEPS.filter((s) => want.includes(s.id))) {
  const t = Date.now();
  console.log(`── ${step.id} ──`);
  const r = spawnSync(process.execPath, ['--disable-warning=ExperimentalWarning', path.join(import.meta.dirname, step.file), ...passArgs], { stdio: 'inherit' });
  if (r.status !== 0) {
    console.error(`생성 실패: ${step.id} (코드 ${r.status ?? String(r.error)})`);
    process.exit(r.status || 1);
  }
  times.push(`${step.id} ${((Date.now() - t) / 1000).toFixed(0)}초`);
}
console.log(`전쟁 생성 끝: ${times.join(', ')}, 합계 ${((Date.now() - t0) / 1000).toFixed(0)}초`);
