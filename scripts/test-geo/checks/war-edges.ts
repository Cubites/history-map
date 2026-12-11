// test:geo 검사: 전쟁 보기 진영 색의 상자 변 잘림 (war-edges, 2026-12-11).
// 사용: npm run test:geo -- --only war-edges [--region europe|east-asia|<권역 파일 이름>] [--years 1800-1900]
//
// 빌드는 전역 범위(bounds)를 정한 전역의 진영 덩어리를 범위에 사방 25% 여백을 둔 상자로 자른다(scripts/build-data/wars.ts computeScene·boundsBox).
// 상자 밖 땅은 전역의 whole에 적은 나라만 진영 색으로 칠한다(scripts/build-data/war-rest.ts, 결과는 wars/<id>.json의 `<전역 id>:rest`).
// whole이 빠지면 참전국 땅이 상자 변에서 직선으로 끊기고 그 밖은 평소 나라색(또는 빈 땅)으로 보인다(2026-12-11 운영자 제보: 프로이센-프랑스 전쟁의 프랑스 남부·바이에른 동부).
//
// 판정: 장면마다 진영 덩어리 고리에서 상자 변(세계 끝 경도 ±180·위도 ±85인 변은 뺌) 위에 놓인 선분을 찾고, 선분을 STEP(°) 간격으로 짚어
// 상자 바로 바깥(OUT°) 점이 ① 같은 진영의 rest에 덮이면 통과 ② 아니면 그 점을 그 해 영토로 가진 같은 진영의 참전국(진영 대표 나라 포함, 원자료 data/geo)을 찾아
// 그 나라 몫의 '덮이지 않은 잘림'으로 센다. 바깥 점이 바다(육지 50m 밖 — 원자료 도형은 바다까지 덮기도 함)이거나 같은 진영 참전국 땅이 아니면(중립국, 상대 진영 땅을
// 점령한 손그림의 끝) 화면에 보이지 않거나 whole로 고칠 일이 아니라 세지 않는다.
// 전역·나라마다 장면들 가운데 가장 긴 값이 FAIL_DEG(°)를 넘으면 실패, WARN_DEG를 넘으면 경고. 열쇠 `잘림 <전쟁 id>/<전역 id> <나라 id>`.
// 고치는 법: 그 나라(그 해 도형이 없으면 진영이 같은 이어지는 앞 나라)를 전역의 whole에 적는다. 의도한 잘림은 data/tests/allow/war-edges.yaml에 이유와 함께.
// 결과가 낡은 전쟁(입력이 마지막 빌드 뒤에 바뀜, places 검사와 같은 판정)은 건너뛰고, --ci에서는 실패로 낸다.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { REGION_FILTER_OF } from '../../../src/schema/regions.ts';
import { loadLand } from '../../build-data/tasks.ts';
import { readBuilt, warInputHashes } from '../../build-data/war-inputs.ts';
import type { Context, GeoVersion, MultiCoords } from '../context.ts';
import type { Check, CheckResult, Item, Options } from '../types.ts';
import { warStaleReason } from './places.ts';

/** 선분을 짚는 간격(°) */
const STEP = 0.05;
/** 상자 바로 바깥 점까지 거리(°). rest는 상자 안쪽 0.5°까지 겹쳐 그리므로(war-rest.ts OVERLAP) 이 점은 rest가 있으면 덮인다 */
const OUT = 0.05;
/** 상자 변 위에 놓였다고 보는 허용 오차(°). 도형은 소수 3자리로 반올림된다 */
const EPS = 2e-3;
/** 덮이지 않은 잘림 길이(°)가 이것을 넘으면 실패. 0.5°(위도로 약 55km)면 휴대폰 화면에서도 직선으로 보인다 */
const FAIL_DEG = 0.5;
/** 이것을 넘으면 경고 */
const WARN_DEG = 0.1;

type Ring = number[][];

function inRings(p: number[], rings: Ring[]): boolean {
  let c = false;
  for (const ring of rings)
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];
      if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c;
    }
  return c;
}

interface Shape {
  box: [number, number, number, number];
  rings: Ring[];
}
function shapesOf(coords: MultiCoords): Shape[] {
  return coords.map((poly) => {
    let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity;
    for (const [x, y] of poly[0]) {
      if (x < w) w = x;
      if (x > e) e = x;
      if (y < s) s = y;
      if (y > n) n = y;
    }
    return { box: [w, s, e, n], rings: poly };
  });
}
const inShapes = (p: number[], shapes: Shape[]) => shapes.some((sh) => p[0] >= sh.box[0] && p[0] <= sh.box[2] && p[1] >= sh.box[1] && p[1] <= sh.box[3] && inRings(p, sh.rings));

interface WarEntry {
  id: string;
  region: string;
  factions: { id: string; entity: string }[];
  participants: { entity: string; faction: string; from: number; to: number }[];
  theaters: {
    id: string;
    region?: string;
    from: number;
    to: number;
    bounds: [[number, number], [number, number]];
    rest?: { faction: string; scenes?: number[] }[];
    snapshots: { date: string; year: number; areas: { faction: string }[] }[];
  }[];
}

async function run(ctx: Context, opt: Options): Promise<CheckResult> {
  const items: Item[] = [];
  const notes: string[] = [];
  const idx = path.join(ctx.root, 'public/data/wars.json');
  if (!existsSync(idx)) return { checked: 0, items, notes: ['public/data/wars.json 없음(npm run build:data 먼저)'], skipped: 1 };
  const index = JSON.parse(readFileSync(idx, 'utf8')) as WarEntry[];
  const built = readBuilt(ctx.root);
  const inputs = warInputHashes(ctx.root);

  // 나라 id → 원자료 영토 버전 (상자 바깥 점이 누구 땅인지 가리는 데만 쓴다)
  const versions = new Map<string, { v: GeoVersion; shapes?: Shape[] }[]>();
  for (const v of ctx.geo) {
    const list = versions.get(v.entityId) ?? [];
    list.push({ v });
    versions.set(v.entityId, list);
  }
  const territoryHas = (id: string, year: number, p: number[]) =>
    (versions.get(id) ?? []).some((x) => {
      if (!(x.v.from <= year && (x.v.to === null || year < x.v.to))) return false;
      const [w, s, e, n] = x.v.box;
      if (p[0] < w || p[0] > e || p[1] < s || p[1] > n) return false;
      x.shapes ??= shapesOf(x.v.coords);
      return inShapes(p, x.shapes);
    });

  // 바깥 점이 육지인가 (진영 덩어리·rest는 육지 50m로 자른 영토라 바다 쪽 잘림은 보이지 않는다)
  const land = shapesOf(loadLand('50m').pieces.map((p) => p.coords));
  let checked = 0;
  let skipped = 0;
  const regionOk = (r: string) => opt.region === null || r === opt.region || REGION_FILTER_OF[r] === opt.region;
  for (const w of index) {
    const shapesFile = path.join(ctx.root, 'public/data/wars', `${w.id}.json`);
    if (!existsSync(shapesFile)) {
      skipped++;
      if (opt.ci) items.push({ key: `잘림 낡음 ${w.id}`, msg: `public/data/wars/${w.id}.json 없음 — npm run build:data` });
      continue;
    }
    const bytes = readFileSync(shapesFile);
    const stale = warStaleReason(w, built[w.id], inputs.get(w.id), bytes);
    if (stale) {
      skipped++;
      if (opt.ci) items.push({ key: `잘림 낡음 ${w.id}`, msg: `${w.id}: ${stale} — npm run build:data` });
      continue;
    }
    const shapes = JSON.parse(bytes.toString('utf8')) as Record<string, MultiCoords[][]>;
    for (const t of w.theaters) {
      if (!t.bounds || !regionOk(t.region ?? w.region)) continue;
      if (opt.years && (t.to < opt.years[0] || t.from > opt.years[1])) continue;
      const [[bw, bs], [be, bn]] = t.bounds;
      const dx = (be - bw) * 0.25;
      const dy = (bn - bs) * 0.25;
      const W = Math.max(-180, bw - dx), E = Math.min(180, be + dx), S = Math.max(-85, bs - dy), N = Math.min(85, bn + dy);
      // 변마다: 고정 축(0 경도·1 위도), 값, 바깥 방향. 세계 끝인 변은 뺀다
      const edges: { axis: 0 | 1; at: number; out: number; name: string }[] = [];
      if (W > -180) edges.push({ axis: 0, at: W, out: -1, name: '서' });
      if (E < 180) edges.push({ axis: 0, at: E, out: 1, name: '동' });
      if (S > -85) edges.push({ axis: 1, at: S, out: -1, name: '남' });
      if (N < 85) edges.push({ axis: 1, at: N, out: 1, name: '북' });
      // 범위 밖 땅: 진영과 보이는 장면(scenes, 없으면 모든 장면)
      const restAll = (t.rest ?? []).map((r, i) => ({ faction: r.faction, scenes: r.scenes, shapes: shapesOf(shapes[`${t.id}:rest`]?.[0]?.[i] ?? []) }));
      // 나라 → 가장 긴 잘림 { 길이, 장면 날짜, 변 }
      const worst = new Map<string, { len: number; date: string; edges: Set<string>; at: number[] }>();
      t.snapshots.forEach((s, si) => {
        checked++;
        const per = new Map<string, { len: number; edges: Set<string>; at: number[] }>();
        s.areas.forEach((a, ai) => {
          const coords = shapes[t.id]?.[si]?.[ai] ?? [];
          const members = [
            ...new Set([...w.factions.filter((f) => f.id === a.faction).map((f) => f.entity), ...w.participants.filter((p) => p.faction === a.faction && p.from <= s.year && s.year <= p.to).map((p) => p.entity)]),
          ];
          const rest = restAll.filter((r) => r.faction === a.faction && (!r.scenes || r.scenes.includes(si))).flatMap((r) => r.shapes);
          for (const poly of coords)
            for (const ring of poly)
              for (let i = 1; i < ring.length; i++) {
                const p0 = ring[i - 1];
                const p1 = ring[i];
                for (const ed of edges) {
                  const k = ed.axis;
                  if (Math.abs(p0[k] - ed.at) > EPS || Math.abs(p1[k] - ed.at) > EPS) continue;
                  const o = 1 - k; // 선분이 뻗는 축
                  const lo = Math.min(p0[o], p1[o]);
                  const hi = Math.max(p0[o], p1[o]);
                  for (let v = lo + STEP / 2; v < hi; v += STEP) {
                    const q = [0, 0];
                    q[k] = ed.at + ed.out * OUT;
                    q[o] = v;
                    if (inShapes(q, rest)) continue;
                    const who = members.find((id) => territoryHas(id, s.year, q));
                    if (!who || !inShapes(q, land)) continue;
                    const cur = per.get(who) ?? { len: 0, edges: new Set<string>(), at: q };
                    cur.len += STEP;
                    cur.edges.add(ed.name);
                    per.set(who, cur);
                  }
                }
              }
        });
        for (const [id, v] of per) {
          const prev = worst.get(id);
          if (!prev || v.len > prev.len) worst.set(id, { ...v, date: s.date });
        }
      });
      for (const [id, v] of [...worst].sort((a, b) => a[0].localeCompare(b[0]))) {
        if (v.len <= WARN_DEG) continue;
        items.push({
          key: `잘림 ${w.id}/${t.id} ${id}`,
          msg: `${w.id} 전역 ${t.id}: ${id} 땅이 상자 ${[...v.edges].join('·')}쪽 변에서 ${v.len.toFixed(1)}° 잘림(${v.date} 장면, 예 @${v.at[0].toFixed(2)},${v.at[1].toFixed(2)}) — whole에 넣을 것`,
          warn: v.len <= FAIL_DEG,
        });
      }
    }
  }
  notes.push(`장면 ${checked.toLocaleString()}${skipped ? ` · 낡아 건너뛴 전쟁 ${skipped}` : ''}`);
  return { checked, items, notes, skipped };
}

export const checks: Check[] = [{ id: 'war-edges', title: '전쟁 보기 진영 색의 상자 변 잘림 (whole 빠짐)', run }];
