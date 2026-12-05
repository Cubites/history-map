import { useEffect, useRef } from 'react';

/**
 * 삼성 브라우저 덧칠 대응 (2026-12-05): 칸의 바탕색을 CSS 바탕이 아니라 캔버스에 칠한다.
 * 삼성 브라우저(다크 모드)는 단추가 아닌 칸의 바탕을 거의 검정으로 덧칠해, 사건(파랑)·유산(보라) 모드 색이 짙은 남색·자주로 바뀌어
 * 구분이 어려웠다. 캔버스 그림은 덧칠하지 않는다(지도·나라 이름표에서 휴대폰으로 확인됨, 메모 samsung-internet-force-dark).
 *
 * 쓰는 법: 칠할 칸 안에 넣고, CSS로 이 캔버스의 color(칠할 색)·크기·border-radius(둥근 모서리, 캔버스 그림도 잘림)를 준다.
 * 단색 한 가지라 1×1 픽셀만 칠하고 CSS 크기로 늘린다(크기가 바뀌어도 다시 칠할 일이 없다).
 * 색이 바뀌는 것은 CSS 전환(transition: color)으로만 알아챈다: 전환이 도는 동안 프레임마다 다시 칠한다.
 * 그래서 칠할 색이 바뀔 수 있는 곳은 이 캔버스에 color 전환을 꼭 준다(styles.css .paint). color-mix() 색은 쓰지 않는다
 * (계산된 값이 color(srgb …) 꼴이라 오래된 브라우저의 캔버스가 못 읽을 수 있다)
 */
export function PaintCanvas({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const paint = () => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = getComputedStyle(canvas).color;
      ctx.fillRect(0, 0, 1, 1);
    };
    let frame = 0;
    let running = 0;
    const loop = () => {
      paint();
      frame = running > 0 ? requestAnimationFrame(loop) : 0;
    };
    const onRun = (e: TransitionEvent) => {
      if (e.target !== canvas || e.propertyName !== 'color') return;
      running++;
      if (!frame) loop();
    };
    const onStop = (e: TransitionEvent) => {
      if (e.target !== canvas || e.propertyName !== 'color') return;
      running = Math.max(0, running - 1);
      paint();
    };
    paint();
    canvas.addEventListener('transitionrun', onRun);
    canvas.addEventListener('transitionend', onStop);
    canvas.addEventListener('transitioncancel', onStop);
    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('transitionrun', onRun);
      canvas.removeEventListener('transitionend', onStop);
      canvas.removeEventListener('transitioncancel', onStop);
    };
  }, []);
  return <canvas ref={ref} className={className ? `paint ${className}` : 'paint'} width={1} height={1} aria-hidden="true" />;
}
