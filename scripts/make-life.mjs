// 국가유산 모드 "생활상" 탭의 생활상 블럭 만들기 (노션 「전세계 사료 추가」 2.1.1 "시대 생활상 글의 자리", 2.1.2 "시대 생활상 글").
// data/life/<권역>.yaml(블럭 목록)을 검사하고 앱이 읽을 public/heritage/life.json으로 바꾼다.
// 앱은 국가유산 모드를 켤 때(또는 사건 지도에서 선사 시대 항목을 고를 때) 이 파일을 한 번 읽고, 없으면 조용히 건너뛴다(src/heritage/life.ts).
// 쓰는 법(저장소 폴더에서):
//   node scripts/make-life.mjs              검사하고 life.json을 쓴다
//   node scripts/make-life.mjs --check      검사만(쓰지 않음)
//   node scripts/make-life.mjs --dir <폴더>  다른 폴더의 <권역>.yaml을 검사만(조사 결과 시험 — 저장소 자료와 id·제목 겹침도 봄)
// 검사가 하나라도 실패하면 종료 코드 1. 경고는 종료 코드에 넣지 않는다
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const dirArg = args.includes('--dir') ? args[args.indexOf('--dir') + 1] : null;
const checkOnly = args.includes('--check') || !!dirArg;

/** 권역 키 = 화면 권역 고르기 키(src/schema/regions.ts REGION_FILTERS)와 같은 차례 */
const REGIONS = ['east-asia', 'europe', 'middle-east', 'south-asia', 'central-asia', 'southeast-asia', 'sub-saharan-africa', 'oceania', 'latin-america', 'north-america'];
const UNITS = ['region', 'country', 'area'];
const TOPICS = ['의식주', '생업·경제', '신분·가족', '신앙·풍습'];
const FIELDS = ['id', 'unit', 'entity', 'area', 'modern', 'era', 'from', 'to', 'topic', 'title', 'text', 'heritage', 'sources'];

// ── 대조 자료 ────────────────────────────────────────────
const readJson = (p) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null);
const entities = readJson(join(root, 'public', 'data', 'entities.json'));
const events = readJson(join(root, 'public', 'data', 'events.json'));
const unesco = readJson(join(root, 'public', 'heritage', 'unesco.json')) ?? [];
if (!entities || !events) {
  console.error('public/data/entities.json·events.json이 없습니다. 먼저 npm run build:data를 돌리세요.');
  process.exit(1);
}
const entityById = new Map(entities.map((e) => [e.id, e]));
const heritageIds = new Set([...unesco.map((s) => `wh-${s.id}`), ...events.filter((e) => e.tags?.includes('relic')).map((e) => e.id)]);
/** 오늘날 나라 이름: 세계유산 자료의 나라 이름 + 지도 끝 해까지 이어지는 나라 항목 이름 */
const modernNames = new Set([...unesco.flatMap((s) => s.countries), ...entities.filter((e) => e.to === null && e.level === 'polity').map((e) => e.names.ko)]);

// ── 읽기 ─────────────────────────────────────────────────
function readDir(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.yaml'))
    .map((f) => {
      const region = basename(f, '.yaml');
      const list = YAML.parse(readFileSync(join(dir, f), 'utf8')) ?? [];
      return { file: f, region, list: Array.isArray(list) ? list : null };
    });
}

const repoDir = join(root, 'data', 'life');
const target = readDir(dirArg ?? repoDir);
/**
 * --dir이면 저장소 자료도 읽어 id·제목 겹침을 함께 본다(검사 대상은 --dir 쪽만).
 * 같은 id가 양쪽에 있으면 이미 저장소에 넣은 같은 블럭으로 보고 --dir 쪽이 대신한다(시험 폴더를 넣은 뒤 다시 검사할 때)
 */
const targetIds = new Set(target.flatMap((f) => (f.list ?? []).map((b) => b.id)));
const others = dirArg ? readDir(repoDir).flatMap((f) => (f.list ?? []).filter((b) => !targetIds.has(b.id)).map((b) => ({ ...b, region: f.region }))) : [];

const errors = [];
const warnings = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

/** 문장 나누기: 마침표·물음표·느낌표 뒤 빈칸(화면의 splitSentences와 같은 뜻의 단순판) */
const sentences = (text) =>
  text
    .trim()
    .split(/(?<=[.?!])\s+/)
    .filter((s) => s.trim());
const isWiki = (s) => /위키백과|wikipedia/i.test(s);
const overlap = (a, b) => a.from <= b.to && b.from <= a.to;

const blocks = [];
for (const { file, region, list } of target) {
  if (!REGIONS.includes(region)) {
    fail(file, `파일 이름이 권역 키가 아닙니다(${REGIONS.join(', ')})`);
    continue;
  }
  if (!list) {
    fail(file, '블럭 목록(YAML 배열)이 아닙니다');
    continue;
  }
  for (const b of list) blocks.push({ ...b, region, file });
}

const seen = new Map(others.map((b) => [b.id, b]));
for (const b of blocks) {
  const where = `${b.file} ${b.id ?? '(id 없음)'}`;
  for (const key of Object.keys(b)) if (!FIELDS.includes(key) && key !== 'region' && key !== 'file') fail(where, `모르는 칸 ${key}`);
  for (const key of ['id', 'unit', 'era', 'from', 'to', 'topic', 'title', 'text', 'sources']) if (b[key] === undefined || b[key] === null || b[key] === '') fail(where, `${key} 칸이 없습니다`);
  if (b.id && seen.has(b.id)) fail(where, 'id가 겹칩니다');
  if (b.id) seen.set(b.id, b);
  if (b.unit && !UNITS.includes(b.unit)) fail(where, `unit은 ${UNITS.join(' | ')}`);
  if (b.topic && !TOPICS.includes(b.topic)) fail(where, `topic은 ${TOPICS.join(' | ')}`);
  if (b.unit === 'country') {
    const e = entityById.get(b.entity);
    if (!e) fail(where, `entity ${b.entity}가 지도 나라 항목(entities.json)에 없습니다`);
    else if (Number.isInteger(b.from) && Number.isInteger(b.to) && (b.to < e.from || (e.to !== null && b.from > e.to)))
      fail(where, `블럭 해(${b.from}~${b.to})가 ${b.entity}의 해(${e.from}~${e.to ?? '지금'})와 겹치지 않습니다`);
  } else if (b.entity !== undefined) fail(where, 'entity는 unit이 country일 때만');
  if (b.unit === 'area' && !b.area) fail(where, 'unit이 area면 area(그 시대 지명(현대 지명))가 있어야 합니다');
  if (b.unit !== 'area' && b.area !== undefined) fail(where, 'area는 unit이 area일 때만');
  if (b.unit === 'country' || b.unit === 'area') {
    if (!Array.isArray(b.modern) || b.modern.length === 0) fail(where, 'country·area 블럭은 modern(다루는 오늘날 나라)이 있어야 합니다');
    else for (const n of b.modern) if (!modernNames.has(n)) fail(where, `modern의 '${n}'이 세계유산 자료·오늘날 나라 이름에 없습니다`);
  } else if (b.modern !== undefined && b.modern.length) fail(where, 'modern은 country·area 블럭에만');
  if (!Number.isInteger(b.from) || !Number.isInteger(b.to)) fail(where, 'from·to는 천문 연도 정수(기원전 1년 = 0)');
  else if (b.from > b.to) fail(where, 'from이 to보다 큽니다');
  if (typeof b.text === 'string') {
    const n = sentences(b.text).length;
    if (n > 4 || n === 0) fail(where, `본문 ${n}문장(2~4문장)`);
    else if (n === 1) warn(where, '본문 1문장(2~4문장 — 선사 원문을 그대로 나눈 블럭만 허용)');
  }
  if (b.sources !== undefined) {
    if (!Array.isArray(b.sources) || b.sources.length === 0) fail(where, 'sources가 비었습니다');
    else if (b.sources.every(isWiki)) fail(where, 'sources가 위키백과뿐입니다(개설서·공공기관 자료로 확인)');
  }
  if (b.heritage !== undefined && !Array.isArray(b.heritage)) fail(where, 'heritage는 배열');
  for (const id of b.heritage ?? []) if (!heritageIds.has(id)) fail(where, `heritage ${id}가 세계유산 자료(wh-<번호>)·사건 유물 id에 없습니다`);
}

// 같은 권역·겹치는 기간에 제목이 같은 블럭(겹치는 사실 1차 검사)
const pool = [...blocks, ...others];
for (let i = 0; i < blocks.length; i++)
  for (let j = 0; j < pool.length; j++) {
    const [a, b] = [blocks[i], pool[j]];
    if (j <= i && j < blocks.length) continue;
    if (a.id !== b.id && a.region === b.region && a.title === b.title && Number.isInteger(a.from) && Number.isInteger(b.from) && overlap(a, b))
      fail(`${a.file} ${a.id}`, `같은 권역·겹치는 기간에 제목이 같은 블럭 ${b.id}`);
  }

// ── 결과 ─────────────────────────────────────────────────
const byUnit = Object.fromEntries(UNITS.map((u) => [u, blocks.filter((b) => b.unit === u).length]));
console.log(`블럭 ${blocks.length}개 (권역 ${byUnit.region} · 국가 ${byUnit.country} · 지역 ${byUnit.area}) — 실패 ${errors.length} · 경고 ${warnings.length}`);
for (const line of errors) console.log(`  실패 ${line}`);
for (const line of warnings) console.log(`  경고 ${line}`);
if (errors.length) process.exit(1);
if (checkOnly) process.exit(0);

const out = blocks
  .sort((a, b) => REGIONS.indexOf(a.region) - REGIONS.indexOf(b.region) || UNITS.indexOf(a.unit) - UNITS.indexOf(b.unit) || a.from - b.from || a.id.localeCompare(b.id))
  .map(({ file, ...b }) => ({ ...b, heritage: b.heritage ?? [], ...(b.modern ? {} : { modern: [] }) }));
const file = join(root, 'public', 'heritage', 'life.json');
writeFileSync(file, JSON.stringify(out));
console.log(`→ ${file}`);
