// test:geo 검사: 흐름 보기(kind: flow) 경로·전투·거점 좌표와 날짜 (flow-routes, 2026-12-12).
// 사용: npm run test:geo -- --only flow-routes [--region middle-east|europe|...] [--years 1090-1210]
//
// 흐름 보기는 원정·이동의 길을 지점(label·at·date)으로 잇는다. 지점 좌표는 손으로 넣으므로 이름과 자리가 어긋나기 쉽다.
// 원자료 data/wars/*.yaml을 직접 읽으므로(빌드 결과가 아님) 빌드가 낡아도 돈다.
// 판정 (모두 kind: flow인 전쟁만):
//  ① 지명 — 경로 지점 label, 전투 name, 장면 거점(holds) name을 지명 사전과 맞춘다. 사전은 사건 places(data/events)와
//     흐름 보기가 아닌 전쟁 YAML의 전투·거점·경로 지점 이름. 이름은 통째로, 괄호 안팎 따로("자라(자다르)" → 자라·자다르),
//     전투 꼬리말(전투·포위·함락·항복·공격·상륙·약탈 등)을 뗀 꼴로 찾는다. 같은 이름이 여럿이면 가장 가까운 것과 잰다.
//     FAIL_KM를 넘게 떨어지면 실패. 맞는 이름이 없거나 첫 낱말로만 맞으면 경고(사전에 없을 뿐 틀렸다는 뜻은 아님).
//  ② 날짜 — 경로마다 날짜 있는 지점의 날짜가 앞으로만 가야 한다(같은 날은 됨, 날을 모르는 YYYY-MM-00은 같은 달 안에서 앞뒤를 가리지 않는다).
//  ③ 바다 — 지점이 육지(Natural Earth 50m) 밖이면, 해안 도시를 위해 COAST_KM 반경 16방향에 육지가 하나라도 있으면 통과, 없으면 실패.
// 열쇠: `지명 <전쟁>/<전역> <이름>` · `날짜 <전쟁>/<전역> <경로 이름>` · `바다 <전쟁>/<전역> <이름>`. 의도한 예외는 data/tests/allow/flow-routes.yaml에.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';
import { REGION_FILTER_OF } from '../../../src/schema/regions.ts';
import { loadLand } from '../../build-data/tasks.ts';
import type { Context } from '../context.ts';
import type { Check, CheckResult, Item, Options } from '../types.ts';

/** 사전 좌표와 이만큼(km) 넘게 떨어지면 실패 */
const FAIL_KM = 30;
/** 바다에 찍힌 점을 해안 도시로 너그럽게 볼 반경(km) */
const COAST_KM = 10;
/** 전투·거점 이름 끝에서 떼는 꼬리말 */
const SUFFIXES = ['전투', '해전', '포위전', '포위', '공방전', '함락', '항복', '공격', '상륙', '약탈', '점령', '탈환', '입성', '봉쇄', '회전'];

type LonLat = [number, number];
interface Pt { label?: string; at: LonLat; date?: string }
interface WarYaml {
  id: string;
  kind?: string;
  region?: string;
  theaters?: {
    id: string;
    region?: string;
    regions?: string[];
    from: number;
    to: number;
    routes?: { name: string; points: Pt[] }[];
    battles?: { name: string; at: LonLat; date: string }[];
    snapshots?: { date: string; holds?: { name: string; at: LonLat }[] }[];
  }[];
}

const norm = (s: string) => s.replace(/\s+/g, '');

/** 이름에서 찾을 열쇠들: [강한 열쇠(통째·괄호 안팎·꼬리말 뗀 꼴), 약한 열쇠(첫 낱말)] */
function keysOf(name: string): { strong: string[]; weak: string[] } {
  const strong = new Set<string>();
  const parts = [name, name.replace(/\(.*?\)/g, ''), ...[...name.matchAll(/\(([^)]*)\)/g)].map((m) => m[1])];
  for (const p0 of parts) {
    for (const p of p0.split(/[·,]/)) {
      const t = p.trim();
      if (!t) continue;
      strong.add(norm(t));
      for (const suf of SUFFIXES) if (t.endsWith(suf) && t.length > suf.length) strong.add(norm(t.slice(0, -suf.length)));
    }
  }
  const first = name.trim().split(/\s+/)[0];
  const weak = first && first !== name.trim() ? [norm(first)] : [];
  return { strong: [...strong].filter(Boolean), weak: weak.filter((k) => !strong.has(k)) };
}

function km([x1, y1]: number[], [x2, y2]: number[]): number {
  const r = Math.PI / 180;
  const a = Math.sin(((y2 - y1) * r) / 2) ** 2 + Math.cos(y1 * r) * Math.cos(y2 * r) * Math.sin(((x2 - x1) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)));
}

function inRings(p: number[], rings: number[][][]): boolean {
  let c = false;
  for (const ring of rings)
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];
      if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c;
    }
  return c;
}

/** b가 a보다 앞선 날짜인가. 'YYYY-MM-DD'(해는 음수 가능), 날을 모르는 00은 같은 달의 어느 날과도 앞뒤를 가리지 않는다 */
function before(b: string, a: string): boolean {
  const pa = /^(-?\d{1,4})-(\d{2})-(\d{2})$/.exec(a);
  const pb = /^(-?\d{1,4})-(\d{2})-(\d{2})$/.exec(b);
  if (!pa || !pb) return false;
  const ma = Number(pa[1]) * 100 + Number(pa[2]);
  const mb = Number(pb[1]) * 100 + Number(pb[2]);
  if (mb !== ma) return mb < ma;
  return pa[3] !== '00' && pb[3] !== '00' && Number(pb[3]) < Number(pa[3]);
}

function readWars(root: string): WarYaml[] {
  const dir = path.join(root, 'data/wars');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.yaml'))
    .sort()
    .map((f) => parseYaml(readFileSync(path.join(dir, f), 'utf8')) as WarYaml)
    .filter((w) => w && typeof w.id === 'string');
}

async function run(ctx: Context, opt: Options): Promise<CheckResult> {
  const items: Item[] = [];
  const wars = readWars(ctx.root);
  const flows = wars.filter((w) => w.kind === 'flow');
  if (!flows.length) return { checked: 0, items, notes: ['흐름 보기 없음'] };

  // 지명 사전: 열쇠 → 좌표들
  const gaz = new Map<string, LonLat[]>();
  const add = (name: unknown, at: unknown) => {
    if (typeof name !== 'string' || !Array.isArray(at) || at.length < 2) return;
    for (const k of keysOf(name).strong) {
      const list = gaz.get(k) ?? [];
      list.push([Number(at[0]), Number(at[1])]);
      gaz.set(k, list);
    }
  };
  const evDir = path.join(ctx.root, 'data/events');
  for (const f of readdirSync(evDir).filter((f) => f.endsWith('.yaml'))) {
    const list = parseYaml(readFileSync(path.join(evDir, f), 'utf8')) as { places?: { name: unknown; at: unknown }[] }[] | null;
    for (const e of list ?? []) for (const p of e?.places ?? []) add(p.name, p.at);
  }
  for (const w of wars) {
    if (w.kind === 'flow') continue;
    for (const t of w.theaters ?? []) {
      for (const b of t.battles ?? []) add(b.name, b.at);
      for (const r of t.routes ?? []) for (const p of r.points ?? []) add(p.label, p.at);
      for (const s of t.snapshots ?? []) for (const h of s.holds ?? []) add(h.name, h.at);
    }
  }

  // 전쟁 권역(YAML에 없으면 빌드 결과 wars.json에서)
  const warRegion = new Map<string, string>();
  const idx = path.join(ctx.root, 'public/data/wars.json');
  if (existsSync(idx)) for (const e of JSON.parse(readFileSync(idx, 'utf8')) as { id: string; region?: string }[]) if (e.region) warRegion.set(e.id, e.region);
  const regionOk = (r: string | undefined) => opt.region === null || (r !== undefined && (r === opt.region || REGION_FILTER_OF[r] === opt.region));

  const land = loadLand('50m').pieces;
  const onLand = (p: number[]) =>
    land.some(({ coords, bbox: [w, s, e, n] }) => p[0] >= w && p[0] <= e && p[1] >= s && p[1] <= n && inRings(p, coords));
  const nearLand = (p: number[]) => {
    if (onLand(p)) return true;
    const dLat = COAST_KM / 111.2;
    const dLon = dLat / Math.max(0.1, Math.cos((p[1] * Math.PI) / 180));
    for (const f of [0.5, 1])
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 2 * Math.PI;
        if (onLand([p[0] + Math.cos(a) * dLon * f, p[1] + Math.sin(a) * dLat * f])) return true;
      }
    return false;
  };

  let checked = 0;
  let unknown = 0;
  for (const w of flows) {
    for (const t of w.theaters ?? []) {
      if (![t.region ?? w.region ?? warRegion.get(w.id), ...(t.regions ?? [])].some(regionOk)) continue;
      if (opt.years && (t.to < opt.years[0] || t.from > opt.years[1])) continue;
      const where = `${w.id}/${t.id}`;
      // 같은 이름·같은 좌표는 한 번만 본다
      const seen = new Set<string>();
      const named: { name: string; at: LonLat; from: string }[] = [];
      const push = (name: string | undefined, at: LonLat, from: string) => {
        if (!name || !Array.isArray(at)) return;
        const k = `${name}@${at.join(',')}`;
        if (seen.has(k)) return;
        seen.add(k);
        named.push({ name, at, from });
      };
      for (const r of t.routes ?? []) for (const p of r.points ?? []) push(p.label, p.at, `경로 ${r.name}`);
      for (const b of t.battles ?? []) push(b.name, b.at, '전투');
      for (const s of t.snapshots ?? []) for (const h of s.holds ?? []) push(h.name, h.at, `${s.date} 장면 거점`);

      for (const { name, at, from } of named) {
        checked++;
        // ① 지명
        const { strong, weak } = keysOf(name);
        const near = (keys: string[]) => {
          let best = Infinity;
          for (const k of keys) for (const g of gaz.get(k) ?? []) best = Math.min(best, km(at, g));
          return best;
        };
        const ds = near(strong);
        if (ds !== Infinity) {
          if (ds > FAIL_KM)
            items.push({ key: `지명 ${where} ${name}`, msg: `${where} ${from} '${name}' @${at[0]},${at[1]}: 같은 이름의 지명 좌표와 ${ds.toFixed(0)}km 떨어짐(${FAIL_KM}km 넘음)` });
        } else {
          const dw = near(weak);
          if (dw !== Infinity && dw > FAIL_KM)
            items.push({ key: `지명 ${where} ${name}`, msg: `${where} ${from} '${name}': 첫 낱말이 같은 지명과 ${dw.toFixed(0)}km 떨어짐 — 같은 곳인지 볼 것`, warn: true });
          else if (dw === Infinity) {
            unknown++;
            items.push({ key: `지명 ${where} ${name}`, msg: `${where} ${from} '${name}': 지명 사전(사건 places·다른 전쟁)에 없음 — 좌표를 따로 확인`, warn: true });
          }
        }
        // ③ 바다
        if (!nearLand(at))
          items.push({ key: `바다 ${where} ${name}`, msg: `${where} ${from} '${name}' @${at[0]},${at[1]}: 육지에서 ${COAST_KM}km 넘게 떨어진 바다` });
      }

      // ② 날짜
      for (const r of t.routes ?? []) {
        let prev: { d: string; label?: string } | null = null;
        for (const p of r.points ?? []) {
          if (!p.date) continue;
          if (prev && before(p.date, prev.d)) {
            items.push({ key: `날짜 ${where} ${r.name}`, msg: `${where} 경로 '${r.name}': ${prev.label ?? '?'}(${prev.d}) 다음 ${p.label ?? '?'}(${p.date})가 앞선 날짜` });
            break;
          }
          prev = { d: p.date, label: p.label };
        }
      }
    }
  }
  return { checked, items, notes: [`흐름 보기 ${flows.length} · 지점·전투·거점 ${checked} · 사전 ${gaz.size}열쇠 · 사전에 없는 이름 ${unknown}`] };
}

export const checks: Check[] = [{ id: 'flow-routes', title: '흐름 보기 경로·전투·거점의 지명 좌표·날짜 순서·바다', run }];
