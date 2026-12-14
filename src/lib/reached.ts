/**
 * 흐름 보기의 '닿은 나라 칠하기' (2026-12-13, 사본 시험 — 운영자가 시안 B안을 고름, 시안: history-map-handoff/border-stages/flow-bd/mock-spread/).
 * 전쟁에 paintReached가 있으면(예: 흑사병 확산) 지도 바탕의 나라를 모두 회색으로 칠하고, 이 장면까지 첫째 진영(병)이 닿은 나라만 그 진영 색으로 칠한다.
 * '닿은 곳'은 자료에 이미 있는 것만 쓴다: 첫째 진영 경로의 점 가운데 날짜가 장면 이하인 것 + 지금까지 장면의 첫째 진영 거점(holds).
 * 점이 든 나라를 찾는 일은 장면이 바뀔 때 한 번만 하고(mid 단계 도형), 결과는 장면마다 기억해 둔다.
 * 해안 도시는 낮은 해상도 해안선 밖에 찍힐 수 있어, 점 자체가 어느 나라에도 들지 않으면 둘레 0.15°의 여덟 점으로 다시 찾는다
 */
import { useEffect, useState } from 'react';
import { geoContains } from 'd3-geo';
import { activeTerritories, loadEntityGeometry, type StaticData } from '../data/staticData.ts';
import type { FrontSnapshotOut, LonLat, TheaterOut, WarIndexEntry } from '../schema/index.ts';
import { dateKey } from './wars.ts';

/** 회색 바탕에서 닿은 나라 색의 진하기 (진영 색을 그 나라 회색 위에 이만큼 덮는다) */
const REACHED_ALPHA = 0.62;
/** 해안 도시를 다시 찾을 때의 둘레 반지름(도) */
const NUDGE = 0.15;

/** 이 장면까지 첫째 진영이 닿은 지점 */
export function reachedPoints(war: WarIndexEntry, theater: TheaterOut, snapshot: FrontSnapshotOut): LonLat[] {
  const faction = war.factions[0].id;
  const until = dateKey(snapshot.date);
  const points: LonLat[] = [];
  for (const r of theater.routes) if (r.faction === faction) for (const p of r.points) if (p.date && dateKey(p.date) <= until) points.push(p.at);
  for (const s of theater.snapshots) if (dateKey(s.date) <= until) for (const h of s.holds) if (h.faction === faction) points.push(h.at);
  return points;
}

const memo = new Map<string, Set<string>>();

/** 이 장면까지 닿은 나라(entity id). 칠하기를 쓰지 않는 보기나 계산 중에는 null */
export function useReachedEntities(data: StaticData, war: WarIndexEntry | undefined, theater: TheaterOut | undefined, snapshot: FrontSnapshotOut | undefined): Set<string> | null {
  const key = war?.paintReached && theater && snapshot ? `${war.id}|${theater.id}|${snapshot.date}` : null;
  const [result, setResult] = useState<{ key: string; ids: Set<string> } | null>(null);
  useEffect(() => {
    if (!key || !war || !theater || !snapshot) return;
    const hit = memo.get(key);
    if (hit) {
      setResult({ key, ids: hit });
      return;
    }
    let cancelled = false;
    const points = reachedPoints(war, theater, snapshot);
    const active = activeTerritories(data.territories, snapshot.year);
    const inBox = ([x, y]: LonLat, [w, s, e, n]: number[], m: number) => w - m <= x && x <= e + m && s - m <= y && y <= n + m;
    (async () => {
      const shapes = await Promise.all(
        active
          .filter((t) => points.some((p) => inBox(p, t.bbox, NUDGE)))
          .map(async (t) => ({ entityId: t.entityId, feature: (await loadEntityGeometry('mid', t.entityId)).get(t.key) })),
      );
      const ids = new Set<string>();
      for (const p of points) {
        let found = shapes.filter((s) => s.feature && geoContains(s.feature, p));
        if (!found.length) {
          const ring = Array.from({ length: 8 }, (_, i) => [p[0] + NUDGE * Math.cos((i * Math.PI) / 4), p[1] + NUDGE * Math.sin((i * Math.PI) / 4)] as LonLat);
          found = shapes.filter((s) => s.feature && ring.some((q) => geoContains(s.feature!, q)));
        }
        for (const s of found) ids.add(s.entityId);
      }
      memo.set(key, ids);
      if (!cancelled) setResult({ key, ids });
    })();
    return () => {
      cancelled = true;
    };
  }, [key, war, theater, snapshot, data.territories]);
  return key && result?.key === key ? result.ids : null;
}

const rgb = (hex: string): [number, number, number] | null => {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const hex = (c: number[]) => `#${c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`;

/** 나라 색을 회색으로 (시안과 같게: 흑백 → 밝기 ×1.08 → 대비 ×0.8) */
export function greyOf(color: string): string {
  const c = rgb(color);
  if (!c) return color;
  const l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  const v = (l * 1.08 - 128) * 0.8 + 128;
  return hex([v, v, v]);
}

/** 닿은 나라: 그 나라 회색 위에 진영 색을 REACHED_ALPHA만큼 덮은 색 */
export function reachedTone(color: string, factionColor: string): string {
  const g = rgb(greyOf(color));
  const f = rgb(factionColor);
  if (!g || !f) return factionColor;
  return hex(f.map((v, i) => v * REACHED_ALPHA + g[i] * (1 - REACHED_ALPHA)));
}
