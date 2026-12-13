import { useMemo } from 'react';
import type { StaticData } from '../data/staticData.ts';
import { PaintCanvas } from '../lib/PaintCanvas.tsx';
import { activeWarView, snapshotFor } from '../lib/wars.ts';
import { formatYear } from '../lib/year.ts';
import { useAppStore } from '../store/useAppStore.ts';

/**
 * '이 시기로 이동' 단추 (2026-12-13, 사본 시험 — 운영자 지시). 전쟁·흐름 보기에서 지도 위 가운데(사건·유산 토글 자리, 토글은 이때 숨음)에 둔다.
 * 누르면 보기를 닫고, 지금 고른 번호(상황)의 해로 평소 지도를 옮긴다(store.leaveWarAt).
 * 고른 번호는 상황 막대(WarStepBar)와 같게 정한다. 다만 마우스를 올린 사건 때문에 잠시 바뀐 번호는 따르지 않는다(누른 순간 손이 단추 위에 있음)
 */
export function WarJumpButton({ data }: { data: StaticData }) {
  const year = useAppStore((s) => s.year);
  const warId = useAppStore((s) => s.warId);
  const theaterId = useAppStore((s) => s.theaterId);
  const frontDate = useAppStore((s) => s.frontDate);
  const leaveWarAt = useAppStore((s) => s.leaveWarAt);
  const warView = useMemo(() => activeWarView(data.wars, warId, theaterId, year), [data.wars, warId, theaterId, year]);
  if (!warView) return null;
  const target = snapshotFor(warView, year, frontDate, undefined).year;
  return (
    <button
      type="button"
      className="war-jump"
      title={`보기를 닫고 ${formatYear(target)} 지도로 이동`}
      onClick={(e) => {
        e.stopPropagation();
        leaveWarAt(target);
      }}
    >
      <PaintCanvas className="ui-bg war-jump-paint" />
      이 시기로 이동
    </button>
  );
}
