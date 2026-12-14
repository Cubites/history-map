import type { GeoProjection } from 'd3-geo';
import { viewWord, type WarTheater } from '../lib/wars.ts';
import { formatYear } from '../lib/year.ts';

/**
 * 평소 지도의 전쟁 아이콘 (DESIGN.md §4.5, 2026-10-27에 없앴다가 2026-11-22에 되살림). "전쟁사" 목록에 있는 전쟁 가운데 그 해에 진행 중인 것의 주 전장(전역의 marker)에 교차한 칼 모양 표시와 이름을 둔다.
 * 누르면 그 전역의 전쟁 보기가 열린다. 지도 위 SVG 층은 마우스를 통과시키므로 이 표시만 누를 수 있게 한다.
 */
export function WarMarkerLayer({ items, projection, onOpen }: { items: WarTheater[]; projection: GeoProjection; onOpen: (item: WarTheater) => void }) {
  return (
    <g className="war-markers">
      {items.map((item) => {
        const { war, theater } = item;
        const p = projection(theater.marker);
        if (!p) return null;
        const name = war.theaters.length > 1 ? `${war.name} · ${theater.name}` : war.name;
        const flow = war.kind === 'flow';
        const open = () => onOpen(item);
        return (
          <g
            key={`${war.id}/${theater.id}`}
            className="war-marker"
            transform={`translate(${p[0]},${p[1]})`}
            role="button"
            tabIndex={0}
            aria-label={`${name} ${viewWord(war)}`}
            onClick={(e) => {
              e.stopPropagation();
              open();
            }}
            onPointerDown={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                open();
              }
            }}
          >
            <circle className="war-marker-disc" r={13} />
            {/* 교차한 두 칼. 흐름 보기는 위→가운데→아래로 꺾여 내려와 오른쪽을 가리키는 세 줄 지그재그 화살표(2026-12-14 운영자 그림을 다듬은 시안 'A-가는 선',
                history-map-handoff/border-stages/flow-icon/). 선 굵기는 CSS .war-marker-icon.flow(1.6px) */}
            <path
              className={flow ? 'war-marker-icon flow' : 'war-marker-icon'}
              d={flow ? 'M-8,-5 H5 A2.5,2.5 0 0 1 5,0 H-5 A2.5,2.5 0 0 0 -5,5 H7.5 M4.6,2.1 L7.5,5 L4.6,7.9' : 'M-6,-6 L6,6 M6,-6 L-6,6 M-7,2 L-2,7 M7,2 L2,7'}
            />
            {/* 이름은 아이콘의 세로 가운데에(2026-11-27: 글자 높이의 가운데가 원의 중심에 오게 밑줄을 0.35em 내림). 둘째 줄은 그 아래 */}
            <text className="war-marker-label" x={17} y={0} dy="0.35em">
              {name}
            </text>
            <text className="war-marker-sub" x={17} y={18}>
              {formatYear(theater.from, '')}–{formatYear(theater.to, '')} · {flow ? '흐름 보기' : '전선 보기'}
            </text>
          </g>
        );
      })}
    </g>
  );
}
