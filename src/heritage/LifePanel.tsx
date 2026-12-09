import { useEffect, useMemo, useRef, useState } from 'react';
import type { StaticData } from '../data/staticData.ts';
import { isAlive, prehistoryStage } from '../lib/year.ts';
import { REGION_FILTERS, REGION_FILTER_INFO } from '../schema/regions.ts';
import { useAppStore } from '../store/useAppStore.ts';
import { Sentences, splitSentences } from '../panel/aboutText.tsx';
import { scrollToPanelTop } from '../panel/scrollUnderHeader.ts';
import { moveYearOf, useHeritage, type Heritage } from './heritage.ts';
import { CC_BY_SA_URL, isWikiDerived, lifeAt, lifeUnitLabel, lifeYears, useLife, type LifeBlock } from './life.ts';

// 생활상 탭 (노션 「전세계 사료 추가」 2.1.1 "생활상 탭에 보이는 블럭"): 보는 해가 해 범위 안에 드는 블럭을, 권역 고르기를 따라
// 단위 차례(권역 → 국가 → 지역)로 늘어놓는다. '전체'면 권역마다 작은 제목. 블럭 모양은 국가유산 줄(.event*)을 다시 쓴다.
// "이 무렵의 생활" 링크로 열면 그 유산에 맞는 블럭(store.lifeHighlight)을 위에 두고 펼쳐 강조한다

/** 생활상 탭 */
export function LifeTab({ data }: { data: StaticData }) {
  const year = useAppStore((s) => s.year);
  const regionFilter = useAppStore((s) => s.regionFilter);
  const highlight = useAppStore((s) => s.lifeHighlight);
  const blocks = useLife();
  const start = data.timeline.range[0];
  const shown = useMemo(() => lifeAt(blocks, year, start, regionFilter), [blocks, year, start, regionFilter]);
  const groups = useMemo(() => {
    const lit = new Set(highlight);
    const lift = (list: LifeBlock[]) => [...list.filter((b) => lit.has(b.id)), ...list.filter((b) => !lit.has(b.id))];
    return REGION_FILTERS.map((region) => ({ region, list: lift(shown.filter((b) => b.region === region)) })).filter((g) => g.list.length);
  }, [shown, highlight]);
  const when = year < start ? prehistoryStage(year).name : `${year <= 0 ? `기원전 ${1 - year}` : year}년`;
  const where = regionFilter === 'all' ? '세계' : REGION_FILTER_INFO[regionFilter].short;
  return (
    <div className="heritage-list life-list">
      <h3>
        {when} {where}의 생활상 <span className="country-list-count">{shown.length}</span>
      </h3>
      {shown.length === 0 ? (
        <p className="panel-note heritage-life-empty">
          {regionFilter === 'all' ? '' : `${REGION_FILTER_INFO[regionFilter].label} 권역에는 `}이 {year < start ? '단계' : '해'}의 생활상 글이 아직 없습니다.
        </p>
      ) : (
        groups.map((g) => (
          <section key={g.region} className="life-group">
            {regionFilter === 'all' && <h4 className="life-region">{REGION_FILTER_INFO[g.region].label}</h4>}
            <ol className="event-list">
              {g.list.map((b) => (
                <LifeItem key={b.id} block={b} data={data} lit={highlight.includes(b.id)} first={b.id === highlight[0]} />
              ))}
            </ol>
          </section>
        ))
      )}
    </div>
  );
}

/** 블럭 한 줄: 접혀 있을 때 시대·해와 제목, 그 아래 단위·갈래 꼬리표. 누르면 본문·국가유산·출처를 펼친다 */
function LifeItem({ block: b, data, lit, first }: { block: LifeBlock; data: StaticData; lit: boolean; first: boolean }) {
  const [open, setOpen] = useState(lit);
  const itemRef = useRef<HTMLLIElement>(null);
  const selectFocus = useAppStore((s) => s.selectFocus);
  const setYear = useAppStore((s) => s.setYear);
  // 링크로 열려 강조된 첫 블럭은 패널 위로 올린다
  useEffect(() => {
    if (first && itemRef.current) scrollToPanelTop(itemRef.current);
  }, [first]);
  const entity = b.entity ? data.entities.get(b.entity) : undefined;
  const label = lifeUnitLabel(b, (id) => data.entities.get(id)?.names.ko ?? id);
  const years = lifeYears(b);
  const toggle = () => setOpen(!open);
  return (
    <li
      ref={itemRef}
      aria-expanded={open}
      className={['event', 'heritage', 'life-block', open && 'event-pinned', lit && 'life-lit'].filter(Boolean).join(' ')}
      onClick={toggle}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        toggle();
      }}
      tabIndex={0}
    >
      <div className="event-head">
        <span className="event-year heritage-year">
          <span className="event-period">{b.era}</span>
          {years}
        </span>
        <span className="event-title">{b.title}</span>
        <span className="event-toggle" aria-hidden="true">{open ? '▴' : '▾'}</span>
      </div>
      <div className="life-tags" onClick={(e) => e.stopPropagation()}>
        {/* 국가 꼬리표를 누르면 그 나라를 고른다(그 해에 없으면 블럭 해 안에서 그 나라가 있는 첫 해로) */}
        {entity ? (
          <button
            type="button"
            className="life-tag life-unit"
            onClick={() => {
              const y = useAppStore.getState().year;
              if (!isAlive(entity, y)) setYear(Math.max(b.from, entity.from));
              selectFocus(entity.id);
            }}
          >
            {label}
          </button>
        ) : (
          <span className="life-tag life-unit">{label}</span>
        )}
        <span className="life-tag">{b.topic}</span>
      </div>
      {open && <LifeDetails block={b} data={data} />}
    </li>
  );
}

function LifeDetails({ block: b, data }: { block: LifeBlock; data: StaticData }) {
  const all = useHeritage(data);
  const start = data.timeline.range[0];
  // 블럭의 국가유산 id: 세계유산 번호로 적었는데 선사 자료(pre-wh-<번호>)가 그 유산을 대신하면 그쪽으로 잇는다
  const items = b.heritage.flatMap((id) => all.find((h) => h.id === id) ?? all.find((h) => h.id === `pre-${id}`) ?? []);
  const open = (h: Heritage) => {
    const s = useAppStore.getState();
    s.setHeritageTab('heritage');
    s.openHeritage(h.id);
    const y = moveYearOf(h, start);
    if (y !== null && y !== s.year) s.setYear(y);
    if (h.origin?.at) s.focusPoint(h.origin.at);
  };
  return (
    <div className="heritage-details" onClick={(e) => e.stopPropagation()}>
      <Sentences sentences={splitSentences(b.text)} className="event-summary" list={false} />
      {b.modern.length > 0 && (
        <dl className="heritage-facts">
          <div>
            <dt>오늘날 나라</dt>
            <dd>{b.modern.join(', ')}</dd>
          </div>
        </dl>
      )}
      {items.length > 0 && (
        <ul className="tab-events heritage-links">
          {items.map((h) => (
            <li key={h.id}>
              <button type="button" className="link-button" onClick={() => open(h)}>
                국가유산: {h.name} →
              </button>
            </li>
          ))}
        </ul>
      )}
      {b.sources.length > 0 && <div className="event-sources">근거 자료: {b.sources.join(' · ')}</div>}
      {isWikiDerived(b) && (
        <div className="event-sources">
          이 글은 위키백과 기여자들의 글을 번역·요약해 고쳐 쓴 것으로{' '}
          <a href={CC_BY_SA_URL} target="_blank" rel="noopener noreferrer">
            CC BY-SA 4.0
          </a>{' '}
          라이선스를 따릅니다. 원문은 위 근거 자료의 위키백과 주소입니다.
        </div>
      )}
    </div>
  );
}
