import type { GeoProjection } from 'd3-geo';
import { useLayoutEffect, useRef, type MutableRefObject } from 'react';
import type { Heritage } from '../heritage/heritage.ts';
import { formatYear } from '../lib/year.ts';
import type { LonLat } from '../schema/index.ts';
import type { Size } from './view.ts';

// 국가유산 모드의 지도 자리 표시 (2026-12-04, 사본 시험 — 노션 「전세계 사료 추가」 2.1.1 "표시 방식"·"위치 표시"·"이동 화살표").
// 세계유산 시험 자료까지 1,000건 남짓이라 SVG 요소 대신 캔버스 한 장에 그린다(끌기·확대 때 프레임마다 다시 그려도 가볍게).
// 캔버스는 삼성 브라우저의 강제 어둡게 덧칠을 받지 않는다(나라 이름표 LabelLayer·TextCanvasLayer와 같은 까닭). 층 순서를 지키도록 SVG 안의 foreignObject에 둔다.
// 마우스 올림·누름은 지도(WorldMap)가 받아 hitRef로 이 층에 묻는다(캔버스는 누름을 받지 않음)

/** 축소했을 때 점 반지름(px). 세계 전체(배율 1)에서 1,000건 남짓이 땅을 덮지 않게 작게 */
const DOT_MIN = 2;
/** 확대했을 때 점 반지름(px). 선사 유적 점(.site-pin, 4.5)과 같게 */
const DOT_MAX = 4.5;
/** 배율이 두 배가 될 때마다 반지름이 느는 양(px): 배율 1 → 2, 2 → 2.8, 4 → 3.5, 8 → 4.3, 10 넘으면 4.5 */
const DOT_PER_DOUBLING = 0.75;
/** 고른 유산의 처음·지금 자리 점(.site-pin.on과 같은 크기) */
const PICKED_R = 6.5;
/** 여러 번 옮긴 유산의 가운데 자리(강조하지 않는 점) */
const STOP_R = 3.5;
/** 마우스로 고를 수 있는 거리(px)와 손가락으로 고를 수 있는 거리 */
export const HIT_MOUSE = 9;
export const HIT_TOUCH = 16;
/** 이동 화살표: 곡선이 휘는 정도(선 길이 대비), 화살촉 크기, 화살표 끝을 자리 점에서 띄우는 거리 */
const BEND = 0.18;
const HEAD = 12;
const END_GAP = PICKED_R + 3;

/** 지도의 한 점에서 가장 가까운 자리 표시를 찾는 함수. 그린 뒤마다 새 자리로 바뀐다 */
export type HeritageHit = (x: number, y: number, radius: number) => Heritage | null;

interface Props {
  /** 자리 표시를 둘 유산(거른 뒤) */
  items: Heritage[];
  /** 고른 유산(store.heritageId). 거르기와 상관없이 그 자리를 강조하고 이동 화살표를 그린다 */
  picked: Heritage | undefined;
  /** 강조만 할 유산 id(마우스를 올린 것, 선사 항목 목록에서 펼친 유적) */
  hoverIds: (string | null)[];
  projection: GeoProjection;
  /** 지도 배율(view.k). 점 크기를 정한다 */
  k: number;
  size: Size;
  hitRef: MutableRefObject<HeritageHit>;
}

/** 이동 한 토막: 시작·끝 자리와 화살표 옆 글 */
interface Leg {
  from: LonLat;
  to: LonLat;
  note: string;
}

const sameAt = (a: LonLat | null | undefined, b: LonLat | null | undefined) => !!a && !!b && a[0] === b[0] && a[1] === b[1];

/** 이동 화살표 옆 글: 해와 표기 글. 해를 모르면 표기 글만, 표기 글에 이미 그 해가 적혀 있으면 표기 글만 */
function moveNote(year: number | undefined, label: string): string {
  if (year === undefined) return label;
  const y = formatYear(year);
  return !label || label.includes(y) || label.includes(String(Math.abs(year))) ? label || y : `${y} ${label}`;
}

/**
 * 고른 유산의 이동 경로(2.1.1 "이동 화살표"). 원래 자리에서 이동 내력 순서대로 잇는다.
 * 이동마다 from이 있으면 그 자리에서, 없으면 앞 이동이 닿은 자리(처음은 원래 자리)에서 출발한다. 좌표가 없는 자리는 건너뛴다.
 * 이동 내력이 없는데 지금 있는 곳이 원래 자리와 다르면 글 없는 화살표 하나
 */
export function heritageLegs(h: Heritage): Leg[] {
  const legs: Leg[] = [];
  let at: LonLat | null = h.origin?.at ?? null;
  for (const m of h.moves) {
    const from = m.from?.at ?? at;
    const to = m.to.at;
    if (from && to && !sameAt(from, to)) legs.push({ from, to, note: moveNote(m.year, m.label) });
    at = to ?? at;
  }
  if (legs.length === 0 && h.origin?.at && h.current?.at && !sameAt(h.origin.at, h.current.at)) legs.push({ from: h.origin.at, to: h.current.at, note: '' });
  return legs;
}

export function HeritageLayer({ items, picked, hoverIds, projection, k, size, hitRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const [w, h] = [Math.round(size.width * dpr), Math.round(size.height * dpr)];
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size.width, size.height);
    const css = getComputedStyle(canvas);
    const color = (name: string) => css.getPropertyValue(name).trim();
    const ink = color('--label');
    const paper = color('--surface');
    const red = color('--front-line');
    const halo = color('--label-halo');
    const family = css.fontFamily;

    const inView = (p: [number, number] | null, margin: number): p is [number, number] =>
      !!p && p[0] >= -margin && p[0] <= size.width + margin && p[1] >= -margin && p[1] <= size.height + margin;

    // ── 모든 자리 표시: 작은 점(배율에 따라 크기 조절) ──
    const r = Math.min(DOT_MAX, Math.max(DOT_MIN, DOT_MIN + DOT_PER_DOUBLING * Math.log2(Math.max(1, k))));
    const hovered = new Set(hoverIds.filter((id): id is string => !!id));
    const spots: { x: number; y: number; h: Heritage }[] = [];
    const dot = new Path2D();
    const hot: [number, number][] = [];
    for (const item of items) {
      if (item === picked) continue;
      const p = projection(item.origin!.at!) ?? null;
      if (!inView(p, 10)) continue;
      spots.push({ x: p[0], y: p[1], h: item });
      if (hovered.has(item.id)) hot.push(p);
      else {
        dot.moveTo(p[0] + r, p[1]);
        dot.arc(p[0], p[1], r, 0, Math.PI * 2);
      }
    }
    // 흰 테두리는 점과 함께 한 번에(1,000번 따로 칠하지 않게). 작은 점은 테두리를 가늘게
    ctx.lineWidth = r < 3 ? 1 : 1.5;
    ctx.strokeStyle = paper;
    ctx.fillStyle = ink;
    ctx.stroke(dot);
    ctx.fill(dot);
    // 마우스를 올린 점: 붉게 조금 크게(선사 유적 점의 올림 모양과 같은 색)
    for (const p of hot) {
      ctx.beginPath();
      ctx.arc(p[0], p[1], r + 1.5, 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = paper;
      ctx.fillStyle = red;
      ctx.stroke();
      ctx.fill();
    }

    const label = (text: string, x: number, y: number, px: number, align: CanvasTextAlign = 'left') => {
      ctx.font = `600 ${px}px ${family}`;
      ctx.textAlign = align;
      ctx.lineWidth = 3.5;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = halo;
      ctx.fillStyle = red;
      ctx.strokeText(text, x, y);
      ctx.fillText(text, x, y);
    };

    // ── 고른 유산: 이동 화살표 → 가운데 자리 → 처음·지금 자리 → 이름 ──
    if (picked) {
      const legs = heritageLegs(picked);
      const notes: { text: string; x: number; y: number }[] = [];
      for (const leg of legs) {
        const a = projection(leg.from) ?? null;
        const b = projection(leg.to) ?? null;
        if (!a || !b) continue;
        const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
        const len = Math.hypot(dx, dy);
        if (len < END_GAP * 2 + HEAD) {
          // 너무 가까우면(축소 화면) 화살표 없이 글만
          if (leg.note) notes.push({ text: leg.note, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 - 10 });
          continue;
        }
        const [ux, uy] = [dx / len, dy / len];
        // 진행 방향 왼쪽으로 휘는 2차 곡선(사건 화살표 ArrowLayer와 같은 방식). 양 끝은 자리 점에서 띄운다
        const c: [number, number] = [a[0] + dx / 2 + uy * len * BEND, a[1] + dy / 2 - ux * len * BEND];
        const toward = (p: [number, number], q: [number, number], by: number): [number, number] => {
          const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
          return [p[0] + ((q[0] - p[0]) / l) * by, p[1] + ((q[1] - p[1]) / l) * by];
        };
        const s = toward(a, c, END_GAP);
        const tip = toward(b, c, END_GAP);
        // 선은 화살촉 뒤에서 끝낸다
        const end = toward(tip, c, HEAD * 0.6);
        const line = new Path2D();
        line.moveTo(s[0], s[1]);
        line.quadraticCurveTo(c[0], c[1], end[0], end[1]);
        const angle = Math.atan2(tip[1] - c[1], tip[0] - c[0]);
        const head = new Path2D();
        // 뒤쪽 가운데가 V자로 파인 쐐기(사건 화살표의 화살촉 M0,0L10,5L0,10L3,5z와 같은 꼴)
        const pt = (fx: number, fy: number): [number, number] => {
          const [x, y] = [(fx - 10) * (HEAD / 10), (fy - 5) * (HEAD / 10)];
          return [tip[0] + x * Math.cos(angle) - y * Math.sin(angle), tip[1] + x * Math.sin(angle) + y * Math.cos(angle)];
        };
        head.moveTo(...pt(0, 0));
        head.lineTo(...pt(10, 5));
        head.lineTo(...pt(0, 10));
        head.lineTo(...pt(3, 5));
        head.closePath();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 4.5;
        ctx.stroke(line);
        ctx.lineWidth = 1.5;
        ctx.stroke(head);
        ctx.strokeStyle = red;
        ctx.lineWidth = 2.5;
        ctx.stroke(line);
        ctx.fillStyle = red;
        ctx.fill(head);
        if (leg.note) {
          // 곡선의 가운데(t = 0.5)에서 휜 쪽 바깥으로 조금
          const mid: [number, number] = [(s[0] + 2 * c[0] + end[0]) / 4, (s[1] + 2 * c[1] + end[1]) / 4];
          notes.push({ text: leg.note, x: mid[0] + uy * 8, y: mid[1] - ux * 8 + 4 });
        }
      }
      // 처음 자리와 지금 자리만 강조하고, 가운데 자리는 속이 빈 작은 점
      const first = picked.origin?.at ?? legs[0]?.from ?? null;
      const last = legs.length ? legs[legs.length - 1].to : null;
      for (const leg of legs.slice(0, -1)) {
        const p = projection(leg.to) ?? null;
        if (!p || sameAt(leg.to, first) || sameAt(leg.to, last)) continue;
        ctx.beginPath();
        ctx.arc(p[0], p[1], STOP_R, 0, Math.PI * 2);
        ctx.lineWidth = 2;
        ctx.strokeStyle = red;
        ctx.fillStyle = paper;
        ctx.fill();
        ctx.stroke();
      }
      const strong = (at: LonLat | null) => {
        const p = at ? (projection(at) ?? null) : null;
        if (!p) return null;
        ctx.beginPath();
        ctx.arc(p[0], p[1], PICKED_R, 0, Math.PI * 2);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = paper;
        ctx.fillStyle = red;
        ctx.stroke();
        ctx.fill();
        return p;
      };
      const pFirst = strong(first);
      const pLast = strong(last);
      if (pFirst) {
        spots.push({ x: pFirst[0], y: pFirst[1], h: picked });
        label(picked.name, pFirst[0] + PICKED_R + 5, pFirst[1] + 4.5, 12.5);
      }
      if (pLast) {
        spots.push({ x: pLast[0], y: pLast[1], h: picked });
        const place = picked.current?.at && sameAt(picked.current.at, last) ? picked.current.name : picked.moves[picked.moves.length - 1]?.to.name;
        if (place) label(`지금: ${place}`, pLast[0] + PICKED_R + 5, pLast[1] + 4.5, 11.5);
      }
      for (const n of notes) label(n.text, n.x, n.y, 11, 'center');
    }

    // 마우스를 올린 점의 이름은 지도 툴팁(WorldMap)이 보인다. 여기서는 누름 판정만 바꿔 단다
    hitRef.current = (x, y, radius) => {
      // 고른 유산의 자리가 닿으면 그것을, 아니면 가장 가까운 점
      if (spots.some((s) => s.h === picked && Math.hypot(s.x - x, s.y - y) <= radius)) return picked ?? null;
      let best: Heritage | null = null;
      let bestD = radius;
      for (const s of spots) {
        const d = Math.hypot(s.x - x, s.y - y);
        if (d <= bestD) {
          bestD = d;
          best = s.h;
        }
      }
      return best;
    };
  });

  return (
    <foreignObject className="heritage-spots" x={0} y={0} width={size.width} height={size.height}>
      <canvas ref={canvasRef} className="heritage-spots-canvas" style={{ width: size.width, height: size.height }} />
    </foreignObject>
  );
}
