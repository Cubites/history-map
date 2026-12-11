import { useEffect, useMemo, useRef, useState } from 'react';
import { claimantsAt, claimedRegionsAt, occupierAt, overlordAt, type StaticData } from '../data/staticData.ts';
import { eventYearFor, formatEventYears, inDecade, isRelic, linkDirection, sortRelics } from '../lib/events.ts';
import { activeWarView, formatFrontDate, yearOfFrontDate } from '../lib/wars.ts';
import { useMediaQuery } from '../lib/useMediaQuery.ts';
import { formatDecade, formatRange, formatYear, isAlive, prehistoryStage } from '../lib/year.ts';
import type { HistoryEvent } from '../schema/index.ts';
import { REGION_FILTER_INFO, inRegionFilter } from '../schema/regions.ts';
import { shareUrl, useAppStore } from '../store/useAppStore.ts';
import { CopyLink } from './CopyLink.tsx';
import { Collapse, afterCollapseMoves } from './Collapse.tsx';
import { isBlockToggleClick, noteBlockPointerDown } from './blockClick.ts';
import { ABOUT_LIST_MIN, Sentences, splitSentences } from './aboutText.tsx';
import { CountryList } from './CountryList.tsx';
import { CountryHeritage, HeritageBrowser } from '../heritage/HeritagePanel.tsx';
import { byLifeOrder, lifeShownAt, useLife } from '../heritage/life.ts';
import { EntityTabs } from './EntityTabs.tsx';
import { PaintCanvas } from '../lib/PaintCanvas.tsx';
import { useApart } from '../lib/apartColor.ts';
import { scrollUnderHeader } from './scrollUnderHeader.ts';
import { useBottomSheet } from './useBottomSheet.ts';
import { WarPanel } from './WarPanel.tsx';

/** 고정한 사건을 풀 때 클릭으로 칠 움직임 한도(px). 지도의 끌기 판정(WorldMap의 d3-zoom clickDistance)과 같다 */
const CLICK_DISTANCE = 4;

export function EventPanel({ data }: { data: StaticData }) {
  // 색 네모는 지도와 같은 색으로(바탕과 비슷한 색은 밝기만 띄움, lib/apartColor)
  const apart = useApart();
  const year = useAppStore((s) => s.year);
  // 선사 단계의 '시대 특징'은 생활상 블럭(heritage/life.ts)을 쓴다 — 선사 단계에 있을 때만 불러온다
  const life = useLife(year < data.timeline.range[0]);
  // 사건 목록은 목록 기준 연도로 고른다. 사건을 눌러 지도를 옮겨도 목록이 바뀌지 않게 (listYear)
  const listYear = useAppStore((s) => s.listYear ?? s.year);
  const selectedId = useAppStore((s) => s.selectedId);
  const regionFilter = useAppStore((s) => s.regionFilter);
  const showAll = useAppStore((s) => s.showAllEvents);
  const setShowAll = useAppStore((s) => s.setShowAllEvents);
  const setYear = useAppStore((s) => s.setYear);
  const focusEvent = useAppStore((s) => s.focusEvent);
  const select = useAppStore((s) => s.select);
  // 패널의 나라 링크(귀속 논쟁·후계 국가)를 누르면 그 나라를 고르고 지도도 그 나라로 옮긴다 (2026-11-11)
  const selectFocus = useAppStore((s) => s.selectFocus);
  const exitWar = useAppStore((s) => s.exitWar);
  // 눌러서 고정한 사건은 사건 밖(지도·패널의 다른 곳 등)을 '클릭'하면 풀린다. 다른 사건을 누르면 그 사건으로 바뀐다 (EventItem)
  // 지도를 끌어 옮기거나 두 손가락으로 확대·축소할 때는 풀리지 않는다(2026-10-09): 누른 자리에서 CLICK_DISTANCE 넘게 움직였거나,
  // 다른 포인터가 함께 눌렸거나, 브라우저가 스크롤로 가져가면(pointercancel) 클릭으로 치지 않는다
  const pinned = useAppStore((s) => s.pinnedEventId);
  const pinEvent = useAppStore((s) => s.pinEvent);
  useEffect(() => {
    if (!pinned) return;
    const downs = new Map<number, { x: number; y: number; outside: boolean; moved: boolean }>();
    const onPointerDown = (e: PointerEvent) => {
      // 이미 눌린 포인터가 있으면(두 손가락 확대 등) 모두 클릭이 아니다
      const multi = downs.size > 0;
      for (const d of downs.values()) d.moved = true;
      // 나라 이름의 링크 복사 단추(.copy-link)를 눌러도 펼친 사건은 그대로 둔다
      const outside = !(e.target instanceof Element && e.target.closest('.event, .copy-link'));
      downs.set(e.pointerId, { x: e.clientX, y: e.clientY, outside, moved: multi });
    };
    const onPointerMove = (e: PointerEvent) => {
      const d = downs.get(e.pointerId);
      if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > CLICK_DISTANCE) d.moved = true;
    };
    const onPointerUp = (e: PointerEvent) => {
      const d = downs.get(e.pointerId);
      downs.delete(e.pointerId);
      if (!d || d.moved || !d.outside) return;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > CLICK_DISTANCE) return;
      pinEvent(null);
    };
    const onPointerCancel = (e: PointerEvent) => {
      downs.delete(e.pointerId);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', onPointerUp);
    document.addEventListener('pointercancel', onPointerCancel);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointercancel', onPointerCancel);
    };
  }, [pinned, pinEvent]);

  // 전쟁 보기 중에는 이 패널이 나라 정보 대신 전쟁 정보를 보여 준다(2026-11-21, WarPanel). 고른 나라는 그대로 남아 닫으면 다시 나온다
  const warId = useAppStore((s) => s.warId);
  const theaterId = useAppStore((s) => s.theaterId);
  const warView = useMemo(() => activeWarView(data.wars, warId, theaterId, year), [data.wars, warId, theaterId, year]);
  const inWar = !!warView;
  const heritageMode = useAppStore((s) => s.mapMode === 'heritage');

  // Esc(2026-10-28, 이름 줄의 × 단추와 같음): 전쟁 보기 중이면 전쟁 보기를 닫고(2026-11-21), 아니면 나라 선택을 푼다. 글을 쓰는 칸(검색창·연도 칸)에서는 그 칸이 Esc를 쓴다
  useEffect(() => {
    if (!selectedId && !inWar) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      const t = e.target;
      if (t instanceof HTMLElement && (t.isContentEditable || t.closest('input, textarea, select'))) return;
      if (inWar) exitWar();
      else select(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [selectedId, inWar, select, exitWar]);

  // 휴대폰에서 아래 패널은 끌어 올리는 판(useBottomSheet). 전쟁 보기의 전쟁 정보도 같은 판에 담는다(2026-11-21: 높이·둥근 모서리·뒤에 비치는 지도가 나라를 골랐을 때와 같음).
  // 휴대폰에서 '국가 상세정보'(EntityTabs)나 사건을 펼치면 판을 화면 절반까지 올리고, 모두 닫으면 기본 높이로 돌린다(2026-11-11).
  // 전쟁 보기는 지도를 넓게 보도록 날짜만 옮겨서는 올리지 않고, 목록에서 날짜를 눌러 펼쳤을 때만 같은 높이로 올린다(2026-12-05, WarPanel onRaise)
  const mobile = useMediaQuery('(max-width: 768px)');
  const [detailOpen, setDetailOpen] = useState(false);
  const [warRaise, setWarRaise] = useState(false);
  // 국가유산 모드에서 유산을 펼치면(목록이나 지도 자리 표시를 눌러, 2026-12-04) 사건을 펼칠 때처럼 절반으로 올린다.
  // 나라를 고른 화면의 유산 목록에서 펼쳐도 같다(2026-12-10 운영자 지시: 사건 블럭의 판 높이 변화를 유산 블럭에도)
  const heritageOpen = useAppStore((s) => s.mapMode === 'heritage' && !!s.heritageId);
  const sheet = useBottomSheet(
    true,
    warView ? `war:${warView.war.id}/${warView.theater.id}` : selectedId,
    mobile && (inWar ? warRaise : selectedId ? detailOpen || !!pinned || heritageOpen : heritageOpen),
    inWar,
  );
  const what = inWar ? '전쟁 정보' : '나라 정보';
  // 단추를 바깥 칸으로 감싼다(2026-11-27): 판 위 끝에 붙는 자리와 바탕색은 바깥 칸이 갖는다(styles.css .sheet-handle-bar)
  const sheetHandle = (
    <div className="sheet-handle-bar">
      <button type="button" className="sheet-handle" aria-label={sheet.state === 'open' ? `${what} 내리기` : sheet.state === 'min' ? `${what} 올리기` : `${what} 펼치기`} aria-expanded={sheet.state !== 'min'} {...sheet.handleProps}>
        {/* 손잡이 막대: 모드 색을 캔버스에 칠한다(삼성 브라우저 덧칠 대응, 2026-12-05 — lib/PaintCanvas) */}
        <PaintCanvas className="sheet-handle-paint" />
      </button>
    </div>
  );

  if (warView) {
    return (
      <aside ref={sheet.ref} className="panel sheet panel-war">
        {sheetHandle}
        <WarPanel key={`${warView.war.id}/${warView.theater.id}`} data={data} warView={warView} onRaise={setWarRaise} />
      </aside>
    );
  }

  const entity = selectedId ? data.entities.get(selectedId) : undefined;
  if (!entity) {
    return (
      <aside ref={sheet.ref} className="panel sheet">
        {sheetHandle}
        {/* 구석기·신석기 단계에서는 지도 위 안내 창 대신 여기에 그 안내를 보인다(2026-11-25, 사본 시험) */}
        <p className={year < data.timeline.range[0] ? 'panel-guide prehistory' : 'panel-guide'} data-sheet-head>
          {/* 국가유산 모드의 안내(2026-12-04 운영자 지시). 선사 단계 글: 유적 점을 누르면 그 유산 줄이 펼쳐지므로(map/HeritageLayer.tsx) "그 유적의 정보"로 바꿈(같은 날 운영자 지시) */}
          {year < data.timeline.range[0]
            ? '나라가 생기기 전입니다. 유적(●)을 누르면 그 유적의 정보를 볼 수 있습니다.'
            : heritageMode
              ? '지도나 하단 목록의 항목을 선택하여 상세내용을 확인할 수 있습니다.'
              : '아래 목록 혹은 지도에서 나라를 누르면 상세 정보가 표시됩니다.'}
        </p>
        {/* 2026-10-28: 자료 범위 안내 글을 없애고 그 자리에 지금 권역의 나라 목록.
            국가유산 모드(2026-12-04)는 그 자리에 탭 셋(나라·국가유산·생활상, 국가유산 탭 맨 위에 만든 나라 필터) */}
        {heritageMode ? <HeritageBrowser data={data} /> : <CountryList data={data} />}
      </aside>
    );
  }

  // 선사 시대 항목(2026-11-25 사본 시험): 사건 목록 자리에 유물·유적을 시간 순으로 늘어놓고, 그 단계의 생활상 블럭(모든 권역)을 '시대 특징'으로 보인다
  // (전에는 사건 자료의 tags era 글 2건 — 생활상 블럭으로 나눠 옮김, 노션 2.1.2 "글의 갈래")
  // 유물·유적 목록은 고른 권역에 있는 것만 보인다(권역이 '전체'면 모두). 권역은 빌드가 붙인 units(없으면 파일의 기본 권역) — 지도의 점은 권역과 상관없이 모두 보인다
  const entityEvents = data.events.filter((e) => e.subjects.includes(entity.id));
  const relicMode = entityEvents.some(isRelic);
  const eraBlocks = relicMode ? life.filter((b) => lifeShownAt(b, year, data.timeline.range[0])).sort(byLifeOrder) : [];
  const all: HistoryEvent[] = relicMode ? sortRelics(entityEvents.filter((e) => isRelic(e) && inRegionFilter(regionFilter, e.region, e.units))) : entityEvents;
  const where = regionFilter === 'all' ? '' : `${REGION_FILTER_INFO[regionFilter].short} `;
  const current = all.filter((e) => inDecade(e, listYear));
  const shown = showAll ? all : current;
  const before = [...all].reverse().find((e) => (e.endYear ?? e.year) < listYear && !inDecade(e, listYear));
  const after = all.find((e) => e.year > listYear && !inDecade(e, listYear));
  // 앞뒤 사건으로 옮길 때 이 나라가 있던 해로 맞춘다(사건 연도에 이 나라가 없을 수 있음, eventYearFor)
  const jumpTo = (e: HistoryEvent) => setYear(eventYearFor(e, entity, e.year) ?? e.year);
  const successors = data.relations
    .filter((r) => r.type === 'successor_of' && r.object === entity.id)
    .map((r) => ({ relation: r, entity: data.entities.get(r.subject) }))
    .filter((s) => s.entity);
  const occupation = occupierAt(data.relations, entity.id, year);
  const occupier = occupation && data.entities.get(occupation.object);
  const vassalage = overlordAt(data.relations, entity.id, year);
  const overlord = vassalage && data.entities.get(vassalage.object);
  // 귀속 논쟁 (DESIGN.md §4.3): 이 지역의 후보 나라들 / 이 나라가 후보로 오른 논쟁 지역들
  const claimants = claimantsAt(data.relations, entity.id, year).flatMap((id) => data.entities.get(id) ?? []);
  const claimedRegions = claimedRegionsAt(data.relations, entity.id, year).flatMap((id) => data.entities.get(id) ?? []);
  const stripeBackground = (colors: string[]) =>
    `repeating-linear-gradient(135deg, ${colors.map((c, i) => `${c} ${i * 4}px ${(i + 1) * 4}px`).join(', ')})`;

  return (
    <aside ref={sheet.ref} className="panel sheet">
      {sheetHandle}
      {/* 이름·기간 머리는 스크롤해도 패널 위에 붙어 있다(2026-10-18). 휴대폰 접힌 판은 이 머리 높이까지(data-sheet-head) */}
      {/* 선사 단계(유적을 눌러 '선사 시대 …'를 고른 때)는 이름 한 줄뿐이라 낮다 → 나라 이름란 높이로 맞춘다(.prehistory, 2026-11-25 사본 시험) */}
      <header className={year < data.timeline.range[0] ? 'panel-header panel-header-sticky prehistory' : 'panel-header panel-header-sticky'} data-sheet-head>
        <span
          className="panel-swatch"
          style={{
            background: claimants.length
              ? stripeBackground(claimants.length > 1 ? claimants.map((c) => apart(c.color)) : [apart(claimants[0].color), 'var(--land-unassigned)'])
              : occupier
                ? `repeating-linear-gradient(135deg, ${apart(occupier.color)} 0 2px, transparent 2px 5px), ${apart(entity.color)}`
                : apart(entity.color),
            boxShadow: overlord ? `0 0 0 2px ${apart(overlord.color)}` : undefined,
          }}
        />
        <div>
          <h2>
            {/* 나라 이름을 누르면 이 나라를 고른 화면의 바로 가기 링크를 복사한다(2026-11-11, 이름 끝 복사 아이콘) */}
            <CopyLink url={() => shareUrl(useAppStore.getState().year, entity.id)} label={entity.names.ko}>
              {entity.names.ko}
            </CopyLink>
            {(entity.names.hanja ?? entity.names.native) && <span className="hanja"> {entity.names.hanja ?? entity.names.native}</span>}
          </h2>
          <div className="panel-period">{formatRange(entity.from, entity.to)}</div>
          {occupier && occupation && (
            <div className="panel-occupation">
              {occupier.names.ko}의 점령지 ({formatRange(occupation.from, occupation.to)})
            </div>
          )}
          {overlord && vassalage && (
            <div className="panel-occupation">
              {overlord.names.ko}의 간섭·종속 ({formatRange(vassalage.from, vassalage.to)})
            </div>
          )}
          {claimants.length > 0 && (
            <div className="panel-claims">
              귀속 논쟁 · 학설에 따라{' '}
              {claimants.map((c, i) => (
                <span key={c.id}>
                  {i > 0 && ' 또는 '}
                  <button type="button" className="link-button" onClick={() => selectFocus(c.id)}>
                    {c.names.ko}
                  </button>
                </span>
              ))}
              의 땅으로 봄
            </div>
          )}
          {claimedRegions.length > 0 && (
            <div className="panel-claims">
              귀속 논쟁 지역 포함:{' '}
              {claimedRegions.map((r, i) => (
                <span key={r.id}>
                  {i > 0 && ', '}
                  <button type="button" className="link-button" onClick={() => selectFocus(r.id)}>
                    {r.names.ko}
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
        {/* 나라 선택 해제(2026-10-28): 이름 줄 오른쪽 끝. 풀면 이 자리에 안내 글과 나라 목록이 나온다. PC는 Esc도 같음 */}
        <button type="button" className="panel-deselect" onClick={() => select(null)} aria-label="나라 선택 해제" title="나라 선택 해제 (Esc)">
          <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden>
            <path d="M2 2 12 12M12 2 2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </header>
      <EntityTabs
          key={entity.id}
          entity={entity}
          events={all}
          era={relicMode ? { blocks: eraBlocks } : undefined}
          successors={successors.map(({ relation, entity: next }) => ({ id: next!.id, name: next!.names.ko, from: relation.from }))}
          onEvent={(e) => {
            jumpTo(e);
            focusEvent(entity.id, e.id);
          }}
          onSuccessor={(id, from) => {
            setYear(from);
            selectFocus(id);
          }}
          onDetailOpen={setDetailOpen}
      />

      {!isAlive(entity, year) && (
        <div className="panel-absent">
          {formatYear(year)}에는 존재하지 않습니다.
          {successors.map(({ relation, entity: next }) => (
            <button
              key={next!.id}
              type="button"
              className="link-button"
              onClick={() => {
                setYear(relation.from);
                selectFocus(next!.id);
              }}
            >
              후계 국가: {next!.names.ko} ({formatYear(relation.from)}) →
            </button>
          ))}
        </div>
      )}

      {/* 2026-10-28: '이 시기의 전쟁'(고른 나라가 참전한 전쟁 목록)은 지도 왼쪽 위 "전쟁사" 목록과 겹쳐 없앰 */}
      {/* 국가유산 모드(2026-12-04): 사건 목록 대신 그 나라의 "가진(보유 중인) 국가유산" 목록. 선사 시대 항목은 지금처럼 유물·유적 목록 */}
      {heritageMode && !relicMode ? (
        <CountryHeritage key={`heritage:${entity.id}`} data={data} entity={entity} />
      ) : (
      <>
      <div className="panel-section-title">
        {relicMode ? (
          <h3>
            {where}{showAll ? '전체 유물·유적' : listYear < data.timeline.range[0] ? `${prehistoryStage(listYear).name} 유물·유적` : '유물·유적'} <span className="country-list-count">{shown.length}</span>
          </h3>
        ) : (
          <h3>{showAll ? '전체 사건' : listYear < data.timeline.range[0] ? `${prehistoryStage(listYear).name}` : `${formatDecade(listYear)} 사건`}</h3>
        )}
        {all.length > 0 && (
          <button type="button" className="link-button" onClick={() => setShowAll(!showAll)}>
            {relicMode ? (showAll ? '이 단계만 보기' : `전체 보기 (${all.length})`) : showAll ? '현재 구간만 보기' : `전체 사건 보기 (${all.length})`}
          </button>
        )}
      </div>


      {shown.length === 0 ? (
        <div className="panel-empty">
          <p>{relicMode ? (regionFilter === 'all' ? '이 단계에 등록된 유물·유적이 없습니다.' : `${REGION_FILTER_INFO[regionFilter].label} 권역에는 이 단계에 등록된 유물·유적이 없습니다.`) : '이 구간에 등록된 사건이 없습니다.'}</p>
          <div className="panel-jump">
            {!relicMode && before && (
              <button type="button" className="link-button" onClick={() => jumpTo(before)}>
                ← {formatEventYears(before)} {before.title.ko}
              </button>
            )}
            {!relicMode && after && (
              <button type="button" className="link-button" onClick={() => jumpTo(after)}>
                {formatEventYears(after)} {after.title.ko} →
              </button>
            )}
          </div>
        </div>
      ) : (
        <ol className="event-list">
          {shown.map((event) => (
            <EventItem key={event.id} event={event} data={data} selectedId={entity.id} highlight={showAll && inDecade(event, listYear)} />
          ))}
        </ol>
      )}
      </>
      )}
    </aside>
  );
}

function EventItem({ event, data, selectedId, highlight }: { event: HistoryEvent; data: StaticData; selectedId: string; highlight: boolean }) {
  const hoverEvent = useAppStore((s) => s.hoverEvent);
  const pinEvent = useAppStore((s) => s.pinEvent);
  const holdList = useAppStore((s) => s.holdList);
  const hovered = useAppStore((s) => s.hoveredEventId === event.id);
  const pinned = useAppStore((s) => s.pinnedEventId === event.id);
  const focused = useAppStore((s) => s.focusedEventId === event.id);
  const itemRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const item = itemRef.current;
    if (!item || !(focused || pinned)) return;
    // 이름·기간 머리가 붙어 있는 패널이면(2026-10-18), 누르거나 지도·검색에서 고른 사건의 윗변을
    // 머리 바로 아래(사건 사이 간격만큼 띄움)에 맞춘다. 그만큼 내릴 수 없으면 맨 아래까지만 내린다 (scrollUnderHeader)
    if (!scrollUnderHeader(item) && focused) item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    // 펼침 움직임(이 사건, 함께 접히는 위 사건)이 끝나면 한 번 더 맞춘다: 움직이는 동안 위치와 내릴 수 있는 거리가 바뀐다(2026-12-10)
    const panel = item.closest<HTMLElement>('.panel');
    if (!pinned || !panel) return;
    return afterCollapseMoves(panel, () => {
      if (item.isConnected && useAppStore.getState().pinnedEventId === event.id) scrollUnderHeader(item);
    });
  }, [focused, pinned, event.id]);
  // 펼친 사건을 접으면(다시 누르거나 사건 밖을 눌러서) 그 사건을 머리 바로 아래에 둔다. 아래에 사건이 적어 그만큼 내릴 수 없으면 맨 아래까지(scrollUnderHeader) (2026-11-22).
  // 휴대폰은 판이 절반에서 접힘으로 내려온 뒤의 높이로 계산해야 맨 아래가 맞으므로, 바로 한 번 맞추고 판의 높이 움직임이 끝나면(transitionend) 한 번 더 맞춘다
  // (움직임 시간에 기대지 않는다: 창이 뒤에 있으면 훨씬 늦게 끝난다). 다른 사건을 눌러 옮겨 간 것이면 하지 않는다
  const wasPinned = useRef(pinned);
  useEffect(() => {
    const folded = wasPinned.current && !pinned;
    wasPinned.current = pinned;
    const panel = itemRef.current?.closest<HTMLElement>('.panel');
    if (!folded || !panel) return;
    const place = () => {
      const item = itemRef.current;
      if (item?.isConnected && !useAppStore.getState().pinnedEventId) scrollUnderHeader(item);
    };
    const onEnd = (e: TransitionEvent) => {
      if (e.target === panel && e.propertyName === 'height') place();
    };
    const first = setTimeout(place, 60);
    panel.addEventListener('transitionend', onEnd);
    const stop = setTimeout(() => panel.removeEventListener('transitionend', onEnd), 3000);
    // 접힘 움직임이 끝나 내용이 줄어든 뒤에도 맞춘다(2026-12-10)
    const stopCollapse = afterCollapseMoves(panel, place);
    return () => {
      clearTimeout(first);
      clearTimeout(stop);
      panel.removeEventListener('transitionend', onEnd);
      stopCollapse();
    };
  }, [pinned]);
  const setYear = useAppStore((s) => s.setYear);
  const setFront = useAppStore((s) => s.setFront);
  const enterWar = useAppStore((s) => s.enterWar);
  const warId = useAppStore((s) => s.warId);
  const name = (id: string) => data.entities.get(id)?.names.ko ?? id;
  const war = event.front && data.wars.find((w) => w.id === event.front!.war);
  const theaterId = useAppStore((s) => s.theaterId);
  const openFront = () => event.front && enterWar(event.front.war, event.front.theater ?? null, yearOfFrontDate(event.front.date), event.front.date);
  // 지금 보고 있는 전역의 사건인가 (전역을 적지 않은 사건은 첫 전역)
  const inCurrentView = !!event.front && event.front.war === warId && (event.front.theater ?? war?.theaters[0].id) === (theaterId ?? war?.theaters[0].id);
  const activate = () => {
    // 이미 고정한 사건을 다시 누르면 고정을 푼다. 연도 이동(setYear 등)이 고정을 지우므로 누르기 전 상태를 먼저 본다
    const before = useAppStore.getState();
    const wasPinned = before.pinnedEventId === event.id;
    // 지도는 사건의 해로 옮기되 목록은 누르기 전 구간에 둔다. 구간이 바뀌면 누른 사건 위에 앞 구간 사건이 끼어들어 목록이 밀린다 (listYear)
    const listYear = before.listYear ?? before.year;
    // 전쟁 보기 중이면 그 전쟁의 사건은 그 날짜의 전선으로 옮긴다 (DESIGN.md §4.5)
    if (event.front && inCurrentView) setFront(yearOfFrontDate(event.front.date), event.front.date);
    else if (event.front && event.front.war === warId) openFront();
    // 유물·유적은 지금 단계에서 보이는 것이면 연도를 옮기지 않는다(두 단계에 걸친 것을 눌러도 단계가 바뀌지 않게, 2026-11-25 사본 시험)
    else if (isRelic(event) && inDecade(event, before.year)) hoverEvent(event.id);
    else {
      // 선택한 나라가 사건 연도에 없으면(사건 기간 중에 생긴 나라) 그 나라가 있던 해로 맞춘다 (eventYearFor)
      const entity = data.entities.get(selectedId);
      setYear((entity && eventYearFor(event, entity, event.year)) ?? event.year);
    }
    // 누르면 화살표를 고정한다(터치 화면에는 hover가 없음). 다시 누르면 마우스가 위에 있어도 화살표를 지운다
    if (wasPinned) {
      pinEvent(null);
      hoverEvent(null);
    } else pinEvent(event.id);
    holdList(listYear);
  };

  // 평소에는 기간과 제목만 보이고, 눌러서 고정한 사건만 자세한 내용을 펼친다(2026-10-13). 마우스를 올리기만 해서는 펼치지 않는다
  // (펼쳐질 때마다 아래 사건이 밀려 목록이 출렁이고, 터치 화면에는 hover가 없음). 사건 밖을 클릭해 고정이 풀리면 접힌다
  const expanded = pinned;

  return (
    <li
      ref={itemRef}
      aria-expanded={expanded}
      className={['event', (hovered || pinned || focused) && 'event-hovered', pinned && 'event-pinned', highlight && 'event-current', war && 'event-war', isRelic(event) && 'event-relic'].filter(Boolean).join(' ')}
      onMouseEnter={() => hoverEvent(event.id)}
      onMouseLeave={() => hoverEvent(null)}
      onFocus={() => hoverEvent(event.id)}
      onBlur={() => hoverEvent(null)}
      // 블럭 안의 링크·단추를 누르거나 글을 끌어 고른 것은 펼침·접힘으로 치지 않는다(2026-12-10, blockClick.ts)
      onPointerDown={noteBlockPointerDown}
      onClick={(e) => isBlockToggleClick(e) && activate()}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        activate();
      }}
      tabIndex={0}
    >
      <div className="event-head">
        {/* 유물·유적(2026-11-25 사본 시험): year가 단계의 해라 연대 글(dateLabel)을 대신 보이고, 한국 것은 그 앞에 시기(period)를 붙인다. 둘 다 없으면 이름만 */}
        {isRelic(event) ? (
          (event.period || event.dateLabel) && (
            <span className="event-year">
              {event.period && <span className="event-period">{event.period}</span>}
              {event.dateLabel}
            </span>
          )
        ) : (
          <span className="event-year">{formatEventYears(event)}</span>
        )}
        {/* 전쟁 보기에 이어진 사건(2026-11-22): 블럭 왼쪽 붉은 세로 띠(.event-war)와 제목 앞 칼 아이콘(지도의 전쟁 아이콘과 같은 모양). 아이콘을 누르면 그 날짜의 전쟁 보기로 간다 */}
        {war && (
          <button
            type="button"
            className="event-war-icon"
            aria-label={`${war.name} 전쟁 보기`}
            title={`${war.name} 전쟁 보기`}
            onClick={(e) => {
              e.stopPropagation();
              openFront();
            }}
          >
            <svg viewBox="-9 -9 18 18" width="15" height="15" aria-hidden>
              <path d="M-6,-6 L6,6 M6,-6 L-6,6 M-7,2 L-2,7 M7,2 L2,7" />
            </svg>
          </button>
        )}
        {/* 펼친 사건만 제목 끝에 복사 아이콘(2026-11-11). 펼친 채 제목을 누르면 이 나라·이 사건 화면의 바로 가기 링크를 복사한다(접히지 않음) */}
        <span className="event-title">
          {expanded ? (
            <CopyLink url={() => shareUrl(useAppStore.getState().year, selectedId, event.id)} label={event.title.ko}>
              {event.title.ko}
            </CopyLink>
          ) : (
            event.title.ko
          )}
        </span>
        <span className="event-toggle" aria-hidden="true">{expanded ? '▴' : '▾'}</span>
      </div>
      <Collapse open={expanded}>
        <EventDetails event={event} war={war || undefined} inCurrentView={inCurrentView} openFront={openFront} name={name} selectedId={selectedId} />
      </Collapse>
    </li>
  );
}

function EventDetails({
  event,
  war,
  inCurrentView,
  openFront,
  name,
  selectedId,
}: {
  event: HistoryEvent;
  war: StaticData['wars'][number] | undefined;
  inCurrentView: boolean;
  openFront: () => void;
  name: (id: string) => string;
  selectedId: string;
}) {
  const sentences = splitSentences(event.summary.ko);
  return (
    <>
      {/* 3문장 넘으면 문장별 목록(나라 글과 같은 방식, 2026-10-19). 한두 문장은 그대로 문단 */}
      <Sentences sentences={sentences} className="event-summary" list={sentences.length >= ABOUT_LIST_MIN} />
      {event.links.length > 0 && (
        <ul className="event-links">
          {event.links.map((link, i) => (
            <li key={i} className={`event-link event-link-${linkDirection(link, selectedId)}`}>
              <span className="event-link-path">
                {name(link.from)} → {name(link.to)}
              </span>
              {link.note && <span className="event-link-note">{link.note}</span>}
            </li>
          ))}
        </ul>
      )}
      {event.front && war && !inCurrentView && (
        <button
          type="button"
          className="link-button event-front"
          onClick={(e) => {
            e.stopPropagation();
            openFront();
          }}
        >
          {war.name} · {formatFrontDate(event.front.date, war.calendar)} 전선 보기 →
        </button>
      )}
      <div className="event-sources">{event.sources.join(' · ')}</div>
    </>
  );
}
