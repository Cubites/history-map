import { create } from 'zustand';
import { parseRegionFilter, type RegionFilter } from '../schema/regions.ts';

/** 첫 화면 연도: 삼국 항쟁이 한창인 640년대 */
const DEFAULT_YEAR = 640;

/** 지도 화면: 사건 지도 또는 국가유산 화면 */
export type MapMode = 'events' | 'heritage';
/** 국가유산 모드에서 나라를 고르지 않았을 때 정보창의 탭 (노션 2.1.1 "나라를 고르지 않았을 때의 정보창") */
export type HeritageTab = 'countries' | 'heritage' | 'life';
/** 국가유산 탭 맨 위의 필터: 전체 / 만든 나라 있음 / 만든 나라 없음(2026-12-04 운영자 결정 — 전에는 '나라 없는 유산' 탭을 따로 두었음) */
export type HeritageMakerFilter = 'all' | 'made' | 'none';

interface AppState {
  year: number;
  /**
   * 사건 목록을 고르는 기준 연도. null이면 year를 따른다(2026-10-13).
   * 패널에서 사건을 눌러 지도를 그 사건의 해로 옮길 때는 목록을 누르기 전 구간에 붙잡아 둔다(holdList).
   * 그러지 않으면 구간이 바뀌어 누른 사건 위에 앞 구간 사건이 갑자기 끼어든다. 사용자가 연표·검색 등으로 직접 옮기면 풀린다
   */
  listYear: number | null;
  selectedId: string | null;
  hoveredEventId: string | null;
  /** 나라를 고르지 않았을 때 패널 나라 목록(CountryList)에서 마우스를 올린 나라. 지도에 그 영토의 hover 테두리를 그린다(2026-10-28) */
  listHoverId: string | null;
  /**
   * 눌러서 고정한 사건 (2026-10-05). 마우스가 떠나도 화살표를 계속 보여 주고, 그 사건을 다시 누르거나 사건 밖을 클릭하면 풀린다(지도를 끌거나 확대할 때는 그대로, 2026-10-09).
   * 화살표는 마우스를 올린 사건(hoveredEventId)이 있으면 그것을, 없으면 고정한 사건을 그린다(activeEventId)
   */
  pinnedEventId: string | null;
  /** 지도의 전투 표시로 고른 사건. 패널에서 그 사건으로 스크롤하고 강조한다 */
  focusedEventId: string | null;
  showAllEvents: boolean;
  /**
   * 전쟁 보기 (DESIGN.md §4.5). 사용자가 지도 표시·패널에서 전쟁을 골랐을 때만 켜진다.
   * 연도만 바꿔서는 켜지지 않는다 (같은 해에 전쟁이 여럿일 수 있으므로).
   */
  warId: string | null;
  /** 전쟁 보기의 전역. null이면 그 해에 진행 중인 첫 전역 */
  theaterId: string | null;
  /** 전쟁 보기에서 고른 전선 날짜 (YYYY-MM-DD). null이면 그 해의 기본 전선 */
  frontDate: string | null;
  /** 전쟁 보기를 닫을 때 돌아갈 연도 */
  returnYear: number | null;
  /**
   * 권역 필터 (DESIGN.md §6.4.2). 시간 막대의 사건 눈금, 지도의 전투·전쟁 표시를 그 권역 것만 보여 주고 검색은 그 권역을 먼저 보여 준다.
   * 영토 그리기와 고른 나라의 사건 패널에는 걸리지 않는다
   */
  regionFilter: RegionFilter;
  /** 권역 단추를 누른 횟수. 누를 때마다(이미 고른 권역을 다시 눌러도) 지도를 그 권역 범위로 한 번 옮긴다 */
  regionFocus: number;
  /**
   * 검색에서 나라·사건을 골랐을 때 지도를 그 나라 영토로 옮겨 달라는 요청 (2026-11-11).
   * n은 요청할 때마다 늘어, 같은 나라를 다시 골라도 다시 옮긴다. 영토는 그때의 연도(year)로 찾는다.
   * 주소에 나라(entity)가 있으면 처음부터 n=1로 두어 첫 화면을 그 나라로 맞춘다(바로 가기 링크)
   */
  mapFocus: { entityId: string; n: number } | null;
  /**
   * 지도 화면 (2026-12-03, 사본 시험). 'events'는 지금의 사건 지도, 'heritage'는 국가유산 화면(노션 「전세계 사료 추가」 2.1 "국가유산만 보는 기능").
   * 지도 위 가운데 토글(map/ModeToggle.tsx)로 오간다. 주소에는 heritage일 때만 mode=heritage로 적는다
   */
  mapMode: MapMode;
  setMapMode: (mode: MapMode) => void;
  /**
   * 국가유산 모드로 들어간다. 해와 지도 자리는 사건 모드에서 보던 그대로 둔다
   * (2026-12-04 운영자 지시 — 처음에는 현대 지도로 옮기고 나올 때 들어가기 전 해로 돌아갔으나 바꿈)
   */
  enterHeritage: () => void;
  /**
   * 사건 모드로 돌아간다. 해와 지도 자리는 그대로 두되, 선사 단계(사건 모드의 막대 왼쪽 끝 startYear보다 앞)에 있었으면
   * 사건 모드에서 고를 수 있는 가장 옛 해(startYear, 기원전 2333년)로 옮긴다(2026-12-04 운영자 지시)
   */
  exitHeritage: (startYear: number) => void;
  /** 국가유산 모드 정보창의 탭(나라를 고르지 않았을 때). 처음은 '국가유산' */
  heritageTab: HeritageTab;
  /** 탭을 바꾸면 생활상 강조(lifeHighlight)는 풀린다 */
  setHeritageTab: (tab: HeritageTab) => void;
  /** 생활상 탭에서 위에 두고 강조할 블럭 id("이 무렵의 생활" 링크로 열 때 — 그 유산에 맞는 국가·지역 블럭, 노션 2.1.1) */
  lifeHighlight: string[];
  /** 생활상 탭을 열고 이 블럭들을 강조한다 */
  openLife: (ids: string[]) => void;
  /** 국가유산 탭의 필터. 처음은 '전체' */
  heritageMaker: HeritageMakerFilter;
  setHeritageMaker: (filter: HeritageMakerFilter) => void;
  /**
   * 고른(목록에서 펼친) 국가유산 id (heritage/heritage.ts의 Heritage.id — 선사 자료는 사건 id, 세계유산 시험 자료는 wh-<번호>).
   * 지도 자리 표시(다음 조각)도 이 값으로 고른 유산을 강조하면 된다. 해를 옮겨도 풀리지 않는다(누르면 그 유산의 해로 옮기므로)
   */
  heritageId: string | null;
  openHeritage: (id: string | null) => void;
  /** 지도를 이 경위도로 옮겨 달라는 요청(2026-12-04, 국가유산의 원래 자리). n은 요청할 때마다 는다(mapFocus와 같은 방식) */
  pointFocus: { at: [lon: number, lat: number]; n: number } | null;
  focusPoint: (at: [lon: number, lat: number]) => void;
  /** 지도를 이 나라의 지금 연도 영토로 옮긴다 (mapFocus) */
  focusMap: (entityId: string) => void;
  setYear: (year: number) => void;
  /** 전쟁 보기 안에서 전선 날짜를 고른다. 연도가 다르면 연도도 함께 옮긴다 */
  setFront: (year: number, date: string | null) => void;
  /** 전쟁 보기를 연다. theaterId가 없으면 그 해의 전역, date가 없으면 그 해의 기본 전선 */
  enterWar: (warId: string, theaterId: string | null, year: number, date: string | null) => void;
  /** 전쟁 보기를 닫고 들어오기 전 연도로 돌아간다 */
  exitWar: () => void;
  /** 전쟁·흐름 보기를 닫고 이 해의 평소 지도로 간다(2026-12-13, 지도 위 가운데 '이 시기로 이동' 단추 — map/WarJumpButton.tsx). 들어오기 전 해(returnYear)로 돌아가지 않는다 */
  leaveWarAt: (year: number) => void;
  select: (id: string | null) => void;
  /**
   * 나라를 고르고 지도도 그 나라의 지금 연도 영토로 옮긴다 (select + focusMap, 2026-11-11).
   * 패널의 나라 목록·나라 링크, 지도에서 나라를 누를 때 쓴다. 연도를 함께 바꾸는 곳은 같은 처리 안에서 setYear를 불러도 된다(옮길 영토는 그려질 때의 연도로 찾음)
   */
  selectFocus: (id: string) => void;
  /** 사건의 나라를 고르고 그 사건을 패널에서 보여 준다 (지도의 전투 표시를 눌렀을 때) */
  focusEvent: (entityId: string, eventId: string) => void;
  hoverEvent: (id: string | null) => void;
  hoverCountry: (id: string | null) => void;
  pinEvent: (id: string | null) => void;
  /** 사건 목록을 이 연도의 구간에 붙잡아 둔다 (listYear) */
  holdList: (year: number) => void;
  setShowAllEvents: (value: boolean) => void;
  /** 권역 필터를 고른다. 지도 이동(regionFocus)도 함께 요청한다 */
  setRegionFilter: (filter: RegionFilter) => void;
}

/**
 * 시기로 나뉜 전역을 다른 전쟁 보기로 나눈 전쟁(2026-12-11, 기간이 겹치지 않으면 다른 전쟁 보기)의 옛 공유 주소.
 * 옛 전쟁 id → 옛 전역 id → 새 전쟁 id. 전역이 없거나 모르는 전역이면 ''의 전쟁으로 연다(전역 id는 새 전쟁에서도 같음)
 */
const SPLIT_WARS: Record<string, Record<string, string>> = {
  'balkan-wars': { first: 'first-balkan-war', second: 'second-balkan-war', '': 'first-balkan-war' },
  'napoleonic-wars': { revolution: 'french-revolutionary-wars' },
  'ming-qing-transition': { liaodong: 'ming-hugeum-war', conquest: 'qing-conquest-of-china', '': 'ming-hugeum-war' },
};
/** 옛 공유 주소의 전쟁 id를 지금 id로 (나뉜 전쟁만, 나머지는 그대로) */
function currentWarId(warId: string, theaterId: string | null): string {
  const map = SPLIT_WARS[warId];
  return (map && (map[theaterId ?? ''] ?? map[''])) || warId;
}

// 화면 상태는 쿼리 문자열로만 공유한다 (DESIGN.md §13: GitHub Pages는 경로 재작성 불가).
function readUrl() {
  const params = new URLSearchParams(window.location.search);
  const year = Number(params.get('year'));
  const rawWarId = params.get('war');
  const theaterId = rawWarId ? params.get('theater') : null;
  const warId = rawWarId ? currentWarId(rawWarId, theaterId) : null;
  return {
    year: params.has('year') && Number.isInteger(year) ? year : DEFAULT_YEAR,
    selectedId: params.get('entity'),
    warId,
    theaterId,
    frontDate: warId ? params.get('front') : null,
    returnYear: null,
    // 권역 필터도 다른 화면 상태처럼 쿼리 문자열에 둔다 (전체이면 적지 않음)
    regionFilter: parseRegionFilter(params.get('region')),
    mapMode: (params.get('mode') === 'heritage' ? 'heritage' : 'events') as MapMode,
  };
}

/**
 * 바로 가기 링크로 연 사건 (2026-11-11, 패널의 링크 복사). 나라가 있을 때만 그 사건을 펼친 채(고정) 패널에서 보여 준다
 */
function readUrlEvent() {
  const params = new URLSearchParams(window.location.search);
  const eventId = params.get('entity') && !params.get('war') ? params.get('event') : null;
  return { pinnedEventId: eventId, focusedEventId: eventId };
}

/**
 * 나라(사건) 바로 가기 링크 (2026-11-11). 지금 연도에 그 나라를 고른 화면, 사건이 있으면 그 사건을 펼친 화면으로 열린다
 */
export function shareUrl(year: number, entityId: string, eventId?: string): string {
  const params = new URLSearchParams({ year: String(year), entity: entityId });
  if (eventId) params.set('event', eventId);
  return `${window.location.origin}${window.location.pathname}?${params}`;
}

/**
 * 전쟁 보기 바로 가기 링크 (2026-11-21). 그 전쟁·전역의 전쟁 보기가 열린다. 날짜(date)를 주면 그 날짜의 전선이 펼쳐진 화면
 */
export function warShareUrl(warId: string, theaterId: string, year: number, date?: string): string {
  const params = new URLSearchParams({ year: String(year), war: warId, theater: theaterId });
  if (date) params.set('front', date);
  return `${window.location.origin}${window.location.pathname}?${params}`;
}

/**
 * 국가유산 바로 가기 링크 (2026-12-10, 유산 블럭의 링크 복사). 국가유산 모드에서 그 유산을 펼친 화면으로 열린다.
 * 나라를 골라 둔 화면이면 그 나라의 유산 목록, 아니면 지금 권역의 유산 목록에서 펼친다
 */
export function heritageShareUrl(year: number, heritageId: string, entityId: string | null, regionFilter: RegionFilter): string {
  const params = new URLSearchParams({ year: String(year), mode: 'heritage' });
  if (entityId) params.set('entity', entityId);
  else if (regionFilter !== 'all') params.set('region', regionFilter);
  params.set('heritage', heritageId);
  return `${window.location.origin}${window.location.pathname}?${params}`;
}

/** 바로 가기 링크로 연 국가유산(국가유산 모드에서만). 목록의 그 줄이 처음 그려질 때 지도를 그 자리로 옮긴다(HeritagePanel HeritageItem) */
function readUrlHeritage() {
  const params = new URLSearchParams(window.location.search);
  return params.get('mode') === 'heritage' && !params.get('war') ? params.get('heritage') : null;
}
let urlHeritageId = readUrlHeritage();
/** 바로 가기 링크로 연 유산이면 true를 한 번만 돌려준다(그 뒤로는 false) */
export function takeUrlHeritage(id: string): boolean {
  if (urlHeritageId !== id) return false;
  urlHeritageId = null;
  return true;
}

const initial = readUrl();

export const useAppStore = create<AppState>((set) => ({
  ...initial,
  hoveredEventId: null,
  listHoverId: null,
  ...readUrlEvent(),
  showAllEvents: false,
  regionFocus: 0,
  mapFocus: initial.selectedId && !initial.warId ? { entityId: initial.selectedId, n: 1 } : null,
  focusMap: (entityId) => set((s) => ({ mapFocus: { entityId, n: (s.mapFocus?.n ?? 0) + 1 } })),
  listYear: null,
  setYear: (year) => set({ year, listYear: null, hoveredEventId: null, pinnedEventId: null, focusedEventId: null, frontDate: null }),
  setFront: (year, frontDate) => set({ year, frontDate, listYear: null }),
  enterWar: (warId, theaterId, year, frontDate) =>
    set((s) => ({ warId, theaterId, year, frontDate, listYear: null, hoveredEventId: null, pinnedEventId: null, returnYear: s.warId ? s.returnYear : s.year })),
  exitWar: () =>
    set((s) => ({ warId: null, theaterId: null, frontDate: null, listYear: null, hoveredEventId: null, pinnedEventId: null, year: s.returnYear ?? s.year, returnYear: null })),
  leaveWarAt: (year) =>
    set({ warId: null, theaterId: null, frontDate: null, listYear: null, hoveredEventId: null, pinnedEventId: null, year, returnYear: null }),
  select: (selectedId) => set({ selectedId, listYear: null, hoveredEventId: null, listHoverId: null, pinnedEventId: null, focusedEventId: null, showAllEvents: false }),
  selectFocus: (selectedId) =>
    set((s) => ({
      selectedId,
      listYear: null,
      hoveredEventId: null,
      listHoverId: null,
      pinnedEventId: null,
      focusedEventId: null,
      showAllEvents: false,
      mapFocus: { entityId: selectedId, n: (s.mapFocus?.n ?? 0) + 1 },
    })),
  focusEvent: (selectedId, eventId) => set({ selectedId, listYear: null, hoveredEventId: null, pinnedEventId: eventId, focusedEventId: eventId, showAllEvents: false }),
  hoverEvent: (hoveredEventId) => set({ hoveredEventId }),
  hoverCountry: (listHoverId) => set({ listHoverId }),
  pinEvent: (pinnedEventId) => set({ pinnedEventId }),
  holdList: (listYear) => set({ listYear }),
  setShowAllEvents: (showAllEvents) => set({ showAllEvents }),
  setRegionFilter: (regionFilter) => set((s) => ({ regionFilter, regionFocus: s.regionFocus + 1 })),
  setMapMode: (mapMode) => set({ mapMode }),
  enterHeritage: () =>
    set((s) =>
      s.mapMode === 'heritage'
        ? {}
        : {
            mapMode: 'heritage',
            listYear: null,
            hoveredEventId: null,
            pinnedEventId: null,
            focusedEventId: null,
            frontDate: null,
            heritageTab: 'heritage',
            lifeHighlight: [],
            heritageMaker: 'all',
            heritageId: null,
          },
    ),
  exitHeritage: (startYear) =>
    set((s) => ({
      mapMode: 'events',
      year: Math.max(s.year, startYear),
      listYear: null,
      hoveredEventId: null,
      pinnedEventId: null,
      focusedEventId: null,
      frontDate: null,
      heritageId: null,
    })),
  heritageTab: 'heritage',
  setHeritageTab: (heritageTab) => set({ heritageTab, lifeHighlight: [] }),
  lifeHighlight: [],
  openLife: (lifeHighlight) => set({ heritageTab: 'life', lifeHighlight }),
  heritageMaker: 'all',
  setHeritageMaker: (heritageMaker) => set({ heritageMaker }),
  heritageId: readUrlHeritage(),
  openHeritage: (heritageId) => set({ heritageId }),
  pointFocus: null,
  focusPoint: (at) => set((s) => ({ pointFocus: { at, n: (s.pointFocus?.n ?? 0) + 1 } })),
}));

/** 화살표를 그릴 사건: 마우스를 올린 사건, 없으면 눌러서 고정한 사건 */
export const activeEventId = (s: AppState) => s.hoveredEventId ?? s.pinnedEventId;

useAppStore.subscribe((state, prev) => {
  if (
    state.year === prev.year &&
    state.selectedId === prev.selectedId &&
    state.frontDate === prev.frontDate &&
    state.warId === prev.warId &&
    state.theaterId === prev.theaterId &&
    state.regionFilter === prev.regionFilter &&
    state.pinnedEventId === prev.pinnedEventId &&
    state.mapMode === prev.mapMode &&
    state.heritageId === prev.heritageId
  )
    return;
  const params = new URLSearchParams(window.location.search);
  params.set('year', String(state.year));
  if (state.selectedId) params.set('entity', state.selectedId);
  else params.delete('entity');
  if (state.warId) params.set('war', state.warId);
  else params.delete('war');
  if (state.warId && state.theaterId) params.set('theater', state.theaterId);
  else params.delete('theater');
  if (state.warId && state.frontDate) params.set('front', state.frontDate);
  else params.delete('front');
  if (state.regionFilter !== 'all') params.set('region', state.regionFilter);
  else params.delete('region');
  if (state.mapMode === 'heritage') params.set('mode', 'heritage');
  else params.delete('mode');
  // 펼친(고정한) 사건도 적어 둔다. 나라를 고른 평소 화면에서만(바로 가기 링크와 같은 모양)
  if (state.selectedId && !state.warId && state.pinnedEventId) params.set('event', state.pinnedEventId);
  else params.delete('event');
  // 펼친 국가유산도 적어 둔다(국가유산 모드에서만, 바로 가기 링크와 같은 모양, 2026-12-10)
  if (state.mapMode === 'heritage' && !state.warId && state.heritageId) params.set('heritage', state.heritageId);
  else params.delete('heritage');
  // state는 그대로 둔다: 미니게임이 뒤로 가기 단계를 여기에 적어 둔다(minigame/MiniGame.tsx, 2026-11-29)
  window.history.replaceState(window.history.state, '', `${window.location.pathname}?${params}`);
});
