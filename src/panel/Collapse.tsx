import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/** 펼침·접힘 움직임이 바꾸는 CSS 속성(styles.css .collapse). 움직임이 끝난 뒤 위치를 다시 맞출 때 transitionend를 이 이름으로 가른다 */
export const COLLAPSE_PROPERTY = 'grid-template-rows';
/** 움직임이 끝났다는 알림(transitionend)이 오지 않을 때(움직임을 끈 화면 등) 접힌 내용을 치우는 시간(ms) */
const UNMOUNT_FALLBACK_MS = 600;

/**
 * 사건·유산 블럭의 펼친 내용 칸(2026-12-10 운영자 지시: 펼치고 접을 때 움직임).
 * 높이를 grid-template-rows 0fr ↔ 1fr로 바꿔 내용 높이를 재지 않고 늘이고 줄인다.
 * 펼칠 때는 접힌 모양으로 먼저 그린 뒤(강제 배치) 펼친 모양으로 바꿔 움직이게 하고,
 * 접을 때는 움직임이 끝날 때까지 내용을 남겨 두었다가 치운다. 처음부터 펼친 채 그려지면(바로 가기 링크 등) 움직이지 않는다
 */
export function Collapse({ open, children }: { open: boolean; children: ReactNode }) {
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(open);
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (open && !mounted) setMounted(true);
    else if (open && mounted && !shown) {
      void ref.current?.offsetHeight; // 접힌 모양을 먼저 배치해 두어야 펼친 모양으로의 바뀜이 움직임이 된다
      setShown(true);
    } else if (!open && shown) setShown(false);
  }, [open, mounted, shown]);
  useEffect(() => {
    if (open || !mounted) return;
    const timer = window.setTimeout(() => setMounted(false), UNMOUNT_FALLBACK_MS);
    return () => window.clearTimeout(timer);
  }, [open, mounted]);
  if (!mounted) return null;
  return (
    <div
      ref={ref}
      className={shown ? 'collapse open' : 'collapse'}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && !open) setMounted(false);
      }}
    >
      <div className="collapse-inner">{children}</div>
    </div>
  );
}

/**
 * 펼치거나 접은 뒤 줄 위치를 다시 맞춘다: 펼침·접힘 움직임(이 줄이나 위·아래 줄)이 끝날 때마다 place를 부른다.
 * 움직이는 동안에는 줄 위치와 패널이 내릴 수 있는 거리가 바뀌므로, 처음에 한 번 맞춘 것만으로는 어긋난다. 3초 뒤에는 듣지 않는다
 */
export function afterCollapseMoves(panel: HTMLElement, place: () => void): () => void {
  const onEnd = (e: TransitionEvent) => {
    if (e.propertyName === COLLAPSE_PROPERTY) place();
  };
  panel.addEventListener('transitionend', onEnd);
  const stop = window.setTimeout(() => panel.removeEventListener('transitionend', onEnd), 3000);
  return () => {
    window.clearTimeout(stop);
    panel.removeEventListener('transitionend', onEnd);
  };
}
