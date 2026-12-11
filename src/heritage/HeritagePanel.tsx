import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import type { LoadedEntity, StaticData } from '../data/staticData.ts';
import { focusTarget } from '../lib/events.ts';
import { barEndYear, formatYear, prehistoryStage } from '../lib/year.ts';
import { REGION_FILTER_INFO } from '../schema/regions.ts';
import { heritageShareUrl, takeUrlHeritage, useAppStore, type HeritageMakerFilter, type HeritageTab } from '../store/useAppStore.ts';
import { CopyLink } from '../panel/CopyLink.tsx';
import { Collapse, afterCollapseMoves } from '../panel/Collapse.tsx';
import { isBlockToggleClick, noteBlockPointerDown } from '../panel/blockClick.ts';

/** 유산 바로 가기 링크: 지금 해·고른 나라(없으면 지금 권역)의 국가유산 모드에서 그 유산을 펼친 화면 */
const shareLink = (heritageId: string) => {
  const s = useAppStore.getState();
  return heritageShareUrl(s.year, heritageId, s.selectedId, s.regionFilter);
};
import { CountryList } from '../panel/CountryList.tsx';
import { ABOUT_LIST_MIN, Sentences, splitSentences } from '../panel/aboutText.tsx';
import { scrollToPanelTop } from '../panel/scrollUnderHeader.ts';
import {
  ATTRIBUTION_LABEL,
  KIND_LABEL,
  formatCenturyBlock,
  inMaking,
  inRegion,
  moveYearOf,
  shownAt,
  useHeritage,
  type Heritage,
  type HeritagePlace,
} from './heritage.ts';
import { LifeTab } from './LifePanel.tsx';
import { CC_BY_SA_URL } from './life.ts';

// 국가유산 모드의 정보창 (2026-12-04, 사본 시험 — 노션 「전세계 사료 추가」 2.1.1 "나라를 고르지 않았을 때의 정보창"·"목록"·"나라마다 목록 둘").
// 목록 줄은 사건 목록의 블럭 모양(styles.css .event*)을 다시 쓰고, 국가유산에만 있는 것은 .heritage*에 둔다

const TABS: [HeritageTab, string][] = [
  ['countries', '나라'],
  ['heritage', '국가유산'],
  ['life', '생활상'],
];

/**
 * 국가유산 탭의 필터(2026-12-04 운영자 결정): 탭 셋(나라·국가유산·생활상)으로 줄이고, 전에 따로 두었던 '나라 없는 유산'은 이 필터로 가른다.
 * 이름은 펼친 줄의 '만든 나라' 칸과 같은 말을 쓴다(확실·불분명처럼 판단이 든 말은 귀속 분쟁 표시와 헷갈려서 쓰지 않음)
 */
const MAKER_FILTERS: [HeritageMakerFilter, string][] = [
  ['all', '전체'],
  ['made', '만든 나라 있음'],
  ['none', '만든 나라 없음'],
];
/** 빈 목록 안내 글의 끝: 필터를 걸었으면 "국가유산 가운데 '만든 나라 없음'에 드는 것이 없습니다" */
const MAKER_EMPTY: Record<HeritageMakerFilter, string> = { all: '국가유산이', made: "국가유산 가운데 '만든 나라 있음'에 드는 것이", none: "국가유산 가운데 '만든 나라 없음'에 드는 것이" };


/** 목록 제목의 시간 글: 선사 단계면 단계 이름, 아니면 100년 구간(예: 1500–1599년) */
function spanLabel(year: number, start: number) {
  return year < start ? prehistoryStage(year).name : formatCenturyBlock(year);
}

/**
 * 나라를 고르지 않았을 때(국가유산 모드): 나라 목록 자리에 탭 셋 — 나라 / 국가유산(처음, 맨 위에 만든 나라 필터) / 생활상.
 * 권역은 지도의 권역 고르기를 따르고 '전체'면 세계 전체
 */
export function HeritageBrowser({ data }: { data: StaticData }) {
  const tab = useAppStore((s) => s.heritageTab);
  const setTab = useAppStore((s) => s.setHeritageTab);
  const year = useAppStore((s) => s.year);
  const regionFilter = useAppStore((s) => s.regionFilter);
  const maker = useAppStore((s) => s.heritageMaker);
  const setMaker = useAppStore((s) => s.setHeritageMaker);
  const all = useHeritage(data);
  const start = data.timeline.range[0];
  // 연도 막대 오른쪽 끝 해부터는 권역의 국가유산을 시기와 상관없이 모두 보인다(2026-12-06 운영자 지시). 세계 전체는 그대로 100년 구간만
  const whole = year >= barEndYear(data.timeline.range) && regionFilter !== 'all';
  const shown = useMemo(
    () => all.filter((h) => inRegion(h, regionFilter) && (whole || shownAt(h, year, start))),
    [all, regionFilter, year, start, whole],
  );
  const where = regionFilter === 'all' ? '세계' : REGION_FILTER_INFO[regionFilter].short;
  const span = spanLabel(year, start);
  return (
    <section className="heritage-browser">
      <div className="tab-row heritage-tabs" role="tablist">
        {TABS.map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key} className={tab === key ? 'tab on' : 'tab'} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'countries' && <CountryList data={data} />}
      {tab === 'heritage' && (
        <HeritageList
          data={data}
          items={maker === 'all' ? shown : shown.filter((h) => (maker === 'none') === h.stateless)}
          whole={whole}
          title={whole ? `${where}의 국가유산 전체` : `${span} ${where}의 국가유산`}
          filter={
            <div className="heritage-filter" role="radiogroup" aria-label="만든 나라로 거르기">
              {MAKER_FILTERS.map(([key, label]) => (
                <button key={key} type="button" role="radio" aria-checked={maker === key} className="heritage-filter-chip" onClick={() => setMaker(key)}>
                  <span className="ui-bg" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
          }
          empty={
            whole
              ? `${REGION_FILTER_INFO[regionFilter].label} 권역에는 ${MAKER_EMPTY[maker]} 없습니다.`
              : `${regionFilter === 'all' ? '' : `${REGION_FILTER_INFO[regionFilter].label} 권역에는 `}이 ${year < start ? '단계' : '구간'}에 제작이 시작된 ${MAKER_EMPTY[maker]} 없습니다.`
          }
        />
      )}
      {tab === 'life' && <LifeTab data={data} />}
    </section>
  );
}

/**
 * 나라를 골랐을 때(국가유산 모드): 그 나라가 지금 가진 국가유산 한 목록.
 * 귀속 나라로 거르던 "이 나라의 국가유산" 탭은 2026-12-06 운영자 지시로 없앴다(세계유산은 모두 옮길 수 없는 건물·유적이라 서 있는 나라와 같고, 귀속 칸이 비어 늘 0건이었음).
 * 연도 막대 오른쪽 끝 해부터는 "보유 중인 국가유산"으로 시기와 상관없이 모두, 그 앞 해는 보는 해의 100년 구간(선사는 단계)에 제작이 시작된 것만.
 * 고른 나라의 목록이라 권역 고르기는 걸지 않는다(사건 목록과 같음)
 */
export function CountryHeritage({ data, entity }: { data: StaticData; entity: LoadedEntity }) {
  const year = useAppStore((s) => s.year);
  const all = useHeritage(data);
  const start = data.timeline.range[0];
  const now = year >= barEndYear(data.timeline.range);
  const items = useMemo(
    () => all.filter((h) => h.presentCountries.includes(entity.id) && (now || shownAt(h, year, start))),
    [all, year, start, now, entity.id],
  );
  return (
    <section className="heritage-browser heritage-country">
      <HeritageList
        data={data}
        items={items}
        whole={now}
        title={now ? '보유 중인 국가유산' : `${spanLabel(year, start)} 가진 국가유산`}
        empty={
          now
            ? `${entity.names.ko}에 있는 국가유산이 없습니다.`
            : `이 ${year < start ? '단계' : '구간'}에 제작이 시작된 국가유산 가운데 ${entity.names.ko}에 있는 것이 없습니다.`
        }
      />
    </section>
  );
}

/** whole: 시기와 상관없이 모두 보이는 목록(연도 막대 오른쪽 끝 해). 이때는 줄을 눌러도 해를 옮기지 않고, 펼친 줄의 "이 시기로 이동"으로 옮긴다 */
function HeritageList({
  data,
  items,
  title,
  empty,
  filter,
  whole = false,
}: {
  data: StaticData;
  items: Heritage[];
  title: string;
  empty: string;
  filter?: ReactNode;
  whole?: boolean;
}) {
  return (
    <div className="heritage-list">
      <h3>
        {title} <span className="country-list-count">{items.length}</span>
      </h3>
      {filter}
      {items.length === 0 ? (
        <p className="panel-note">{empty}</p>
      ) : (
        <ol className="event-list">
          {items.map((h) => (
            <HeritageItem key={h.id} heritage={h} data={data} whole={whole} />
          ))}
        </ol>
      )}
    </div>
  );
}

/** "지금 해에 만드는 중" 망치 아이콘. 글자 높이(1em)에 맞추고, 마우스를 올리면 설명(label)이 뜬다 */
function MakingIcon({ label }: { label: string }) {
  return (
    <span className="heritage-making" role="img" aria-label={label} title={label}>
      <svg viewBox="0 0 16 16" aria-hidden>
        <path d="M2.6 13.4 8.6 7.4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M8.4 1.9 14.1 7.6 11.6 10.1 5.9 4.4Z" fill="currentColor" stroke="currentColor" strokeWidth="0.8" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/**
 * 국가유산 한 줄. 접혀 있을 때는 시기(표기 글, 사건의 연도 자리)와 이름, 만든 나라가 있으면 그 나라.
 * 누르면 펼치고(store.heritageId) 그 유산을 만든 시대(이동할 해)와 원래 자리로 지도를 옮긴다. 펼친 줄을 다시 누르면 접는다.
 * 전체 목록(whole, 연도 막대 오른쪽 끝 해)에서는 해를 옮기지 않고 자리만 옮긴다 — 해는 펼친 줄의 "이 시기로 이동"으로(2026-12-06 운영자 지시).
 * 귀속 구분은 블럭 왼쪽 띠의 색·모양으로 가른다(.heritage-attr-*).
 * 지금 해에 만드는 중인 유산은 바탕(사건 모드의 지금 해 사건과 같은 색)에 더해 이름 앞에 망치 아이콘을 둔다 —
 * 바탕색만으로는 뜻이 전해지지 않아서(2026-12-07 운영자 지시, 건물·사물 모두 망치 하나로)
 */
function HeritageItem({ heritage: h, data, whole }: { heritage: Heritage; data: StaticData; whole: boolean }) {
  const expanded = useAppStore((s) => s.heritageId === h.id);
  // 만드는 중이면 지금 해, 아니면 null — 해가 바뀌어도 만드는 중인 줄만 다시 그린다
  const makingYear = useAppStore((s) => (inMaking(h, s.year) ? s.year : null));
  const current = makingYear !== null;
  const openHeritage = useAppStore((s) => s.openHeritage);
  const setYear = useAppStore((s) => s.setYear);
  const focusPoint = useAppStore((s) => s.focusPoint);
  const focusMap = useAppStore((s) => s.focusMap);
  const itemRef = useRef<HTMLLIElement>(null);
  // 목록에서 누르거나 지도의 자리 표시를 눌러 펼치면, 사건 줄처럼(panel/EventPanel.tsx EventItem) 이 줄의 윗변을 패널 위로 올린다(2026-12-04 운영자 지시).
  // 아래에 줄이 적어 그만큼 내릴 수 없으면 맨 아래까지만 내려 아래에 빈 공간을 만들지 않는다(scrollToPanelTop)
  useEffect(() => {
    const item = itemRef.current;
    if (!expanded || !item) return;
    scrollToPanelTop(item);
    // 바로 가기 링크로 연 유산이면(2026-12-10) 줄을 누른 것처럼 지도를 그 자리로 옮긴다
    if (takeUrlHeritage(h.id)) {
      if (h.origin?.at) focusPoint(h.origin.at);
      else if (h.madeBy) focusMap(h.madeBy);
    }
    // 펼침 움직임(이 줄, 함께 접히는 위 줄)이 끝나면 한 번 더 맞춘다: 움직이는 동안 위치와 내릴 수 있는 거리가 바뀐다(2026-12-10)
    const panel = item.closest<HTMLElement>('.panel');
    if (!panel) return;
    return afterCollapseMoves(panel, () => {
      if (item.isConnected && useAppStore.getState().heritageId === h.id) scrollToPanelTop(item);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 펼칠 때만 맞춘다
  }, [expanded]);
  // 펼친 줄을 접으면(다시 눌러서) 그 줄을 위에 둔다. 휴대폰은 판이 절반에서 접힘으로 내려온 뒤의 높이로 맞아야 하므로
  // 바로 한 번 맞추고 판의 높이 움직임이 끝나면(transitionend) 한 번 더 맞춘다(사건 줄과 같음). 다른 줄을 눌러 옮겨 간 것이면 하지 않는다
  const wasExpanded = useRef(expanded);
  useEffect(() => {
    const folded = wasExpanded.current && !expanded;
    wasExpanded.current = expanded;
    const panel = itemRef.current?.closest<HTMLElement>('.panel');
    if (!folded || !panel) return;
    const place = () => {
      const item = itemRef.current;
      if (item?.isConnected && !useAppStore.getState().heritageId) scrollToPanelTop(item);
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
  }, [expanded]);
  const maker = h.madeBy ? data.entities.get(h.madeBy) : undefined;
  const activate = () => {
    if (useAppStore.getState().heritageId === h.id) {
      openHeritage(null);
      return;
    }
    openHeritage(h.id);
    const y = moveYearOf(h, data.timeline.range[0]);
    if (!whole && y !== null && y !== useAppStore.getState().year) setYear(y);
    if (h.origin?.at) focusPoint(h.origin.at);
    else if (h.madeBy) focusMap(h.madeBy);
  };
  return (
    <li
      ref={itemRef}
      aria-expanded={expanded}
      className={['event', 'heritage', expanded && 'event-pinned', current && 'event-current', h.attribution && `heritage-attr-${h.attribution}`].filter(Boolean).join(' ')}
      // 펼친 내용을 눌러도 사건 블럭처럼 접는다. 블럭 안의 링크·단추를 누르거나 글을 끌어 고른 것은 펼침·접힘으로 치지 않는다(2026-12-10, blockClick.ts)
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
        {(h.periodTag || h.period?.label) && (
          <span className="event-year heritage-year">
            {h.periodTag && <span className="event-period">{h.periodTag}</span>}
            {h.period?.label}
          </span>
        )}
        {/* 펼친 유산만 이름 끝에 복사 아이콘(사건 블럭과 같음, 2026-12-10). 펼친 채 이름을 누르면 이 유산을 펼친 화면의 바로 가기 링크를 복사한다(접히지 않음) */}
        <span className="event-title">
          {makingYear !== null && <MakingIcon label={`${formatYear(makingYear)}에 만드는 중`} />}
          {expanded ? (
            <CopyLink url={() => shareLink(h.id)} label={h.name}>
              {h.name}
            </CopyLink>
          ) : (
            h.name
          )}
          {maker && <span className="heritage-maker">{maker.names.ko}</span>}
        </span>
        <span className="event-toggle" aria-hidden="true">{expanded ? '▴' : '▾'}</span>
      </div>
      <Collapse open={expanded}>
        <HeritageDetails heritage={h} data={data} whole={whole} />
      </Collapse>
    </li>
  );
}

/** 위키백과 글 주소 → 화면 글("제목", 영어 밖은 "fr:제목") */
const wikiTitle = (url: string) => {
  const m = url.match(/^https?:\/\/([a-z-]+)\.wikipedia\.org\/wiki\/(.+)$/);
  if (!m) return url;
  const t = decodeURIComponent(m[2]).replace(/_/g, ' ');
  return m[1] === 'en' ? t : `${m[1]}:${t}`;
};
const placeText = (p: HeritagePlace) => (p.at ? p.name : `${p.name} (좌표 없음)`);
const samePlace = (a: HeritagePlace, b: HeritagePlace) => a === b || (a.name === b.name && a.at?.[0] === b.at?.[0] && a.at?.[1] === b.at?.[1]);

/** 펼친 줄의 나머지 정보. 자료에 없는 칸은 줄을 그리지 않는다 */
function HeritageDetails({ heritage: h, data, whole }: { heritage: Heritage; data: StaticData; whole: boolean }) {
  const selectFocus = useAppStore((s) => s.selectFocus);
  const setYear = useAppStore((s) => s.setYear);
  // 전체 목록에서만: 그 유산을 만든 시대(이동할 해)로 옮기는 링크. 해를 모르면 두지 않는다
  const moveYear = whole ? moveYearOf(h, data.timeline.range[0]) : null;
  const name = (id: string) => data.entities.get(id)?.names.ko ?? id;
  const sentences = h.summary ? splitSentences(h.summary) : [];
  const related = h.relatedEvents.flatMap((id) => data.events.find((e) => e.id === id) ?? []);
  // 관련 사건은 사건 지도에서 보인다: 사건 모드로 돌아가 그 사건의 나라·해로 옮기고 사건을 펼친다
  const openEvent = (eventId: string) => {
    const event = data.events.find((e) => e.id === eventId);
    const target = event && focusTarget(event, (id) => data.entities.get(id), event.year);
    if (!event || !target) return;
    const s = useAppStore.getState();
    s.exitHeritage(data.timeline.range[0]);
    s.setYear(target.year);
    s.focusEvent(target.subject, event.id);
    s.focusMap(target.subject);
  };
  const facts: [string, ReactNode][] = [];
  if (h.kind) facts.push(['종류', KIND_LABEL[h.kind]]);
  if (h.madeBy)
    facts.push([
      '만든 나라',
      <button type="button" className="link-button" onClick={() => selectFocus(h.madeBy!)}>
        {name(h.madeBy)}
      </button>,
    ]);
  else if (h.stateless) facts.push(['만든 나라', '없음']);
  if (h.attribution) facts.push(['귀속', `${ATTRIBUTION_LABEL[h.attribution]}${h.attributedTo.length ? ` · ${h.attributedTo.map(name).join(', ')}` : ''}`]);
  if (h.presentCountryNames.length) facts.push(['지금 있는 나라', h.presentCountryNames.join(', ')]);
  if (h.origin && h.current && samePlace(h.origin, h.current)) facts.push(['자리', placeText(h.origin)]);
  else {
    if (h.origin) facts.push(['원래 자리', placeText(h.origin)]);
    if (h.current) facts.push(['지금 있는 곳', placeText(h.current)]);
  }
  return (
    // 펼친 내용을 누르면 줄이 접힌다(사건 블럭과 같음, 2026-12-10). 링크·단추·글 고르기는 줄의 누름 거르기(isBlockToggleClick)가 뺀다
    <div className="heritage-details">
      {sentences.length > 0 && <Sentences sentences={sentences} className="event-summary" list={sentences.length >= ABOUT_LIST_MIN} />}
      {facts.length > 0 && (
        <dl className="heritage-facts">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {h.moves.length > 0 && (
        <ol className="heritage-moves">
          {h.moves.map((m, i) => (
            <li key={i}>
              {m.label}: {m.from ? `${m.from.name} → ` : ''}
              {m.to.name}
            </li>
          ))}
        </ol>
      )}
      {/* 링크 줄: 관련 사건, 그 아래 "이 시기로 이동"(전체 목록에서만). 예전 "이 무렵의 생활" 링크 자리이고, 그 링크는 2026-12-06 운영자 지시로 없앴다 */}
      {(related.length > 0 || moveYear !== null) && (
        <ul className="tab-events heritage-links">
          {related.map((e) => (
            <li key={e.id}>
              <button type="button" className="link-button" onClick={() => openEvent(e.id)}>
                관련 사건: {e.title.ko} →
              </button>
            </li>
          ))}
          {moveYear !== null && (
            <li>
              <button type="button" className="link-button" onClick={() => setYear(moveYear)}>
                이 시기로 이동 →
              </button>
            </li>
          )}
        </ul>
      )}
      {h.sources.length > 0 && (
        <div className="event-sources">
          {h.sources.map((s, i) => (
            <span key={i}>
              {i > 0 && ' · '}
              {s.url ? (
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.label}
                </a>
              ) : (
                s.label
              )}
            </span>
          ))}
        </div>
      )}
      {/* 세계유산 설명글은 위키백과 글에서 사실을 뽑아 새로 쓴 것이라 CC BY-SA 4.0을 따른다(data/LICENSE '세계유산 설명글의 예외') */}
      {sentences.length > 0 && h.summaryWiki && h.summaryWiki.length > 0 && (
        <div className="event-sources">
          이 설명글은 위키백과 기여자들의 글(
          {h.summaryWiki.map((url, i) => (
            <span key={url}>
              {i > 0 && ' · '}
              <a href={url} target="_blank" rel="noopener noreferrer">
                {wikiTitle(url)}
              </a>
            </span>
          ))}
          )을 번역·요약해 고쳐 쓴 것으로{' '}
          <a href={CC_BY_SA_URL} target="_blank" rel="noopener noreferrer">
            CC BY-SA 4.0
          </a>{' '}
          라이선스를 따릅니다.
        </div>
      )}
    </div>
  );
}
