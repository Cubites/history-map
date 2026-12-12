// 지형 테스트 러너 (npm run test:geo): 검사 모음(scripts/test-geo/checks/*.ts)을 한 번에 돌리고 결과를 몇 줄로 요약한다.
// 사용: npm run test:geo -- [--region <europe|east-asia|항목 파일 이름>] [--years 1500-1600] [--only places,lines] [--skip islands]
//                         [--ci] [--update-baseline <검사 id>] [--report <경로>] [--changed [<기준 커밋>]] [--focus <항목 id,…|@파일>]
// - 검사 파일: checks/places.ts(지점)·shapes.ts(도형 품질)·events.ts(사건 연결)·lines.ts(선 기준선)·colors.ts(이웃 색)·years.ts(글 속 해)·spelling.ts(표기 사전)·war-edges.ts(전쟁 보기 상자 변 잘림)·flow-routes.ts(흐름 보기 지명·날짜·바다). 파일이 아직 없으면 '아직 없음'으로 건너뛴다.
//   각 파일은 `export const checks: Check[]`를 내보낸다(꼴은 types.ts). --only·--skip은 검사 id 또는 파일 이름을 받는다.
// - 판정 순서: 검사가 낸 항목마다 열쇠(key)로 ① 허용 목록(data/tests/allow/<검사 id 또는 파일 이름>.yaml, 사람이 이유와 함께 적음: key·reason·decided,
//   key 끝에 `*` 하나는 앞부분 일치) ② 기준선(data/tests/baseline/<검사 id>.txt, 한 줄에 열쇠 하나, `#`은 주석. --update-baseline이 지금 열쇠를 정렬해 씀) ③ 나머지는 새 실패. 기준선 파일 맨 위 `#` 줄(무엇인지·만든 날)은 다시 쓸 때도 그대로 둔다.
//   아무 항목에도 맞지 않은 허용 줄은 '낡음' 경고(--region·--years 없이 돌렸을 때만). 묶음 파일(예: shapes.yaml)의 줄은 그 묶음의 검사를 모두 돌렸을 때 어느 검사에도 맞지 않은 것만.
// - 출력: 표준 출력에 머리 1줄 + 검사마다 1줄 + 새 실패 위 5줄 + 보고서 경로. 자세한 것은 .cache/test-geo/report.md(사람용)·report.json(기계용).
//   --ci면 report.md를 $GITHUB_STEP_SUMMARY에도 덧붙이고, 느린 검사(gen)도 돌린다. 검사가 사정이 안 맞아 건너뛴 항목(결과가 낡은 전쟁 지점 등)은 머리 줄에 `건너뜀 N`으로 보이고, --ci에서는 검사가 실패로 낸다.
//   검사가 `selfBaseline: true`면(gaps) 기준선 대조를 검사가 하고(줄은 `열쇠<TAB>값`), --update-baseline은 그 검사 파일이 내보낸 baselineText(id)로 기준선 글을 만든다. 기준선 줄은 TAB 앞이 열쇠.
// - 종료 코드: 새 실패가 있으면 1, 인자 오류나 검사 중 예외면 2, 아니면 0.
// - 여러 에이전트가 동시에 돌리면 환경 변수 HISTORY_MAP_WORKERS=4를 권한다(자르기·겹침 worker 수).
// - --changed [<기준 커밋>] (기본 HEAD): 바뀐 것만. 기준과 지금 작업 트리(스테이지·추적 안 된 새 파일 포함)의 git 차이에서 범위를 고른다(고르는 법은 changed.ts 머리 주석).
//   해 범위를 좁히는 것은 느린 gaps·overlap뿐이고 나머지 검사는 전체 범위로 돈다. 고른 범위와 이유는 `바뀐 것만:` 한 줄로 맨 먼저 보인다.
//   판단이 서지 않거나 검사 코드·설정·바탕 자료가 바뀌면 전체 모드(이유 한 줄). 영토·빈 땅 구역·그 기준선이 그대로면 gaps·overlap을 건너뛴다.
//   전체 모드는 한 명령이 5분을 넘을 수 있어 해 구간 둘(--ci면 --only gen까지 셋)로 나눠 부를 명령 줄을 하나 더 보이고, 그대로 끝까지 돈다.
//   규칙: --update-baseline과 함께 못 씀. --years를 손으로 주면 손으로 준 것이 이긴다(--changed는 범위를 고르지 않고 모든 검사가 그 범위). --region을 주면 모든 검사에 그대로 쓴다.
//   범위를 좁힌 gaps·overlap은 낡은 허용 줄을 세지 않는다(--years와 같음). 기준 커밋에 이미 있던 실패는 범위 밖이면 보이지 않는다.
//   구현 중 반복 검사용이다. **단계 끝 메인 검사는 지금처럼 전체로 둔다**(--changed 없이).
// - --focus <항목 id,…> 또는 --focus @<파일>(id를 쉼표·빈칸·줄바꿈으로 나눔) (2026-11-18 개선 ③): 칸 끝 검사용. 검사 범위는 그대로 두고 새 실패만 가른다.
//   새 실패의 열쇠·글에 나오는 항목 id(data/entities에 있는 것, 영문 낱말 단위)가 하나라도 있는데 그 가운데 고른 id가 하나도 없으면 '다른 항목 몫'으로 옮겨
//   따로 세고 보이기만 한다(종료 코드·새 실패 수에 안 셈). 항목 id가 하나도 안 나오는 새 실패(구역·표기 등 — 누구 몫인지 모름)는 그대로 새 실패로 센다.
//   칸 사본에 섞인 다른 칸 몫(자리 글·임시 손그림 — M2 칸마다 76~87건)을 손으로 가르던 일을 대신한다. 모르는 id를 주면 오류(2). --update-baseline과 함께 못 씀.
//   인계 폴더 tools/geo-receipt.mjs는 --focus로 돈 영수증을 --region처럼 어느 요구도 덮지 않는 것으로 친다(칸 끝 기록용).
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, appendFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse as parseYaml } from 'yaml';
import { getHeapStatistics } from 'node:v8';
import { ROOT, createContext } from './context.ts';
import { ChangedUsageError, RANGE_CHECKS, describePlan, planChanged, type ChangedPlan } from './changed.ts';
import type { Check, Item, Options } from './types.ts';

/** 검사 파일 이름(그룹). 파일이 없으면 '아직 없음' */
const KNOWN_GROUPS = ['places', 'shapes', 'events', 'lines', 'colors', 'years', 'spelling', 'war-edges', 'flow-routes'];
/** 느려서 --ci나 --only로 직접 고를 때만 도는 검사 id */
const CI_ONLY = new Set(['gen']);
/** TEST_GEO_MEM=1이면 검사마다 끝난 뒤 힙·RSS를 표준 오류에 한 줄(메모리 부족 원인 찾기용, 2026-11-18 개선 ⑤) */
const memLine = (id: string) => {
  (globalThis as { gc?: () => void }).gc?.(); // --expose-gc면 치운 뒤(살아 있는 양)
  const m = process.memoryUsage();
  const mb = (n: number) => Math.round(n / 1048576);
  process.stderr.write(`[힙] ${id} 끝: 힙 ${mb(m.heapUsed)}MB / ${mb(m.heapTotal)}MB · RSS ${mb(m.rss)}MB · 한도 ${mb(getHeapStatistics().heap_size_limit)}MB\n`);
};

const USAGE = `사용: npm run test:geo -- [--region <europe|east-asia|항목 파일 이름>] [--years 1500-1600] [--only places,lines] [--skip islands] [--ci] [--update-baseline <검사 id>] [--report <경로>] [--changed [<기준 커밋>]] [--focus <항목 id,…|@파일>]`;

class UsageError extends Error {}

interface Args extends Options {
  updateBaseline: string | null;
  report: string | null;
  /** --changed의 기준 커밋(값 없이 주면 HEAD). 없으면 null */
  changed: string | null;
  /** --focus: 이 항목들이 걸린 새 실패만 센다. 없으면 null */
  focus: string[] | null;
}

function parseArgs(argv: string[]): Args {
  const a: Args = { region: null, years: null, only: null, skip: [], ci: false, updateBaseline: null, report: null, changed: null, focus: null };
  const value = (i: number, flag: string) => {
    const v = argv[i + 1];
    if (v === undefined || v.startsWith('--')) throw new UsageError(`${flag}에 값이 필요함`);
    return v;
  };
  for (let i = 0; i < argv.length; i++) {
    const f = argv[i];
    if (f === '--ci') a.ci = true;
    else if (f === '--region') a.region = value(i++, f);
    else if (f === '--years') {
      const m = value(i++, f).match(/^(-?\d+)-(-?\d+)$/);
      if (!m || Number(m[1]) > Number(m[2])) throw new UsageError('--years는 시작-끝 꼴(예: 1500-1600, 기원전은 -500-100), 시작 ≤ 끝');
      a.years = [Number(m[1]), Number(m[2])];
    } else if (f === '--only') a.only = [...(a.only ?? []), ...value(i++, f).split(',').filter(Boolean)];
    else if (f === '--skip') a.skip.push(...value(i++, f).split(',').filter(Boolean));
    else if (f === '--update-baseline') a.updateBaseline = value(i++, f);
    else if (f === '--report') a.report = value(i++, f);
    else if (f === '--changed') {
      const v = argv[i + 1];
      a.changed = v !== undefined && !v.startsWith('--') ? (i++, v) : 'HEAD';
    } else if (f === '--focus') {
      const v = value(i++, f);
      let text = v;
      if (v.startsWith('@')) {
        try {
          text = readFileSync(path.resolve(v.slice(1)), 'utf8');
        } catch (e) {
          throw new UsageError(`--focus 파일을 읽지 못함: ${v.slice(1)} (${(e as Error).message.split('\n')[0]})`);
        }
      }
      a.focus = [...(a.focus ?? []), ...text.split(/[\s,]+/).filter(Boolean)];
      if (!a.focus.length) throw new UsageError('--focus에 항목 id가 없음');
    } else throw new UsageError(`모르는 인자 '${f}'`);
  }
  if (a.updateBaseline && (a.region || a.years)) throw new UsageError('--update-baseline은 --region·--years와 함께 쓸 수 없음(기준선에서 범위 밖 열쇠가 사라짐)');
  if (a.updateBaseline && a.changed) throw new UsageError('--update-baseline은 --changed와 함께 쓸 수 없음(기준선에서 범위 밖 열쇠가 사라짐)');
  if (a.updateBaseline && a.focus) throw new UsageError('--update-baseline은 --focus와 함께 쓸 수 없음(다른 항목 몫이 기준선에 들어감)');
  return a;
}

// ── 검사 모으기 ──────────────────────────────────────────────

interface Loaded {
  group: string;
  checks: Check[];
  error: string | null;
  /** 검사 파일이 내보내면 --update-baseline이 쓰는 함수(검사 id → 기준선 글, 모르면 null) */
  baselineText?: (id: string) => string | null;
}

async function loadGroups(): Promise<Map<string, Loaded>> {
  const dir = path.join(ROOT, 'scripts/test-geo/checks');
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.ts')).map((f) => f.replace(/\.ts$/, '')).sort() : [];
  const out = new Map<string, Loaded>();
  for (const group of files) {
    try {
      const mod = (await import(pathToFileURL(path.join(dir, `${group}.ts`)).href)) as { checks?: Check[]; baselineText?: (id: string) => string | null };
      if (!Array.isArray(mod.checks)) out.set(group, { group, checks: [], error: '`export const checks: Check[]`가 없음' });
      else out.set(group, { group, checks: mod.checks, error: null, baselineText: mod.baselineText });
    } catch (e) {
      out.set(group, { group, checks: [], error: `불러오지 못함: ${(e as Error).message.split('\n')[0]}` });
    }
  }
  return out;
}

// ── 허용 목록·기준선 ─────────────────────────────────────────

interface AllowEntry {
  key: string;
  reason: string;
  decided: string;
  used: boolean;
  file: string;
}

function readAllow(check: Check, group: string): AllowEntry[] {
  const out: AllowEntry[] = [];
  const names = [...new Set([check.id, group])];
  for (const n of names) {
    const file = path.join(ROOT, 'data/tests/allow', `${n}.yaml`);
    if (!existsSync(file)) continue;
    const rel = `data/tests/allow/${n}.yaml`;
    const raw = parseYaml(readFileSync(file, 'utf8')) ?? [];
    if (!Array.isArray(raw)) throw new Error(`${rel}: 최상위는 목록이어야 함`);
    raw.forEach((e: Record<string, unknown>, i) => {
      if (!e || typeof e.key !== 'string' || !e.key) throw new Error(`${rel} [${i + 1}]: key 필요`);
      if (typeof e.reason !== 'string' || !e.reason.trim()) throw new Error(`${rel} [${i + 1}] ${e.key}: reason(이유) 필요`);
      const stars = (e.key.match(/\*/g) ?? []).length;
      if (stars > 1 || (stars === 1 && !e.key.endsWith('*'))) throw new Error(`${rel} [${i + 1}] ${e.key}: * 는 끝에 하나만 쓸 수 있음`);
      out.push({ key: e.key, reason: e.reason.trim(), decided: typeof e.decided === 'string' ? e.decided : '', used: false, file: rel });
    });
  }
  return out;
}

const matchAllow = (e: AllowEntry, key: string) => (e.key.endsWith('*') ? key.startsWith(e.key.slice(0, -1)) : e.key === key);
const staleWarning = (e: AllowEntry): Item => ({ key: `낡음 ${e.key}`, msg: `${e.file}: 허용 줄 '${e.key}'에 맞는 항목이 없음 (낡음)`, warn: true });

function baselinePath(id: string) {
  return path.join(ROOT, 'data/tests/baseline', `${id}.txt`);
}

function readBaseline(check: Check, group: string): Set<string> {
  const keys = new Set<string>();
  for (const n of new Set([check.id, group])) {
    const file = baselinePath(n);
    if (!existsSync(file)) continue;
    for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) if (line && !line.startsWith('#')) keys.add(line.split('\t')[0]);
  }
  return keys;
}

// ── 실행과 요약 ──────────────────────────────────────────────

interface Outcome {
  id: string;
  title: string;
  group: string;
  status: 'pass' | 'fail' | 'skip' | 'error';
  why?: string;
  /** 예외의 스택(보고서용) */
  detail?: string;
  checked: number;
  notes: string[];
  newFailures: Item[];
  /** --focus 밖(다른 항목 몫) 새 실패 — 세지 않고 보이기만 */
  outside: Item[];
  allowed: { item: Item; entry: AllowEntry }[];
  baselined: number;
  warnings: Item[];
  staleAllow: AllowEntry[];
  staleBaseline: number;
  seconds: number;
  /** 검사가 건너뛴 항목 수 (CheckResult.skipped) */
  skipped: number;
}

const blank = (id: string, title: string, group: string): Outcome => ({
  id, title, group, status: 'pass', checked: 0, notes: [], newFailures: [], outside: [], allowed: [], baselined: 0, warnings: [], staleAllow: [], staleBaseline: 0, seconds: 0, skipped: 0,
});

function fmtDur(s: number): string {
  if (s < 60) return `${s.toFixed(s < 10 ? 1 : 0)}초`;
  return `${Math.floor(s / 60)}분 ${Math.round(s % 60)}초`;
}

function selected(opt: Options, check: { id: string }, group: string): boolean {
  if (opt.only && !opt.only.includes(check.id) && !opt.only.includes(group)) return false;
  if (opt.skip.includes(check.id) || opt.skip.includes(group)) return false;
  return true;
}

function reportMd(head: string, outs: Outcome[]): string {
  const L: string[] = [`# test:geo 보고서`, '', head, ''];
  for (const o of outs) {
    L.push(`## ${o.id} — ${o.title}`, '');
    if (o.status === 'skip') {
      L.push(`건너뜀: ${o.why}`, '');
      continue;
    }
    if (o.status === 'error') {
      L.push(`오류: ${o.why}`, '', '```', o.detail ?? '', '```', '');
      continue;
    }
    L.push(`- 결과: ${o.status === 'pass' ? '통과' : '실패'} · 검사 ${o.checked.toLocaleString()}${o.notes.length ? ' · ' + o.notes.join(' · ') : ''} · ${fmtDur(o.seconds)}`);
    L.push(`- 새 실패 ${o.newFailures.length} · 허용 ${o.allowed.length} · 기준선 ${o.baselined} · 경고 ${o.warnings.length}${o.skipped ? ` · 건너뜀 ${o.skipped.toLocaleString()}` : ''}`, '');
    if (o.newFailures.length) {
      L.push('### 새 실패', '', ...o.newFailures.map((i) => `- \`${i.key}\` — ${i.msg}`), '');
    }
    if (o.outside.length) L.push('### 다른 항목 몫 (--focus 밖 — 세지 않음)', '', ...o.outside.map((i) => `- \`${i.key}\` — ${i.msg}`), '');
    if (o.warnings.length) L.push('### 경고', '', ...o.warnings.map((i) => `- ${i.msg}`), '');
    if (o.allowed.length) {
      L.push('### 허용된 예외', '', ...o.allowed.map(({ item, entry }) => `- \`${item.key}\` — ${entry.reason}${entry.decided ? ` (${entry.decided})` : ''}`), '');
    }
    if (o.staleAllow.length) L.push('### 낡은 허용 줄 (맞는 항목이 없음 — 지워도 되는지 확인)', '', ...o.staleAllow.map((e) => `- \`${e.key}\` (${e.file})`), '');
    if (o.staleBaseline) L.push(`기준선에 있으나 이번에 나오지 않은 열쇠 ${o.staleBaseline}개 (고쳐졌으면 --update-baseline으로 줄일 것)`, '');
  }
  return L.join('\n');
}

async function main(): Promise<number> {
  const t0 = performance.now();
  let args: Args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (e) {
    console.error(`test:geo: ${(e as Error).message}\n${USAGE}`);
    return 2;
  }

  const groups = await loadGroups();
  const known = new Set<string>([...KNOWN_GROUPS, ...groups.keys(), ...[...groups.values()].flatMap((g) => g.checks.map((c) => c.id))]);
  for (const n of [...(args.only ?? []), ...args.skip]) {
    if (!known.has(n)) {
      console.error(`test:geo: 모르는 검사 '${n}' (아는 것: ${[...known].sort().join(', ')})\n${USAGE}`);
      return 2;
    }
  }

  // --changed: 바뀐 것만 (changed.ts). 고른 범위는 gaps·overlap에만 쓰고 나머지 검사는 args 그대로(전체 범위)
  let plan: ChangedPlan | null = null;
  let planLine = '';
  if (args.changed !== null) {
    const rangeSelected = [...groups.values()].some((g) => g.checks.some((c) => RANGE_CHECKS.has(c.id) && selected(args, c, g.group)));
    if (args.years) planLine = `바뀐 것만: --years를 손으로 줘서 범위를 고르지 않음(모든 검사가 ${args.years[0]}~${args.years[1]}년)`;
    else if (!rangeSelected) planLine = `바뀐 것만: ${[...RANGE_CHECKS].join('·')}를 돌리지 않아 범위를 고르지 않음(고른 검사는 모두 전체 범위)`;
    else {
      try {
        plan = await planChanged(ROOT, args.changed, { region: args.region });
      } catch (e) {
        if (e instanceof ChangedUsageError) {
          console.error(`test:geo: ${e.message}\n${USAGE}`);
          return 2;
        }
        plan = { base: args.changed, mode: 'full', years: null, reasons: [`바뀐 것을 판단하지 못함: ${(e as Error).message.split('\n')[0]}`], files: 0 };
      }
      planLine = describePlan(plan);
    }
    console.log(planLine);
    // 전체 모드는 한 명령이 5분을 넘을 수 있다(전체 test:geo 약 4~6분). 그대로 돌리되, 나눠 부를 명령을 먼저 보인다(HANDOFF 메인 검사 나눔과 같은 꼴)
    if (plan?.mode === 'full') {
      const keep = [args.region ? `--region ${args.region}` : '', args.only ? `--only ${args.only.join(',')}` : '', args.skip.length ? `--skip ${args.skip.join(',')}` : '', args.ci ? '--ci' : ''].filter(Boolean);
      const cmd = (extra: string[]) => `npm run test:geo -- ${[...keep, ...extra].join(' ')}`;
      const gen = args.ci || args.only?.includes('gen');
      const split = [cmd(['--years -3000-631', ...(gen ? ['--skip gen'] : [])]), cmd(['--years 632-2030', ...(gen ? ['--skip gen'] : [])]), ...(gen ? [`npm run test:geo -- ${args.region ? `--region ${args.region} ` : ''}--only gen${args.ci ? ' --ci' : ''}`] : [])];
      console.log(`바뀐 것만: 전체 모드는 한 명령이 5분을 넘을 수 있음 — 나눠 부르려면 ${split.join(' · ')}`);
    }
  }
  const rangeOpt: Options = plan?.mode === 'range' ? { ...args, years: plan.years } : args;
  const optFor = (check: { id: string }): Options => (RANGE_CHECKS.has(check.id) ? rangeOpt : args);

  const ctxStart = performance.now();
  const ctx = createContext(args);
  const ctxSec = (performance.now() - ctxStart) / 1000;

  // --focus: 고른 항목 id. 새 실패마다 열쇠·글에 나오는 항목 id를 찾아 가른다
  const focus = args.focus ? new Set(args.focus) : null;
  if (focus) {
    const unknown = [...focus].filter((id) => !ctx.entities.has(id));
    if (unknown.length) {
      console.error(`test:geo: --focus에 모르는 항목 id ${unknown.length}개: ${unknown.slice(0, 10).join(', ')}${unknown.length > 10 ? ' …' : ''}\n${USAGE}`);
      return 2;
    }
  }
  /** 다른 항목 몫인가: 항목 id가 하나라도 나오는데 고른 id가 하나도 없음 */
  const isOutside = (item: Item): boolean => {
    let any = false;
    for (const tok of `${item.key} ${item.msg}`.match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) ?? []) {
      if (!ctx.entities.has(tok)) continue;
      if (focus!.has(tok)) return false;
      any = true;
    }
    return any;
  };

  const outs: Outcome[] = [];
  let hadError = false;
  const order = [...new Set([...KNOWN_GROUPS, ...groups.keys()])];
  for (const group of order) {
    const loaded = groups.get(group);
    if (!loaded) {
      if (!args.only || args.only.includes(group)) if (!args.skip.includes(group)) {
        const o = blank(group, '(검사 파일)', group);
        o.status = 'skip';
        o.why = '아직 없음';
        outs.push(o);
      }
      continue;
    }
    if (loaded.error) {
      if (selected(args, { id: group }, group)) {
        const o = blank(group, '(검사 파일)', group);
        o.status = 'error';
        o.why = `scripts/test-geo/checks/${group}.ts ${loaded.error}`;
        hadError = true;
        outs.push(o);
      }
      continue;
    }
    // 묶음 파일(data/tests/allow/<묶음>.yaml)은 같은 묶음의 검사들이 함께 쓰므로, 묶음의 검사를 모두 돌렸을 때 어느 검사에도 맞지 않은 줄만 낡음으로 본다
    const groupFile = `data/tests/allow/${group}.yaml`;
    const groupUsed = new Set<string>();
    const groupStale = new Map<string, { o: Outcome; e: AllowEntry }>();
    let groupComplete = true;
    for (const check of loaded.checks) {
      if (!selected(args, check, group)) {
        groupComplete = false;
        continue;
      }
      const o = blank(check.id, check.title, group);
      if (CI_ONLY.has(check.id) && !args.ci && !args.only?.includes(check.id)) {
        o.status = 'skip';
        o.why = '--ci에서만 (느림)';
        groupComplete = false;
        outs.push(o);
        continue;
      }
      if (plan?.mode === 'none' && RANGE_CHECKS.has(check.id)) {
        o.status = 'skip';
        o.why = '바뀐 것 없음(--changed: 영토·빈 땅 구역·그 기준선이 기준과 같음)';
        groupComplete = false;
        outs.push(o);
        continue;
      }
      const start = performance.now();
      try {
        const allow = readAllow(check, group);
        const base = check.selfBaseline ? new Set<string>() : readBaseline(check, group);
        const res = await check.run(ctx, optFor(check));
        if (process.env.TEST_GEO_MEM) memLine(check.id);
        o.checked = res.checked;
        o.notes = res.notes ?? [];
        o.skipped = res.skipped ?? 0;
        const seenKeys = new Set<string>();
        const fresh: Item[] = [];
        for (const item of res.items) {
          seenKeys.add(item.key);
          const entry = allow.find((e) => matchAllow(e, item.key));
          if (entry) {
            entry.used = true;
            o.allowed.push({ item, entry });
          } else if (item.warn) o.warnings.push(item);
          else if (base.has(item.key)) o.baselined++;
          else fresh.push(item);
        }
        o.newFailures = focus ? fresh.filter((i) => !isOutside(i)) : fresh;
        if (focus) o.outside = fresh.filter((i) => isOutside(i));
        for (const e of allow) if (e.used && e.file === groupFile) groupUsed.add(e.key);
        const unfiltered = args.region === null && optFor(check).years === null;
        if (unfiltered) {
          o.staleAllow = allow.filter((e) => !e.used && e.file !== groupFile);
          o.staleBaseline = [...base].filter((k) => !seenKeys.has(k)).length;
          for (const e of o.staleAllow) o.warnings.push(staleWarning(e));
          for (const e of allow) if (!e.used && e.file === groupFile && !groupStale.has(e.key)) groupStale.set(e.key, { o, e });
        } else groupComplete = false;
        if (args.updateBaseline === check.id) {
          const custom = loaded.baselineText?.(check.id) ?? null;
          const keys = [...new Set(res.items.filter((i) => !i.warn && !allow.some((e) => matchAllow(e, i.key))).map((i) => i.key))].sort();
          mkdirSync(path.dirname(baselinePath(check.id)), { recursive: true });
          // 기존 기준선 파일 맨 위의 '#' 줄(무엇인지·만든 날 등)은 그대로 둔다. 없으면 기본 머리 한 줄
          const oldLines = existsSync(baselinePath(check.id)) ? readFileSync(baselinePath(check.id), 'utf8').split(/\r?\n/) : [];
          const firstKey = oldLines.findIndex((l) => !l.startsWith('#'));
          const oldHead = oldLines.slice(0, firstKey < 0 ? oldLines.length : firstKey);
          const head = oldHead.length ? oldHead.join('\n') : `# test:geo 기준선 ${check.id}: 알려진 옛 문제의 열쇠(한 줄에 하나). npm run test:geo -- --update-baseline ${check.id}로 다시 씀`;
          writeFileSync(baselinePath(check.id), custom ?? `${head}\n${keys.join('\n')}${keys.length ? '\n' : ''}`);
          o.baselined += o.newFailures.length;
          o.notes.push(`기준선 갱신 ${custom ? custom.split('\n').filter(Boolean).length : keys.length}`);
          o.newFailures = [];
        }
        o.status = o.newFailures.length ? 'fail' : 'pass';
      } catch (e) {
        o.status = 'error';
        o.why = `예외: ${(e as Error).stack?.split('\n').slice(0, 3).join(' / ') ?? String(e)}`;
        hadError = true;
        groupComplete = false;
      }
      o.seconds = (performance.now() - start) / 1000;
      outs.push(o);
    }
    if (groupComplete) {
      for (const [key, { o, e }] of groupStale) {
        if (groupUsed.has(key)) continue;
        o.staleAllow.push(e);
        o.warnings.push(staleWarning(e));
      }
    }
  }
  if (args.updateBaseline && !outs.some((o) => o.id === args.updateBaseline && o.status !== 'skip' && o.status !== 'error')) {
    console.error(`test:geo: --update-baseline ${args.updateBaseline}: 그 검사를 돌리지 못함 (--only/--skip, 오류 확인)`);
    return 2;
  }

  const total = (performance.now() - t0) / 1000;
  const failures = outs.reduce((n, o) => n + o.newFailures.length, 0);
  const outsideN = outs.reduce((n, o) => n + o.outside.length, 0);
  const changedScope = !plan ? null : plan.mode === 'range' ? `gaps·overlap ${plan.years![0]}~${plan.years![1]}년·나머지 전체(바뀐 것만)` : plan.mode === 'none' ? 'gaps·overlap 건너뜀·나머지 전체(바뀐 것만)' : '(바뀐 것만: 전체 모드)';
  const scope = [args.region ? `권역 ${args.region}` : null, args.years ? `${args.years[0]}~${args.years[1]}년` : null, changedScope].filter(Boolean).join(' ') || '전체';
  const focusText = focus ? ` · --focus 항목 ${focus.size}개(다른 항목 몫 ${outsideN} — 세지 않음)` : '';
  const skippedItems = outs.reduce((n, o) => n + o.skipped, 0);
  const head = `test:geo 범위 ${scope} · ${fmtDur(total)} · ${hadError ? `오류 ${outs.filter((o) => o.status === 'error').length} · ` : ''}${failures ? `실패 ${failures}` : '실패 0'}${skippedItems ? ` · 건너뜀 ${skippedItems.toLocaleString()}` : ''}${focusText}`;

  const lines: string[] = [head];
  const pad = Math.max(6, ...outs.map((o) => o.id.length));
  for (const o of outs) {
    const mark = { pass: '통과', fail: '실패', skip: '건너뜀', error: '오류' }[o.status];
    if (o.status === 'skip' || o.status === 'error') {
      lines.push(`  ${mark} ${o.id.padEnd(pad)}  ${o.why}`.slice(0, 200));
      continue;
    }
    const parts = [`검사 ${o.checked.toLocaleString()}`, ...o.notes];
    if (o.newFailures.length) parts.push(`새 실패 ${o.newFailures.length}${o.allowed.length || o.baselined ? ` (${[o.baselined ? `기준선 ${o.baselined}` : '', o.allowed.length ? `허용 ${o.allowed.length}` : ''].filter(Boolean).join('·')})` : ''}`);
    else {
      if (o.baselined) parts.push(`기준선 ${o.baselined}`);
      if (o.allowed.length) parts.push(`알려진 예외 ${o.allowed.length}`);
    }
    if (o.outside.length) parts.push(`다른 항목 몫 ${o.outside.length}`);
    if (o.warnings.length) parts.push(`경고 ${o.warnings.length}`);
    parts.push(fmtDur(o.seconds));
    lines.push(`  ${mark} ${o.id.padEnd(pad)}  ${parts.join(' · ')}`);
  }
  const top = outs.flatMap((o) => o.newFailures.map((i) => ({ id: o.id, msg: i.msg }))).slice(0, 5);
  for (const t of top) lines.push(`  ✗ ${t.id}  ${t.msg}`.slice(0, 220));
  if (failures > top.length) lines.push(`  … 새 실패 ${failures - top.length}건 더 (보고서)`);
  const warnN = outs.reduce((n, o) => n + o.warnings.length, 0);
  // 경고는 실패가 있어도 보인다(건너뜀 경고가 실패 줄에 묻히지 않게). 실패가 있으면 검사마다 1줄만
  if (warnN) for (const o of outs) for (const w of o.warnings.slice(0, failures ? 1 : 2)) lines.push(`  ! ${o.id}  ${w.msg}`.slice(0, 220));

  const reportPath = path.resolve(args.report ?? path.join(ctx.cacheDir, 'report.md'));
  mkdirSync(path.dirname(reportPath), { recursive: true });
  const md = reportMd(head + (ctxSec > 1 ? ` (자료 읽기 ${fmtDur(ctxSec)})` : '') + (planLine ? `\n\n${planLine}` : ''), outs);
  writeFileSync(reportPath, md);
  writeFileSync(
    reportPath.replace(/\.md$/, '') + '.json',
    JSON.stringify(
      {
        scope,
        ...(args.changed !== null ? { changed: plan ?? { note: planLine } } : {}),
        ...(focus ? { focus: { ids: [...focus], outside: outsideN } } : {}),
        seconds: Math.round(total * 10) / 10,
        newFailures: failures,
        checks: outs.map((o) => ({
          id: o.id,
          title: o.title,
          status: o.status,
          why: o.why ?? null,
          checked: o.checked,
          notes: o.notes,
          seconds: Math.round(o.seconds * 10) / 10,
          newFailures: o.newFailures,
          ...(focus ? { outside: o.outside } : {}),
          allowed: o.allowed.map(({ item, entry }) => ({ key: item.key, reason: entry.reason, decided: entry.decided })),
          baselined: o.baselined,
          skipped: o.skipped,
          warnings: o.warnings,
          staleAllow: o.staleAllow.map((e) => e.key),
          staleBaseline: o.staleBaseline,
        })),
      },
      null,
      1,
    ),
  );
  if (args.ci && process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
  lines.push(`자세히: ${path.relative(process.cwd(), reportPath).replaceAll('\\', '/') || reportPath}`);
  console.log(lines.join('\n'));
  return hadError ? 2 : failures ? 1 : 0;
}

process.exitCode = await main();
