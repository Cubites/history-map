import { useEffect, useState } from 'react';
import { useMediaQuery } from '../lib/useMediaQuery.ts';
import { formatYear } from '../lib/year.ts';
import { useAppStore } from '../store/useAppStore.ts';
import type { Entity, HistoryEvent } from '../schema/index.ts';
import { CC_BY_SA_URL, isWikiDerived, lifeUnitLabel, type LifeBlock } from '../heritage/life.ts';
import { ABOUT_LIST_MIN, Sentences, splitSentences, withYears } from './aboutText.tsx';

/**
 * 나라 이름·기간 아래를 '개요 / 시작과 끝 / 특징' 세 탭으로 나눈다(2026-10-18).
 * 나라 자료에 손으로 고른 칸(endNote·features·startEvents·endEvents)이 있으면 그것을, 없으면 summary·details에서 자동으로 나눈 글을 쓴다.
 */
interface TabText {
  overview: string;
  refs: string[];
  start: { note?: string; events: HistoryEvent[] };
  end: { note?: string; events: HistoryEvent[] };
  features: string[];
  details?: string;
}

/** 끝을 말하는 문장으로 볼 낱말(자동으로 나눌 때) */
const END_RE = /멸망|무너|망함|병합되|합쳐지|해체|폐지되|사라짐|끝남|흡수되|넘어감|넘겨짐|이어짐|바뀜|바뀌|항복|정복되|점령되|폐위/;
/** 시작·끝 무렵 사건을 해로 고를 때 한 쪽에 보일 최대 수 */
const EVENTS_PER_SIDE = 3;

function buildText(entity: Entity, events: HistoryEvent[]): TabText {
  const byId = (ids: string[]) => ids.flatMap((id) => events.find((e) => e.id === id) ?? []);
  // 자동: 시작·끝 무렵 사건은 해(또는 끝 해)가 창 안에 드는 것. 시작과 무관한 사건이 걸릴 수 있어, 고르려면 startEvents·endEvents에 id로 적는다
  const near = (lo: number, hi: number) =>
    events.filter((e) => (e.year >= lo && e.year <= hi) || (e.endYear != null && e.endYear >= lo && e.endYear <= hi)).slice(0, EVENTS_PER_SIDE);
  const sentences = splitSentences(entity.summary ?? '');
  const [first, ...rest] = sentences;
  // 끝 문장: 끝이 있는 나라면 설명에서 끝을 말하는 마지막 문장, 없으면 자세한 흐름에서. 고른 문장은 특징에서 뺀다
  const lastEnd = (list: string[]) => [...list].reverse().find((s) => END_RE.test(s));
  const autoEnd = entity.to === null ? undefined : lastEnd(rest);
  const endNote = entity.to === null ? undefined : (entity.endNote ?? autoEnd ?? lastEnd(splitSentences(entity.details ?? '')));
  return {
    overview: first ?? '',
    refs: entity.basis?.refs ?? [],
    start: { note: entity.basis?.foundingNote, events: entity.startEvents ? byId(entity.startEvents) : near(entity.from - 1, entity.from + 1) },
    end: { note: endNote, events: entity.to === null ? [] : entity.endEvents ? byId(entity.endEvents) : near(entity.to - 2, entity.to + 1) },
    // 손으로 쓴 endNote가 있어도 설명의 끝 문장은 특징에서 뺀다(끝 이야기가 두 번 나오지 않게)
    features: entity.features ?? rest.filter((s) => s !== endNote && s !== autoEnd),
    details: entity.details,
  };
}

type Tab = 'overview' | 'span' | 'features';
const TAB_KEY = 'history-map:entity-tab';
const readTab = (): Tab => {
  try {
    const v = localStorage.getItem(TAB_KEY);
    return v === 'span' || v === 'features' ? v : 'overview';
  } catch {
    return 'overview';
  }
};

export function EntityTabs({
  entity,
  events,
  successors,
  onEvent,
  onSuccessor,
  onDetailOpen,
  era,
}: {
  entity: Entity;
  events: HistoryEvent[];
  /**
   * 선사 시대 항목이면 준다(2026-11-25 사본 시험). 탭('시작과 끝'·'특징')을 없애고 '시대 특징' 글을 바로 보인다:
   * blocks(그 단계의 생활상 블럭 — heritage/life.ts)가 있으면 블럭마다 제목·단위와 글, 모은 출처를, 없으면(선사 단계 밖의 해) 항목의 특징 줄을 쓴다
   */
  era?: { blocks: LifeBlock[] };
  successors: { id: string; name: string; from: number }[];
  onEvent: (e: HistoryEvent) => void;
  onSuccessor: (id: string, year: number) => void;
  /** 휴대폰 '국가 상세정보'를 펼치고 닫을 때(2026-11-11, 아래 판을 절반까지 올림). 사라질 때도 닫힘으로 알린다 */
  onDetailOpen?: (open: boolean) => void;
}) {
  const [tab, setTab] = useState<Tab>(readTab);
  // 휴대폰: 개요 한 문장만 머리 아래에 보이고, 나머지는 '국가 상세정보' 단추로 펼친다(테스트 중). 나라를 바꾸면 접힘으로 시작(key={entity.id})
  const mobile = useMediaQuery('(max-width: 768px)');
  const [open, setOpen] = useState(false);
  // (2026-12-05) 상세정보를 펼친 채 사건 블럭을 눌러 펼치면 상세정보를 접는다. 효과(useEffect)가 아니라 그리는 중에 접어,
  // 사건을 머리 아래로 올리는 스크롤(EventPanel의 scrollUnderHeader)이 접힌 뒤의 자리로 계산되게 한다
  const pinnedEventId = useAppStore((s) => s.pinnedEventId);
  const [seenPin, setSeenPin] = useState(pinnedEventId);
  if (pinnedEventId !== seenPin) {
    setSeenPin(pinnedEventId);
    if (pinnedEventId) setOpen(false);
  }
  const detailOpen = mobile && open;
  useEffect(() => onDetailOpen?.(detailOpen), [detailOpen, onDetailOpen]);
  useEffect(() => () => onDetailOpen?.(false), [onDetailOpen]);
  const t = buildText(entity, events);
  // 내용이 없는 탭은 숨긴다. 기억한 탭이 숨겨졌으면 개요(휴대폰은 시작과 끝)를 연다
  const tabs: [Tab, string][] = [
    ...(mobile ? [] : [['overview', '개요'] as [Tab, string]]),
    ['span', '시작과 끝'],
    ...(t.features.length > 0 || t.details ? [['features', '특징'] as [Tab, string]] : []),
  ];
  const active: Tab = tabs.some(([key]) => key === tab) ? tab : tabs[0][0];
  const choose = (next: Tab) => {
    setTab(next);
    try {
      localStorage.setItem(TAB_KEY, next);
    } catch {
      // 저장하지 못해도 이번 화면에서는 그대로 동작한다
    }
  };
  const eventLinks = (list: HistoryEvent[]) =>
    list.length > 0 && (
      <ul className="tab-events">
        {list.map((e) => (
          <li key={e.id}>
            <button type="button" className="link-button" onClick={() => onEvent(e)}>
              {formatYear(e.year)} {e.title.ko} →
            </button>
          </li>
        ))}
      </ul>
    );
  const detailSentences = splitSentences(t.details ?? '');
  const mapSentences = splitSentences(entity.mapNote ?? '');
  const tabRow = (
    <div className="tab-row" role="tablist">
      {tabs.map(([key, label]) => (
        <button key={key} type="button" role="tab" aria-selected={active === key} className={active === key ? 'tab on' : 'tab'} onClick={() => choose(key)}>
          {label}
        </button>
      ))}
    </div>
  );
  if (era) {
    // 선사 시대: 탭 없이 '시대 특징' 글만. 휴대폰은 '시대 특징' 단추로 펼치고(펼치면 바로 글), PC는 제목 아래에 늘 보인다
    const eraRefs = era.blocks.length ? [...new Set(era.blocks.flatMap((b) => b.sources))] : t.refs;
    return (
      <div className={mobile ? 'entity-tabs entity-tabs-mobile' : 'entity-tabs'}>
        <div className={mobile ? (open ? 'detail-box open' : 'detail-box') : undefined}>
          {mobile ? (
            <button type="button" className="detail-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
              시대 특징 <span aria-hidden="true">{open ? '▴' : '▾'}</span>
            </button>
          ) : (
            <h3 className="era-title">시대 특징</h3>
          )}
          {(!mobile || open) && (
            <div className="tab-body">
              {era.blocks.length ? (
                era.blocks.map((b) => (
                  <div key={b.id} className="era-block">
                    <h4 className="era-block-title">
                      {b.title} <span className="life-tag life-unit">{lifeUnitLabel(b, (id) => id)}</span>
                    </h4>
                    <Sentences sentences={splitSentences(b.text)} className="tab-list" list />
                  </div>
                ))
              ) : (
                <Sentences sentences={t.features} className="tab-list" list />
              )}
              {eraRefs.length > 0 && <p className="tab-refs">근거 자료: {eraRefs.join(' · ')}</p>}
              {era.blocks.some(isWikiDerived) && (
                <p className="tab-refs">
                  출처에 위키백과가 있는 글은 위키백과 기여자들의 글을 번역·요약해 고쳐 쓴 것으로{' '}
                  <a href={CC_BY_SA_URL} target="_blank" rel="noopener noreferrer">
                    CC BY-SA 4.0
                  </a>{' '}
                  라이선스를 따릅니다.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className={mobile ? 'entity-tabs entity-tabs-mobile' : 'entity-tabs'}>
      {mobile && t.overview && <p className="tab-brief">{withYears(t.overview)}</p>}
      {/* 휴대폰은 '국가 상세정보' 단추와 펼친 탭·내용을 한 테두리 상자에 담아, 펼친 글이 그 단추의 내용임을 알게 한다(2026-10-26) */}
      <div className={mobile ? (open ? 'detail-box open' : 'detail-box') : undefined}>
      {mobile && (
        <button type="button" className="detail-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          국가 상세정보 <span aria-hidden="true">{open ? '▴' : '▾'}</span>
        </button>
      )}
      {(!mobile || open) && tabRow}
      {(!mobile || open) && (
      <div className="tab-body" role="tabpanel">
        {active === 'overview' && (
          <>
            <p className="tab-text">{withYears(t.overview)}</p>
            {t.refs.length > 0 && <p className="tab-refs">근거 자료: {t.refs.join(' · ')}</p>}
          </>
        )}
        {active === 'span' && (
          <>
            <h4>시작 · {formatYear(entity.from)}</h4>
            {t.start.note && <p className="tab-text">{withYears(t.start.note)}</p>}
            {eventLinks(t.start.events)}
            <h4>끝 · {entity.to === null ? '현재' : formatYear(entity.to)}</h4>
            {t.end.note ? <p className="tab-text">{withYears(t.end.note)}</p> : entity.to === null && <p className="tab-text tab-muted">지금까지 이어짐</p>}
            {eventLinks(t.end.events)}
            {successors.length > 0 && (
              <ul className="tab-events">
                {successors.map((s) => (
                  <li key={s.id}>
                    <button type="button" className="link-button" onClick={() => onSuccessor(s.id, s.from)}>
                      뒤를 이은 나라: {s.name} ({formatYear(s.from)}) →
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
        {active === 'features' && (
          <>
            {t.features.length > 0 && <Sentences sentences={t.features} className="tab-list" list />}
            {t.details && (
              <details className="about-note about-fold">
                <summary>자세한 흐름</summary>
                <Sentences sentences={detailSentences} className="panel-note" list={detailSentences.length >= ABOUT_LIST_MIN} />
              </details>
            )}
          </>
        )}
        {mobile && t.refs.length > 0 && <p className="tab-refs">근거 자료: {t.refs.join(' · ')}</p>}
        {entity.mapNote && (
          <details className="about-note about-fold">
            <summary>지도 표시</summary>
            <Sentences sentences={mapSentences} className="panel-note" list={mapSentences.length >= ABOUT_LIST_MIN} />
          </details>
        )}
      </div>
      )}
      </div>
    </div>
  );
}
