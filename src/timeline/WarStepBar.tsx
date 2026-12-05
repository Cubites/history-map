import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import type { StaticData } from '../data/staticData.ts';
import { activeWarView, formatFrontDate, snapshotFor } from '../lib/wars.ts';
import { activeEventId, useAppStore } from '../store/useAppStore.ts';
import { PaintCanvas } from '../lib/PaintCanvas.tsx';

/**
 * 전쟁 보기의 상황 막대 (2026-11-23, DESIGN.md §4.5). 평소의 연도 막대(MapYearControls) 자리에 같은 모양으로 그린다:
 * PC·휴대폰 모두 지도 영역 맨 아래에 띄운 가로 막대(.flat, 왼쪽이 첫 상황)이고, 눈금마다 상황 번호를 막대 위에 늘 보인다
 * (2026-11-26 사본 시험: 전에는 PC가 지도 아래 띠, 휴대폰이 지도 오른쪽 세로 막대였다).
 * 눈금은 날짜 간격과 상관없이 같은 간격으로 둔다(날짜에 비례하면 며칠 사이의 상황들이 한곳에 겹친다).
 * 막대를 누르거나 끌면 가장 가까운 상황으로 옮긴다(전쟁 정보 목록에서 날짜를 누른 것과 같음). 번호는 목록·지도 번호 핀과 같다
 */
export function WarStepBar({ data }: { data: StaticData }) {
  const year = useAppStore((s) => s.year);
  const warId = useAppStore((s) => s.warId);
  const theaterId = useAppStore((s) => s.theaterId);
  const frontDate = useAppStore((s) => s.frontDate);
  const hoveredEventId = useAppStore(activeEventId);
  const setFront = useAppStore((s) => s.setFront);
  const mapMode = useAppStore((s) => s.mapMode);
  const warView = useMemo(() => activeWarView(data.wars, warId, theaterId, year), [data.wars, warId, theaterId, year]);
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  if (!warView) return null;
  const { war, theater } = warView;
  const snapshots = theater.snapshots;
  const hoveredEvent = hoveredEventId ? data.events.find((e) => e.id === hoveredEventId) : undefined;
  const current = snapshotFor(warView, year, frontDate, hoveredEvent);
  const index = snapshots.indexOf(current);
  const last = snapshots.length - 1;
  const frac = (i: number) => (last > 0 ? i / last : 0.5);
  const at = (i: number) => ({ left: `${frac(i) * 100}%` });
  const pick = (i: number) => {
    const s = snapshots[Math.min(last, Math.max(0, i))];
    if (s !== current) setFront(s.year, s.date);
  };
  const indexAt = (e: ReactPointerEvent) => {
    const r = trackRef.current!.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    return Math.round(t * last);
  };

  return (
    <div
      className={['map-yearbar map-ui war-steps across flat', dragging && 'dragging'].filter(Boolean).join(' ')}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div
        ref={trackRef}
        className="map-yearbar-track"
        role="slider"
        tabIndex={0}
        aria-label={`${war.name} 상황`}
        aria-orientation="horizontal"
        aria-valuemin={1}
        aria-valuemax={snapshots.length}
        aria-valuenow={index + 1}
        aria-valuetext={`${index + 1}번 ${formatFrontDate(current.date, war.calendar)} ${current.title}`}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // 붙잡지 못해도 막대 위에서는 그대로 끌린다
          }
          setDragging(true);
          pick(indexAt(e));
        }}
        onPointerMove={(e) => {
          if (dragging) pick(indexAt(e));
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onKeyDown={(e) => {
          // 다음 상황: → 또는 ↓
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') pick(index + 1);
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') pick(index - 1);
          else return;
          e.preventDefault();
        }}
      >
        <i className="map-yearbar-rail" />
        {/* 채움 색은 캔버스가 칠한다(2026-12-05, 삼성 브라우저 덧칠 대응 — lib/PaintCanvas, 연도 막대와 같은 규칙) */}
        <i className="map-yearbar-fill" style={{ right: `${(1 - frac(index)) * 100}%` }}><PaintCanvas /></i>
        {/* 상황마다 막대 위 그 자리에 번호 원, 마커(지금 상황)는 조금 큰 원에 지금 번호(2026-12-05 운영자 지시, 전에는 막대 위에 번호 칸) */}
        {/* 마커 둘레 빛무리(2026-12-05 운영자 선택, 시안 D): 끌 수 있는 손잡이로 보이게. 숫자 원보다 아래 층이라 상황이 많아 이웃 원과 가까워도 원을 덮지 않는다 */}
        <NumberDot className="war-step-halo" style={at(index)} dep={mapMode} />
        {snapshots.map((s, i) => (
          <NumberDot key={s.date} n={i + 1} className="war-step-dot" style={at(i)} dep={mapMode} />
        ))}
        <NumberDot n={index + 1} className="war-step-thumb" style={at(index)} dep={mapMode} />
      </div>
    </div>
  );
}

/**
 * 번호 원 (2026-12-05): 원과 숫자를 캔버스에 그린다. HTML 글자·바탕으로 두면 삼성 브라우저(다크 모드)가 색을 덧칠해 숫자가 안 보였다(운영자 사진).
 * 캔버스 그림은 덧칠하지 않는다(메모 samsung-internet-force-dark). 크기·색·글꼴은 CSS(.war-step-dot·.war-step-thumb)에서 읽는다:
 * 지름은 CSS 너비, 원 안 색은 outline-color, 테두리 색은 border-top-color(둘 다 선은 그리지 않는 운반용), 테두리 두께는 --ring, 숫자는 color·font.
 * n이 없으면 숫자 없이 원만 그린다(마커 빛무리). 번호는 슬라이더의 aria-valuetext가 읽어 준다. dep이 바뀌면(사건·유산 모드) 색을 다시 읽어 그린다
 */
function NumberDot({ n, className, style, dep }: { n?: number; className: string; style: CSSProperties; dep?: unknown }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const draw = () => {
      const cs = getComputedStyle(canvas);
      const size = canvas.clientWidth;
      if (!size) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      const r = size / 2;
      const ring = parseFloat(cs.getPropertyValue('--ring')) || 0;
      if (ring > 0) {
        ctx.fillStyle = cs.borderTopColor;
        ctx.beginPath();
        ctx.arc(r, r, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = cs.outlineColor;
      ctx.beginPath();
      ctx.arc(r, r, r - ring, 0, Math.PI * 2);
      ctx.fill();
      if (n === undefined) return; // 숫자 없는 원(빛무리)
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      ctx.fillStyle = cs.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(n), r, r + 0.5);
    };
    draw();
    // 밝은·어두운 화면이 바뀌거나 글꼴이 늦게 내려받아지면 다시 그린다
    const scheme = window.matchMedia('(prefers-color-scheme: dark)');
    scheme.addEventListener('change', draw);
    let alive = true;
    document.fonts?.ready.then(() => alive && draw());
    return () => {
      alive = false;
      scheme.removeEventListener('change', draw);
    };
  }, [n, className, dep]);
  return <canvas ref={ref} className={className} style={style} aria-hidden="true" />;
}
