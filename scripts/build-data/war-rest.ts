// 전역 범위 밖 땅 (2026-11-23, TheaterSchema.whole): 전역이 범위(bounds)를 정하면 진영 덩어리를 그 상자로 자르므로(wars.ts computeScene)
// 소련처럼 범위보다 훨씬 큰 나라는 상자 밖(시베리아)이 비어 보였다. whole에 적은 나라는 상자 밖 땅을 전역이 시작된 해의 영토 그대로
// 진영 색으로 칠하도록 따로 싣는다. 도형은 전역에 한 번만 두고(wars.json·wars/<id>.json이 커지지 않게), 전쟁 중 영토 변화는
// 전역 범위 안(장면)에만 적용된다.
// replaces에 없는 나라도 whole에 적을 수 있다(2026-12-11): 장면마다 나라 영토(entities)로 칠하는 전쟁(프로이센-프랑스·나폴레옹 등)은 replaces가 비어
// 상자 밖이 평소 나라색으로 보였다. 범위 밖 땅은 진영 덩어리와 같은 층이라 평소 영토 위에 칠해진다. 빠진 나라는 test:geo war-edges 검사가 잡는다.
// 보이는 장면(2026-12-11, rest[].scenes): 참전 기간이 전역보다 짧은 나라(프랑스 혁명 전쟁의 러시아 1798~1799 등)는 참전하지 않은 장면에서 상자 밖만
// 진영 색이면 거꾸로 상자 변에 직선이 생긴다. 그래서 장면마다 상자 안쪽 가장자리 띠(상자와 OVERLAP만큼 들인 상자 사이)에서 그 나라 땅을 짚어,
// 같은 진영 덩어리가 SHOW_RATIO 넘게 덮는 장면에만 보인다. 한 나라가 여러 진영에 든 적이 있으면(참전국 목록) 진영마다 한 줄씩 만든다.
// wars.ts가 아니라 여기 둔 까닭: wars.ts를 고치면 장면 캐시(war-cache.ts CODE_SALT)가 모두 버려진다
import type { WarIndexEntry } from '../../src/schema/index.ts';
import { bbox, difference, rewindForD3, roundCoords, type MultiCoords } from './geo.ts';
import type { RegionalWar, WarGeoSources } from './wars.ts';

/** wars.ts boundsBox와 같은 여백(범위 폭의 1/4) */
const MARGIN = 0.25;
/**
 * 범위 밖 땅을 상자 안쪽으로 이만큼(°) 겹치게 둔다. 범위 밖 땅과 장면의 진영 덩어리는 따로 칠하므로 딱 맞닿게 자르면
 * 경계에 가는 틈이 비친다. 범위 밖 땅을 먼저 칠하고 장면을 그 위에 칠하므로 겹친 곳은 장면이 덮는다
 */
const OVERLAP = 0.5;
/** 가장자리 띠를 짚는 간격(°)과, 짚은 점 가운데 같은 진영 덩어리가 이 비율을 넘게 덮어야 그 장면에 보인다 */
const PROBE_STEP = 0.1;
const SHOW_RATIO = 0.05;

type Box = [[number, number], [number, number]];

/** wars.ts boundsBox와 같은 상자 [W, S, E, N] */
function outerBox([[w, s], [e, n]]: Box): [number, number, number, number] {
  const dx = (e - w) * MARGIN;
  const dy = (n - s) * MARGIN;
  return [Math.max(-180, w - dx), Math.max(-85, s - dy), Math.min(180, e + dx), Math.min(85, n + dy)];
}

/** 진영 덩어리를 자르는 상자(wars.ts boundsBox)에서 OVERLAP만큼 안으로 들인 상자. 세계 끝(경도 ±180, 위도 ±85)에 닿은 변은 그대로 */
function innerBox(bounds: Box): MultiCoords {
  const [W0, S0, E0, N0] = outerBox(bounds);
  const W = W0 <= -180 ? -180 : W0 + OVERLAP;
  const E = E0 >= 180 ? 180 : E0 - OVERLAP;
  const S = S0 <= -85 ? -85 : S0 + OVERLAP;
  const N = N0 >= 85 ? 85 : N0 - OVERLAP;
  return [[[[W, S], [E, S], [E, N], [W, N], [W, S]]]];
}

/** 가장자리 띠 가운데(상자 변에서 OVERLAP/2 안쪽) 선 위의 점들. 세계 끝인 변은 뺀다 */
function probePoints(bounds: Box): [number, number][] {
  const [W, S, E, N] = outerBox(bounds);
  const d = OVERLAP / 2;
  const pts: [number, number][] = [];
  const along = (a: number, b: number, f: (v: number) => [number, number]) => {
    for (let v = a + PROBE_STEP / 2; v < b; v += PROBE_STEP) pts.push(f(v));
  };
  if (W > -180) along(S, N, (v) => [W + d, v]);
  if (E < 180) along(S, N, (v) => [E - d, v]);
  if (S > -85) along(W, E, (v) => [v, S + d]);
  if (N < 85) along(W, E, (v) => [v, N - d]);
  return pts;
}

/** 점이 도형 안인가 (짝홀 규칙, 구멍 포함. 고리 방향과 상관없음) */
function contains(coords: MultiCoords, [x, y]: [number, number]): boolean {
  for (const poly of coords) {
    let c = false;
    for (const ring of poly)
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i];
        const [xj, yj] = ring[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
      }
    if (c) return true;
  }
  return false;
}

/** 고리의 평면 넓이(경위도 제곱도) */
function ringArea(ring: number[][]): number {
  let a = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) a += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1]);
  return Math.abs(a / 2);
}

/** buildWars 결과에 전역마다 범위 밖 땅(rest)을 채운다. whole이 없는 전역·전쟁의 출력은 그대로. 장면 도형(areas[].coords)이 아직 있을 때 부른다 */
export function addRest(out: WarIndexEntry[], wars: RegionalWar[], geo: WarGeoSources, errors: string[]) {
  for (const entry of out) {
    const w = wars.find((x) => x.id === entry.id);
    if (!w) continue;
    for (const tOut of entry.theaters) {
      const t = w.theaters.find((x) => x.id === tOut.id);
      if (!t || !t.whole.length) continue;
      const where = `전쟁 ${w.id} 전역 ${t.id}`;
      if (!t.bounds) {
        errors.push(`${where}: whole은 범위(bounds)를 정한 전역에서만 씀`);
        continue;
      }
      const box = innerBox(t.bounds);
      const probes = probePoints(t.bounds);
      const rest: NonNullable<WarIndexEntry['theaters'][number]['rest']> = [];
      for (const id of t.whole) {
        // 진영의 대표 나라면 그 진영, 그리고 참전국 목록에 나온 진영들 (나온 차례)
        const factions = [...new Set([...w.factions.filter((f) => f.entity === id).map((f) => f.id), ...w.participants.filter((p) => p.entity === id).map((p) => p.faction)])];
        if (!factions.length) {
          errors.push(`${where}: whole의 '${id}'가 어느 진영인지 모름(진영의 대표 나라도 참전국도 아님)`);
          continue;
        }
        const territory = geo.territory(id, tOut.from);
        if (!territory?.length) {
          errors.push(`${where}: whole의 '${id}'는 전역이 시작된 ${tOut.from}년 영토가 없음(이어지는 앞 나라를 적을 것)`);
          continue;
        }
        const outside = roundCoords(difference(territory, box), 3).filter((polygon) => ringArea(polygon[0]) > 1e-5);
        if (!outside.length) continue;
        const band = probes.filter((p) => contains(territory, p));
        for (const faction of factions) {
          // 상자 안 가장자리 띠에 그 나라 땅이 없으면(상자와 떨어진 땅) 늘 보인다
          const scenes = band.length
            ? tOut.snapshots.flatMap((s, si) => {
                const area = s.areas.find((a) => a.faction === faction)?.coords;
                if (!area?.length) return [];
                const hit = band.filter((p) => contains(area as MultiCoords, p)).length;
                return hit > band.length * SHOW_RATIO ? [si] : [];
              })
            : tOut.snapshots.map((_, si) => si);
          if (!scenes.length) continue;
          rest.push({
            faction,
            coords: rewindForD3(outside) as [number, number][][][],
            bbox: bbox(outside),
            ...(scenes.length < tOut.snapshots.length ? { scenes } : {}),
          });
        }
      }
      if (rest.length) tOut.rest = rest;
    }
  }
}
