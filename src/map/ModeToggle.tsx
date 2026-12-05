import { useEffect, useRef } from 'react';
import { PaintCanvas } from '../lib/PaintCanvas.tsx';
import { useAppStore } from '../store/useAppStore.ts';

/**
 * 오른쪽 화면(국가유산 화면)의 이름. 한 단어로 둔다(지도 위 자리를 줄이려고).
 * 2026-12-03 운영자가 "유산"으로 정함(후보: 유산·유물·문화재·문화유산·유적). 공식 용어 "국가유산"·"세계유산"과 같은 말이고
 * 물건·건물·유적을 모두 덮으며, 두 글자라 폭 320px 휴대폰에서도 '주요 전쟁' 단추와 닿지 않는다
 */
export const HERITAGE_LABEL = '유산';

/**
 * 사건 지도와 국가유산 화면을 오가는 토글 (2026-12-03, 사본 시험).
 * 지도 위 가운데에 둔다(PC는 지도 맨 위, 휴대폰은 검색창 아래). 동그란 손잡이가 왼쪽이면 "사건", 오른쪽이면 국가유산 화면.
 * 토글 전체가 단추 하나라 이름을 눌러도 바뀐다. 바탕은 다른 지도 단추처럼 안쪽 칸(.ui-bg)이 갖는다(삼성 브라우저 덧칠, styles.css 끝).
 * 2026-12-05: 그 칸이 캔버스다(PaintCanvas). CSS 바탕은 삼성 브라우저가 거의 검정으로 덧칠해 사건·유산 색이 구분되지 않았다.
 * 전쟁 보기에서는 숨긴다(사건 지도 안의 보기라서).
 * 2026-12-04: 오가도 해와 지도 자리는 그대로다. 국가유산 모드의 선사 단계에서 사건 모드로 오면 사건 모드의 가장 옛 해(startYear)로 옮긴다(store.enterHeritage·exitHeritage)
 */
export function ModeToggle({ startYear }: { startYear: number }) {
  const mode = useAppStore((s) => s.mapMode);
  const enterHeritage = useAppStore((s) => s.enterHeritage);
  const exitHeritage = useAppStore((s) => s.exitHeritage);
  const war = useAppStore((s) => s.warId);
  if (war) return null;
  const right = mode === 'heritage';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={right}
      aria-label={`사건·${HERITAGE_LABEL} 화면 바꾸기`}
      title={right ? '사건 지도로' : `${HERITAGE_LABEL} 화면으로`}
      className="mode-toggle"
      onClick={() => (right ? exitHeritage(startYear) : enterHeritage())}
    >
      <PaintCanvas className="ui-bg mode-toggle-paint" />
      <span className="mode-toggle-name" data-on={!right || undefined}>사건</span>
      <span className="mode-toggle-track" aria-hidden="true">
        <TrackRing />
        <span className="mode-toggle-knob" />
      </span>
      <span className="mode-toggle-name" data-on={right || undefined}>{HERITAGE_LABEL}</span>
    </button>
  );
}

/** 슬롯 테두리 색. styles.css .mode-toggle-track의 옛 border 색과 같다 */
const RING_COLOR = 'rgba(255, 255, 255, 0.85)';
const RING_WIDTH = 1.5;

/**
 * 토글 가운데 슬롯의 흰 테두리를 캔버스에 그린다 (2026-12-05). CSS 테두리는 삼성 브라우저(다크 모드)가 어둡게 덧칠해 슬롯이 검게 보였다
 * (캔버스는 덧칠하지 않음 — lib/PaintCanvas 머리). 크기가 고정이라 처음 한 번, 화면 배율(devicePixelRatio)이 바뀔 때만 다시 그린다
 */
function TrackRing() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let media: MediaQueryList | null = null;
    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const [w, h] = [canvas.clientWidth, canvas.clientHeight];
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const half = RING_WIDTH / 2;
      const r = h / 2 - half;
      ctx.beginPath();
      ctx.moveTo(half + r, half);
      ctx.arcTo(w - half, half, w - half, h - half, r);
      ctx.arcTo(w - half, h - half, half, h - half, r);
      ctx.arcTo(half, h - half, half, half, r);
      ctx.arcTo(half, half, w - half, half, r);
      ctx.closePath();
      ctx.lineWidth = RING_WIDTH;
      ctx.strokeStyle = RING_COLOR;
      ctx.stroke();
      // 배율이 바뀌면(화면 확대·다른 모니터로 옮김) 다시 그린다
      media?.removeEventListener('change', draw);
      media = window.matchMedia(`(resolution: ${dpr}dppx)`);
      media.addEventListener('change', draw);
    };
    draw();
    return () => media?.removeEventListener('change', draw);
  }, []);
  return <canvas ref={ref} className="mode-toggle-ring" aria-hidden="true" />;
}
