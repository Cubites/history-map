import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { StaticData } from '../data/staticData.ts';
import { entryFront, majorWars, WORLD_SCALE_WARS, type WarTheater } from '../lib/wars.ts';
import { formatYear } from '../lib/year.ts';
import type { WarIndexEntry } from '../schema/index.ts';
import { REGION_FILTER_INFO } from '../schema/regions.ts';
import { useAppStore } from '../store/useAppStore.ts';

type Scope = 'world' | 'region' | 'country';

/** 이름 뒤 주격 조사: 끝 글자가 한글이면 받침으로 '이'/'가', 아니면 '이(가)' */
function subjectParticle(name: string): string {
  const code = name.charCodeAt(name.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return '이(가)';
  return code % 28 === 0 ? '가' : '이';
}
const SCOPE_WORD: Record<Scope, string> = { world: '세계', region: '권역', country: '나라' };

/** 범위 아이콘(2026-12-09): 세계는 지구, 권역은 지도, 나라는 그 나라 지도 색으로 칠한 깃발. 글자와 같은 크기(18px) */
function ScopeIcon({ scope, color }: { scope: Scope; color?: string }) {
  return (
    <svg className="major-events-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {scope === 'world' && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M3.6 9h16.8M3.6 15h16.8M11.5 3a17 17 0 0 0 0 18M12.5 3a17 17 0 0 1 0 18" />
        </>
      )}
      {scope === 'region' && <path d="M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3V7zM9 4v13M15 7v13" />}
      {scope === 'country' && (
        <>
          <path d="M5 5a5 5 0 0 1 7 0a5 5 0 0 0 7 0v9a5 5 0 0 1-7 0a5 5 0 0 0-7 0V5z" fill={color ?? 'none'} />
          <path d="M5 21v-7" />
        </>
      )}
    </svg>
  );
}

/**
 * 지도 왼쪽 위 대사건 단추와 그 아래 목록 (2026-10-27 "주요 사건"으로 만듦, 2026-11-22 이름을 "주요 전쟁"으로, 2026-12-09 "전쟁사"로,
 * 2026-12-12 흐름 보기 사건(십자군 원정 등)도 담으므로 "대사건"으로(운영자 결정), DESIGN.md §4.5).
 * 2026-12-09(운영자 지시): 단추 글자가 목록의 범위를 알린다 — 세계를 보면 "세계 전쟁사"(지구), 권역을 보면 "권역 전쟁사"(지도),
 * 나라를 고르면 "나라 전쟁사"(그 나라 색 깃발). 범위가 바뀌어도 단추 폭은 같다. 권역을 볼 때 목록은 '세계 규모'와 그 권역 두 칸으로 나누고,
 * 맨 위 안내 한 줄과 줄마다 장면 수로 "고르면 시간 순으로 장면을 넘겨 본다"를 알린다.
 * 목록은 전쟁 보기가 있는 전쟁이다. 어떤 전쟁을 넣는지는 lib/wars.ts의 majorWars(권역·고른 나라에 따름).
 * 누르면 그 전쟁의 전쟁 보기를 연다. 같은 전쟁이 지도에도 아이콘으로 뜬다(그 해에 진행 중일 때, WarMarkerLayer.tsx).
 */
/** 줄에 적을 장면 수: 목록에서 들어갈 수 있는 전역(hideMarker가 아닌 것)의 장면을 모두 더한다(2026-12-11, 전에는 첫 전역만 셈) */
const sceneCount = (war: WarIndexEntry) => war.theaters.filter((t) => !t.hideMarker).reduce((n, t) => n + t.snapshots.length, 0);

export function MajorEvents({ data }: { data: StaticData }) {
  const year = useAppStore((s) => s.year);
  const regionFilter = useAppStore((s) => s.regionFilter);
  const selectedId = useAppStore((s) => s.selectedId);
  const enterWar = useAppStore((s) => s.enterWar);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  const items = useMemo(() => majorWars(data.wars, regionFilter, selectedId), [data.wars, regionFilter, selectedId]);

  // 범위: 나라를 골랐으면 나라, 아니면 세계(권역 '전체')·권역. 목록 기준(majorWars)과 같은 갈래
  const scope: Scope = selectedId ? 'country' : regionFilter === 'all' ? 'world' : 'region';
  const selected = selectedId ? data.entities.get(selectedId) : undefined;
  const scopeName = scope === 'country' ? (selected?.names.ko ?? '고른 나라') : REGION_FILTER_INFO[regionFilter].label;
  const label = `${SCOPE_WORD[scope]} 대사건`;
  const hint = scope === 'world' ? '세계 규모 사건' : scope === 'region' ? `세계 규모 사건과 ${scopeName}의 사건` : `${scopeName}${subjectParticle(scopeName)} 얽힌 사건`;
  // 권역을 볼 때는 '세계 규모'와 그 권역 두 칸으로 나눈다(빈 칸은 뺀다). 세계를 보거나 나라를 고르면 한 칸
  const groups: { title: string | null; items: WarTheater[] }[] = useMemo(() => {
    if (scope !== 'region') return [{ title: null, items }];
    return [
      { title: '세계 규모', items: items.filter((x) => WORLD_SCALE_WARS.has(x.war.id)) },
      { title: REGION_FILTER_INFO[regionFilter].short, items: items.filter((x) => !WORLD_SCALE_WARS.has(x.war.id)) },
    ].filter((g) => g.items.length > 0);
  }, [scope, items, regionFilter]);

  // 목록은 단추 아래에 떠서(absolute) 오른쪽의 화살표 뜻을 밀지 않고 덮는다(2026-10-28).
  // 높이(2026-12-04 운영자 지시): 4.5줄까지만 보이고 넘치면 스크롤한다. 지도를 너무 가리지 않으면서, 다섯째 줄이 반만 보여 "더 있음"이 드러나게.
  // 이름이 길어 두 줄로 꺾인 줄도 있으므로 실제 줄 높이를 재서 앞 네 줄 + 다섯째 줄의 절반으로 잡는다. 지도 아래 끝을 넘지는 않는다
  const listRef = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    const list = listRef.current;
    const map = list?.closest('.app-main');
    if (!open || !list || !map) return;
    const fit = () => {
      list.style.maxHeight = '';
      // 휴대폰은 지도가 나라 정보 판 뒤까지 깔리므로 판이 가리는 높이(--sheet-cover, useBottomSheet.ts)만큼 더 띄운다
      const cover = document.querySelector('.panel.sheet') ? parseFloat(getComputedStyle(map).getPropertyValue('--sheet-cover')) || 0 : 0;
      const bottomGap = 12 + cover;
      const toMapBottom = Math.max(120, Math.round(map.getBoundingClientRect().bottom - list.getBoundingClientRect().top - bottomGap));
      // 2026-12-09: 안내 줄·칸 제목은 세지 않고 전쟁 줄만 센다(그 위의 안내 줄·칸 제목 높이는 함께 보인다).
      // offsetTop은 목록의 안쪽(테두리 안) 기준이라 위 테두리만 더한다
      const rows = [...list.querySelectorAll<HTMLElement>(':scope > li')].filter((li) => li.querySelector('button'));
      let rowsHeight = Infinity;
      if (rows.length > 4) {
        rowsHeight = parseFloat(getComputedStyle(list).borderTopWidth) + rows[4].offsetTop + rows[4].offsetHeight / 2;
      }
      list.style.maxHeight = `${Math.round(Math.min(toMapBottom, rowsHeight))}px`;
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [open, items]);

  // 목록 밖을 누르면 닫는다. 지도 위의 다른 단추·연도 막대는 누름이 밖으로 퍼지지 않게 막으므로(.map-ui의 stopPropagation)
  // 퍼지기 전 단계(capture)에서 듣는다(2026-11-27: 다른 단추를 누르거나 연도 막대를 끌어도 닫히게)
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close, true);
    return () => document.removeEventListener('pointerdown', close, true);
  }, [open]);

  return (
    <div ref={boxRef} className="major-events map-ui" onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>
      <button
        type="button"
        className="major-events-toggle"
        aria-expanded={open}
        aria-controls="major-events-list"
        aria-label={`${label}: ${hint}을 골라 시간 순으로 보기`}
        title={`${label}: ${hint}을 골라 시간 순으로 보기`}
        onClick={() => setOpen((v) => !v)}
      >
        {/* 바탕 전용 칸(2026-11-27, styles.css .ui-bg): 바탕색을 단추가 아니라 이 칸이 갖는다 */}
        <span className="ui-bg" aria-hidden="true" />
        <ScopeIcon scope={scope} color={selected?.color} />
        {/* 좁은 휴대폰(폭 374px 이하)은 범위 낱말을 숨기고 아이콘으로만 범위를 알린다(styles.css .major-events-scope) */}
        <span className="major-events-scope">{SCOPE_WORD[scope]}</span>
        대사건
      </button>
      {open && (
        <ul ref={listRef} id="major-events-list" className="major-events-list">
          {items.length === 0 ? (
            <li className="major-events-empty">{selectedId ? '이 나라가 얽힌 대사건이 없습니다' : '이 권역의 대사건이 없습니다'}</li>
          ) : (
            <li className="major-events-hint">
              <span className="major-events-steps" aria-hidden="true">
                <i />
                <b />
                <i />
                <b />
                <i />
              </span>
              고르면 장면마다 지도로 따라갑니다
            </li>
          )}
          {groups.flatMap((g) => [
            ...(g.title
              ? [
                  <li key={`g:${g.title}`} className="major-events-group">
                    {g.title}
                  </li>,
                ]
              : []),
            ...g.items.map(({ war, theater }) => (
              <li key={war.id}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    const front = entryFront(theater, year);
                    enterWar(war.id, theater.id, front.year, front.date);
                  }}
                >
                  <span className="major-events-name">{war.name}</span>
                  <span className="major-events-years">
                    {/* 흐름 보기(2026-12-12, 예: 십자군 원정)는 앞에 '흐름'을 붙여 전쟁과 나눈다 */}
                    {war.kind === 'flow' && '흐름 · '}장면 {sceneCount(war)} · {war.from === war.to ? formatYear(war.from, '') : `${formatYear(war.from, '')}–${formatYear(war.to, '')}`}
                  </span>
                </button>
              </li>
            )),
          ])}
        </ul>
      )}
    </div>
  );
}
