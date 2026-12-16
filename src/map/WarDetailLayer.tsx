import type { GeoProjection } from 'd3-geo';
import { dateKey, factionColor, sceneKey, factionStroke, formatFrontDate, formatShortFrontDate, snapshotSpot, yearOfFrontDate } from '../lib/wars.ts';
import type { FrontSnapshotOut, TheaterOut, WarIndexEntry } from '../schema/index.ts';
import { pullBack } from './FrontArrowLayer.tsx';
import { useApart } from '../lib/apartColor.ts';

/** 진군로 화살촉 크기(px, 2026-11-23: 10 → 14)와 선이 끝나는 자리. 화살촉 끝은 가장 최근에 닿은 지점의 점(반지름 3.2px)에서 ROUTE_GAP만큼 앞에 멈춘다 */
const ROUTE_HEAD = 14;
const ROUTE_HEAD_REF = 6;
const ROUTE_GAP = 6;
const ROUTE_PULL = ROUTE_GAP + ((10 - ROUTE_HEAD_REF) * ROUTE_HEAD) / 10;

/**
 * 흐름 보기 경로 띠 안의 흰 화살 조각 (2026-12-12, 시안 flow-cr/mock/two-color-band.html ①).
 * 띠는 짙은 테두리(.war-flow .war-route-halo, 11px) 안에 진영 색(.war-flow .war-route-done, 8px).
 * 조각은 폭 CHEV_W·뾰족한 깊이 CHEV_D·반높이 CHEV_H(px)로 CHEV_PITCH마다, 선 끝 화살촉 앞 CHEV_END에서 멈춘다
 */
const CHEV_W = 5;
const CHEV_D = 4;
const CHEV_H = 4;
const CHEV_PITCH = 14;
const CHEV_START = 6;
const CHEV_END = 16;
const CHEV_X = -(CHEV_W + CHEV_D) / 2;
const CHEV_SHAPE = `${CHEV_X},${-CHEV_H} ${CHEV_X + CHEV_W},${-CHEV_H} ${CHEV_X + CHEV_W + CHEV_D},0 ${CHEV_X + CHEV_W},${CHEV_H} ${CHEV_X},${CHEV_H} ${CHEV_X + CHEV_D},0`;

/** 꺾은선(화면 px)을 따라 화살 조각의 가운데 자리와 방향(도)을 구한다 */
function chevronsAlong(pts: [number, number][]) {
  const segs: { a: [number, number]; b: [number, number]; len: number; from: number }[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (len === 0) continue;
    segs.push({ a: pts[i - 1], b: pts[i], len, from: total });
    total += len;
  }
  const out: { x: number; y: number; ang: number }[] = [];
  let j = 0;
  for (let s = CHEV_START; segs.length && s + CHEV_W + CHEV_D <= total - CHEV_END; s += CHEV_PITCH) {
    const c = s + (CHEV_W + CHEV_D) / 2;
    while (j < segs.length - 1 && segs[j].from + segs[j].len < c) j++;
    const { a, b, len, from } = segs[j];
    const t = (c - from) / len;
    out.push({ x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, ang: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI });
  }
  return out;
}

const wrapLon = (lon: number) => ((((lon + 180) % 360) + 360) % 360) - 180;

/**
 * 경위도 꺾은선을 도법 이음새(보는 경선 lon0의 반대편 = 세계 지도의 왼쪽·오른쪽 끝)에서 끊는다 (2026-12-12, 대항해 흐름 보기의 태평양 횡단).
 * 화면은 지점 사이를 직선으로 잇는데, 짧은 쪽(경도 차 180° 안)으로 가는 구간이 이음새를 넘으면 지도를 거꾸로 가로지르는 선이 된다.
 * 그런 구간은 이음새에서 위도를 경도에 비례해 나눠, 한쪽 끝까지 가는 조각과 반대쪽 끝에서 이어지는 조각으로 나눈다.
 * 이음새를 넘지 않는 경로는 그대로 한 조각이다(지금까지의 전쟁·흐름 보기는 모두 이 경우)
 */
function seamRuns(pts: [number, number][], lon0: number): [number, number][][] {
  const runs: [number, number][][] = [];
  let cur: [number, number][] = [];
  pts.forEach((p, i) => {
    if (i > 0) {
      const a = pts[i - 1];
      const ra = wrapLon(a[0] - lon0);
      const d = wrapLon(p[0] - a[0]);
      const end = ra + d;
      if (end > 180 || end < -180) {
        const edge = end > 180 ? 180 : -180;
        const lat = a[1] + ((p[1] - a[1]) * (edge - ra)) / d;
        const e = Math.sign(edge) * 1e-6;
        cur.push([lon0 + edge - e, lat]);
        runs.push(cur);
        cur = [[lon0 - edge + e, lat]];
      }
    }
    cur.push(p);
  });
  runs.push(cur);
  return runs;
}

/** 이보다 오래전(년)에 끝난 전투·진군로는 숨긴다. 6·25 전쟁(3년)처럼 짧은 전쟁은 모두 남는다 */
const STALE_YEARS = 3;

/** 경로 지점 이름 사이의 최소 화면 거리(px) */
const LABEL_GAP = 46;

interface Props {
  war: WarIndexEntry;
  theater: TheaterOut;
  snapshot: FrontSnapshotOut;
  projection: GeoProjection;
  entityColor: (id: string) => string | undefined;
}

/**
 * 전쟁 보기의 진군 경로·전투·거점 (DESIGN.md §4.5).
 * - 경로: 고른 날짜까지 지나온 길은 굵게, 남은 길은 흐린 점선. 가장 최근에 닿은 지점에 화살촉
 * - 전투: 고른 날짜까지 일어난 것만. 직전 날짜 이후의 전투는 크게 이름과 함께, 지난 전투는 작고 흐리게
 * - 거점: 그 날짜의 도시·요새 소속을 진영 색 점으로
 */
export function WarDetailLayer({ war, theater, snapshot, projection, entityColor }: Props) {
  // 진군로·거점·전투 색은 지도의 진영 칠하기와 같게 띄운다(lib/apartColor). 첫째·둘째 진영 전용 색(var(--front-…))은 그대로 둔다
  const apart = useApart();
  const now = sceneKey(snapshot.date);
  const nowYear = yearOfFrontDate(snapshot.date);
  const index = theater.snapshots.indexOf(snapshot);
  const prev = index > 0 ? sceneKey(theater.snapshots[index - 1].date) : -Infinity;
  const xy = (p: [number, number]) => projection(p) ?? null;
  // 경로 선은 이음새에서 끊은 조각(seamRuns)마다 화면 꺾은선으로
  const lon0 = -projection.rotate()[0];
  const screenRuns = (geo: [number, number][]) =>
    seamRuns(geo, lon0)
      .map((run) => run.map(xy).filter((p): p is [number, number] => !!p))
      .filter((run) => run.length >= 2);
  const pathOf = (runs: [number, number][][]) => runs.map((run) => `M${run.join('L')}`).join('');

  // 지나온 길의 끝은 가장 최근에 닿은 지점의 점·이름에 화살촉이 겹치지 않게 조금 물린다 (2026-11-23). 물리는 것은 마지막 조각만
  const donePoints = (geo: [number, number][]) => {
    const runs = screenRuns(geo);
    if (runs.length) runs[runs.length - 1] = pullBack(runs[runs.length - 1], ROUTE_PULL);
    return runs;
  };

  const routes = theater.routes.map((route, ri) => {
    // 날짜 없는 지점은 앞 지점의 날짜를 따른다
    let last = -Infinity;
    const keys = route.points.map((p) => (p.date ? (last = dateKey(p.date)) : last));
    let reached = -1;
    keys.forEach((k, i) => {
      if (k <= now) reached = i;
    });
    const screen = route.points.map((p) => xy(p.at));
    // 지점 이름이 겹치지 않게, 앞에서 이름을 붙인 지점과 화면에서 가까우면 건너뛴다 (가장 최근 지점은 항상 붙인다)
    const labeled = new Set<number>();
    let lastLabeled: [number, number] | null = null;
    for (let i = reached; i >= 0; i--) {
      const p = screen[i];
      if (!p) continue;
      if (i === reached || !lastLabeled || Math.hypot(p[0] - lastLabeled[0], p[1] - lastLabeled[1]) > LABEL_GAP) {
        labeled.add(i);
        lastLabeled = p;
      }
    }
    // 직전 날짜보다 먼저 끝난 경로는 흐리게 (예: 후퇴 뒤에도 남아 있는 지난 진격로)
    const finished = reached === route.points.length - 1 && keys[keys.length - 1] <= prev;
    // 수십 년에 걸친 전쟁(예: 고구려–수·당)에서 다른 시기의 경로가 겹쳐 보이지 않게,
    // 아직 시작하지 않은 다음 해 이후의 경로와 오래전에 끝난 경로는 숨긴다
    const firstDated = route.points.find((p) => p.date)?.date;
    const lastDated = [...route.points].reverse().find((p) => p.date)?.date;
    const hidden =
      (reached < 0 && !!firstDated && yearOfFrontDate(firstDated) > nowYear) ||
      (finished && !!lastDated && yearOfFrontDate(lastDated) < nowYear - STALE_YEARS);
    const geo = route.points.map((p) => p.at);
    const ahead = screenRuns(geo);
    const done = reached >= 1 ? donePoints(geo.slice(0, reached + 1)) : [];
    return { ri, route, reached, screen, ahead, done, labeled, finished, hidden, stroke: apart(factionStroke(war, route.faction, entityColor)) };
  }).filter((r) => !r.hidden);

  const battles = theater.battles
    .filter((b) => dateKey(b.date) <= now && yearOfFrontDate(b.date) >= nowYear - STALE_YEARS)
    .map((b, i) => ({ b, i, p: xy(b.at), fresh: dateKey(b.date) > prev }))
    .filter((x) => x.p);

  // 고른 상황의 번호(전쟁 정보 목록·상황 막대의 번호와 같음)를 그 상황의 자리 위에 핀으로 단다 (2026-11-23)
  const spot = xy(snapshotSpot(theater, snapshot));

  const flow = war.kind === 'flow';

  return (
    // 흐름 보기(2026-12-12)는 땅을 칠하지 않아 경로 선이 평소 나라 색 위에 놓이므로, 지나온 길을 짙은 테두리 띠 안의 진영 색 + 흰 화살 조각으로 그린다(styles.css .war-flow)
    <g className={`war-details${flow ? ' war-flow' : ''}`}>
      <defs>
        {/* 화살촉의 흰 테두리(2026-11-23). 선의 테두리는 전부터 있던 바탕 선(.war-route-halo) */}
        <marker id="route-head-halo" viewBox="0 0 10 10" refX={ROUTE_HEAD_REF} refY="5" markerWidth={ROUTE_HEAD} markerHeight={ROUTE_HEAD} markerUnits="userSpaceOnUse" orient="auto" overflow="visible">
          <path d="M0,0L10,5L0,10L3,5z" className="front-head-halo" />
        </marker>
        {routes.map((r) => (
          <marker key={r.ri} id={`route-head-${r.ri}`} viewBox="0 0 10 10" refX={ROUTE_HEAD_REF} refY="5" markerWidth={ROUTE_HEAD} markerHeight={ROUTE_HEAD} markerUnits="userSpaceOnUse" orient="auto">
            <path d="M0,0L10,5L0,10L3,5z" fill={r.stroke} />
          </marker>
        ))}
      </defs>

      {routes.map((r) => (
        <g key={r.ri} className={`war-route${r.finished ? ' war-route-finished' : ''}`} aria-hidden>
          <path className="war-route-ahead" d={pathOf(r.ahead)} style={{ stroke: r.stroke }} />
          {r.reached >= 1 && <path className="war-route-halo" d={pathOf(r.done)} markerEnd="url(#route-head-halo)" />}
          {r.reached >= 1 && <path className="war-route-done" d={pathOf(r.done)} style={{ stroke: r.stroke }} markerEnd={`url(#route-head-${r.ri})`} />}
          {flow &&
            r.reached >= 1 &&
            r.done.flatMap(chevronsAlong).map((c, i) => (
              <polygon key={`c${i}`} className="war-route-chev" points={CHEV_SHAPE} transform={`translate(${c.x},${c.y}) rotate(${c.ang})`} />
            ))}
          {r.screen.slice(0, r.reached + 1).map((p, i) => {
            if (!p) return null;
            const point = r.route.points[i];
            return (
              <g key={i}>
                <circle className="war-route-stop" cx={p[0]} cy={p[1]} r={3.2} style={{ stroke: r.stroke }} />
                {r.labeled.has(i) && (point.label || point.date) && (
                  <text className="war-route-label" data-label-priority={i === r.reached ? 3 : 2} x={p[0] + 6} y={p[1] - 5}>
                    {point.label}
                    {point.date && formatShortFrontDate(point.date) && <tspan className="war-route-date"> {formatShortFrontDate(point.date)}</tspan>}
                  </text>
                )}
              </g>
            );
          })}
          {r.screen[0] && (
            <text className="war-route-name" data-label-priority={1} x={r.screen[0][0] - 6} y={r.screen[0][1] + 16} textAnchor="end" style={{ fill: r.stroke }}>
              {r.route.name}
            </text>
          )}
        </g>
      ))}

      {snapshot.holds.map((h, i) => {
        const p = xy(h.at);
        if (!p) return null;
        return (
          <g key={`h${i}`} className="war-hold" aria-hidden>
            <circle cx={p[0]} cy={p[1]} r={5} style={{ fill: apart(factionColor(war, h.faction, entityColor)) }} />
            <text className="war-hold-label" data-label-priority={4} x={p[0] + 7} y={p[1] + 4}>
              {h.name}
            </text>
          </g>
        );
      })}

      {battles.map(({ b, i, p, fresh }) => {
        const color = b.winner ? apart(factionStroke(war, b.winner, entityColor)) : 'var(--muted)';
        const winner = b.winner && war.factions.find((f) => f.id === b.winner)?.name;
        return (
          <g
            key={`b${i}`}
            className={`war-battle ${fresh ? 'war-battle-fresh' : 'war-battle-past'}`}
            transform={`translate(${p![0]},${p![1]})`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <title>{`${b.name} · ${formatFrontDate(b.date, war.calendar)}${winner ? ` · ${winner} 승리` : ''}${b.summary ? `\n${b.summary}` : ''}`}</title>
            <circle r={fresh ? 8 : 4.5} style={{ stroke: color }} />
            {/* 교차한 칼 모양 */}
            {fresh && <path d="M-4,-4 L4,4 M4,-4 L-4,4" style={{ stroke: color }} />}
            {fresh && (
              <text className="war-battle-label" data-label-priority={5} x={11} y={4} style={{ fill: color }}>
                {b.name}
              </text>
            )}
          </g>
        );
      })}

      {spot && (
        <g className="war-step-pin" transform={`translate(${spot[0]},${spot[1]})`} aria-hidden>
          <path d="M0,-11 L-6,-21 A12,12 0 1 1 6,-21 Z" />
          {/* 숫자는 원의 가운데에: 원(반지름 12)의 중심은 현(y=-21, 반폭 6)에서 √(12²−6²)=10.4 위인 y=-31.4 */}
          <text y={-31.4} textAnchor="middle">{index + 1}</text>
        </g>
      )}
    </g>
  );
}
