import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { StaticData } from '../data/staticData.ts';
import { factionColor, formatFrontDate, snapshotFor, viewWord, type WarTheater } from '../lib/wars.ts';
import { formatYear } from '../lib/year.ts';
import { activeEventId, useAppStore, warShareUrl } from '../store/useAppStore.ts';
import { ABOUT_LIST_MIN, Sentences, splitSentences } from './aboutText.tsx';
import { CopyLink } from './CopyLink.tsx';
import { useApart } from '../lib/apartColor.ts';
import { scrollUnderHeader } from './scrollUnderHeader.ts';

/**
 * 전쟁 보기의 정보 패널 (2026-11-21, DESIGN.md §4.5). 나라 정보 패널 자리(PC 왼쪽 칸, 휴대폰 아래 판)에 나라 정보 대신 그린다.
 * 머리는 나라 이름란과 같은 모양: 이름 자리에 전쟁 이름, 원문 이름 자리에 기간(전역이 여럿이면 전역 이름도), 그 아래 진영 색 설명, 오른쪽 끝 ×로 전쟁 보기를 닫는다.
 * 그 아래는 사건 목록과 같은 모양의 날짜 목록: 앞에 날짜, 제목에 그때 상황 한 줄, 펼치면 자세한 글. 누른 날짜의 점령 지역·전선을 지도가 그린다.
 * 링크 복사(2026-11-21, 나라 이름·펼친 사건 제목과 같은 CopyLink): 전쟁 이름을 누르면 이 전쟁(전역) 보기의 첫 날짜 화면, 펼친 날짜의 제목을 누르면 그 날짜 화면의 바로 가기 링크를 복사한다.
 * 전에는 화면 아래 날짜 줄(FrontTimeline)과 지도 아래 가운데 '닫기' 띠가 이 일을 했다
 */
export function WarPanel({ data, warView, onRaise }: { data: StaticData; warView: WarTheater; onRaise?: (raise: boolean) => void }) {
  const apart = useApart(); // 진영 색 네모는 지도의 진영 칠하기와 같은 색으로(lib/apartColor)
  const year = useAppStore((s) => s.year);
  const frontDate = useAppStore((s) => s.frontDate);
  const hoveredEventId = useAppStore(activeEventId);
  const setFront = useAppStore((s) => s.setFront);
  const exitWar = useAppStore((s) => s.exitWar);
  const { war, theater } = warView;
  const hoveredEvent = hoveredEventId ? data.events.find((e) => e.id === hoveredEventId) : undefined;
  const current = snapshotFor(warView, year, frontDate, hoveredEvent);
  const entityColor = (id: string) => data.entities.get(id)?.color;

  // 지도에 그린 날짜는 펼쳐 둔다. 그 날짜를 다시 누르면 접고(지도는 그대로), 다른 날짜를 누르면 그 날짜로 옮겨 펼친다
  const [foldedDate, setFoldedDate] = useState<string | null>(null);
  // 목록에서 날짜를 눌러 펼쳤는지(2026-12-05 운영자 지시): 그러면 휴대폰 판을 나라 정보에서 사건을 펼칠 때처럼 절반 높이로 올린다(EventPanel).
  // 상황 막대·지도로 날짜만 옮길 때는 올리지 않는다(지도를 넓게 보도록). 펼친 날짜를 눌러 접으면 내린다
  const [opened, setOpened] = useState(false);
  const raise = opened && foldedDate !== current.date;
  useEffect(() => {
    onRaise?.(raise);
  }, [raise, onRaise]);
  useEffect(() => () => onRaise?.(false), [onRaise]);
  const currentRef = useRef<HTMLLIElement>(null);
  // 날짜·전역이 바뀌면(처음 열 때도) 그 날짜를 머리 바로 아래로 스크롤한다.
  // 조금 늦춰서 한다: 휴대폰 판이 내림에서 접힘으로 올라올 때 스크롤을 맨 위로 되돌리므로(useBottomSheet) 그 뒤에 해야 남는다
  useEffect(() => {
    const timer = setTimeout(() => currentRef.current && scrollUnderHeader(currentRef.current), 60);
    return () => clearTimeout(timer);
  }, [current.date, theater.id]);

  return (
    <>
      <header className="panel-header panel-header-sticky" data-sheet-head>
        <div className="war-head">
          <h2>
            <CopyLink url={() => warShareUrl(war.id, theater.id, theater.snapshots[0].year)} label={war.name}>
              {war.name}
            </CopyLink>
            <span className="hanja">
              {formatYear(war.from, '')}–{formatYear(war.to)}
              {war.theaters.length > 1 && ` · ${theater.name}`}
            </span>
          </h2>
          <WarLegend key={war.id} items={war.factions.map((f) => ({ id: f.id, name: f.name, color: apart(factionColor(war, f.id, entityColor)) }))} />
        </div>
        {/* 전쟁 보기 닫기: 나라 선택 해제 ×와 같은 자리·모양. PC는 Esc도 같음(EventPanel) */}
        <button type="button" className="panel-deselect" onClick={exitWar} aria-label={`${viewWord(war)} 닫기`} title={`${viewWord(war)} 닫기 (Esc)`}>
          <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden>
            <path d="M2 2 12 12M12 2 2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </header>
      <ol className="event-list war-fronts" aria-label={`${war.name} 날짜별 상황`}>
        {theater.snapshots.map((s, i) => {
          const on = s === current;
          const expanded = on && foldedDate !== s.date;
          const activate = () => {
            setOpened(!expanded);
            if (on) setFoldedDate(expanded ? s.date : null);
            else {
              setFoldedDate(null);
              setFront(s.year, s.date);
            }
          };
          const sentences = splitSentences(s.summary);
          return (
            <li
              key={s.date}
              ref={on ? currentRef : undefined}
              aria-expanded={expanded}
              aria-current={on || undefined}
              className={`event${on ? ' event-hovered event-pinned' : ''}`}
              onClick={activate}
              onKeyDown={(e) => {
                if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
                e.preventDefault();
                activate();
              }}
              tabIndex={0}
            >
              <div className="event-head">
                {/* 상황 번호(2026-11-23): 지도의 번호 핀·상황 막대의 번호와 같다 */}
                <span className="war-front-no">{i + 1}</span>
                <span className="event-year">{formatFrontDate(s.date, war.calendar)}</span>
                {/* 펼친 날짜만 제목 끝에 복사 아이콘. 제목을 누르면 접히지 않고 이 날짜 화면의 링크를 복사한다 */}
                <span className="event-title">
                  {expanded ? (
                    <CopyLink url={() => warShareUrl(war.id, theater.id, s.year, s.date)} label={s.title}>
                      {s.title}
                    </CopyLink>
                  ) : (
                    s.title
                  )}
                </span>
                <span className="event-toggle" aria-hidden="true">{expanded ? '▴' : '▾'}</span>
              </div>
              {expanded && <Sentences sentences={sentences} className="event-summary" list={sentences.length >= ABOUT_LIST_MIN} />}
            </li>
          );
        })}
      </ol>
    </>
  );
}

/**
 * 진영 색 설명 (2026-12-17 운영자 지시). 한 줄에 들어가는 만큼만 보이고, 넘치면 나머지를 둥근 단추 하나로 접는다. 단추에는 접힌 진영 색 동그라미를 겹쳐 보이고 '+N ▾'를 적는다
 * (처음의 글자 단추 '외 N개'는 단추로 보이지 않아 있는 줄 모른다는 지적에 시안 B를 골랐다). 누르면 모두 펼치고 '접기 ▴'로 다시 접는다.
 * 아랍·몽골의 정복처럼 진영이 8개 넘는 보기에서 이 설명이 두세 줄을 차지해 아래 날짜 목록 자리가 좁아지던 것(휴대폰 아래 판에서 특히).
 * 지도에 나라 이름이 적혀 있으므로 접힌 진영 색은 지도에서도 알 수 있다. 몇 개가 들어가는지는 그려 본 뒤 첫 줄 아래로 넘친 것을 세어 정한다(폭이 바뀌면 다시)
 */
function WarLegend({ items }: { items: { id: string; name: string; color: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(items.length);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      setWidth(el.clientWidth);
      setShown(items.length);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [items.length]);
  // 첫 줄 아래로 넘친 것(진영이든 '외 N개' 단추든)이 있으면 하나씩 줄인다. 한 번 그릴 때마다 하나라 화면에 보이기 전에 맞춰진다
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || open || shown <= 1) return;
    const kids = [...el.children] as HTMLElement[];
    if (kids.length && kids.some((k) => k.offsetTop > kids[0].offsetTop)) setShown((n) => n - 1);
  }, [shown, open, width, items.length]);
  const hidden = open ? 0 : items.length - shown;
  return (
    <div ref={ref} className="war-legend">
      {items.slice(0, items.length - hidden).map((f) => (
        <span key={f.id} className="war-legend-item">
          <i className="war-legend-swatch" style={{ background: f.color }} />
          {f.name}
        </span>
      ))}
      {(hidden > 0 || open) && (
        <button
          type="button"
          className="war-legend-more"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={open ? '진영 목록 접기' : `진영 ${hidden}개 더 보기`}
          title={open ? '진영 목록 접기' : items.slice(items.length - hidden).map((f) => f.name).join(', ')}
        >
          {!open && (
            <span className="war-legend-peek" aria-hidden>
              {items.slice(items.length - hidden).map((f) => (
                <i key={f.id} style={{ background: f.color }} />
              ))}
            </span>
          )}
          {open ? '접기' : `+${hidden}`}
          <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden>
            <path d={open ? 'M2 6.5 5 3.5 8 6.5' : 'M2 3.5 5 6.5 8 3.5'} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
    </div>
  );
}
