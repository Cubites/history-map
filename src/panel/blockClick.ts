import type { MouseEvent, PointerEvent } from 'react';

/** 누르기 시작한 곳에서 이만큼(px) 넘게 움직인 뒤 뗀 것은 끌기(글 고르기)로 본다 */
const DRAG_PX = 5;
let downAt: { x: number; y: number } | null = null;

/** 블럭의 onPointerDown에 단다: 누르기 시작한 자리를 적어 둔다 */
export function noteBlockPointerDown(e: PointerEvent<HTMLElement>) {
  downAt = { x: e.clientX, y: e.clientY };
}

/**
 * 사건·유산 블럭을 누른 것을 펼침·접힘으로 칠지 가른다(2026-12-10 운영자 지시).
 * 다음은 펼침·접힘으로 치지 않는다:
 * - 블럭 안의 링크·단추(관련 사건, 전선 보기, 출처 링크, 이 시기로 이동 등)를 누른 것
 * - 블럭 안의 글을 끌어 고른 것: 고른 글이 블럭에 걸쳐 있거나, 누른 자리에서 DRAG_PX 넘게 움직인 뒤 뗀 것
 */
export function isBlockToggleClick(e: MouseEvent<HTMLElement>): boolean {
  const block = e.currentTarget;
  const hit = (e.target as Element).closest('a, button, input, select, textarea');
  if (hit && hit !== block && block.contains(hit)) return false;
  const start = downAt;
  downAt = null;
  if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > DRAG_PX) return false;
  const selection = window.getSelection();
  if (selection && !selection.isCollapsed && selection.toString().trim() && selection.containsNode(block, true)) return false;
  return true;
}
