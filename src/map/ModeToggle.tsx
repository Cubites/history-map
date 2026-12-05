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
        <span className="mode-toggle-knob" />
      </span>
      <span className="mode-toggle-name" data-on={right || undefined}>{HERITAGE_LABEL}</span>
    </button>
  );
}
