// 미니게임 (2026-11-17). 본 지도 위에 덮어 띄우는 화면: 고르기 → 문제(5·10·20개) → 결과.
// 2026-11-23: PC도 휴대폰과 같은 세로 배치로, 휴대폰만 한 창(.mg-win)을 화면 가운데에 띄운다. 뒤에는 누르기 전 화면이 흐리게 비치고,
// 창은 살짝 위에서 내려오며 나타나고 닫을 때는 살짝 올라가며 사라진다(창 밖을 눌러도 닫힘). 휴대폰은 전처럼 화면 전체.
// 가운데 창은 게임 고르기와 결과 화면이다. 시작하기를 누르면 PC도 화면 전체로 넓혀 문제를 풀고(지도 왼쪽·문제 오른쪽의 넓은 배치), 끝나면 가운데 창으로 돌아온다.
// 게임 고르기는 게임 블럭을 누르면 그 블럭이 아래로 펼쳐져(0.3초) 난이도·권역·문제 수·시작 단추가 나오고, 다른 블럭은 접힌다.
// 게임 셋: 나라 이름 맞추기(이 파일), 연도 맞추기(YearGame), 나라 찾기(FindGame). 점수 숫자는 임시값이다(parts.tsx).
// 난이도는 쉬움·보통·어려움 셋이다(2026-11-23). 게임마다 뜻이 다르다: 아래 GAMES의 rule과 각 게임 파일 머리 참고.
import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { geoArea } from 'd3-geo';
import { loadEntityGeometry, type StaticData, type TerritoryFeature } from '../data/staticData.ts';
import { REGION_FILTERS, REGION_FILTER_INFO, type RegionFilter } from '../schema/regions.ts';
import { useAppStore } from '../store/useAppStore.ts';
import { FindGame } from './FindGame.tsx';
import { FindMap } from './FindMap.tsx';
import { QuizMap } from './QuizMap.tsx';
import { YearGame } from './YearGame.tsx';
import { HINT_COST, Hints, POINTS, Result, Status, nearHint, useQuizItems, type Hint, type Outcome, type PlayProps } from './parts.tsx';
import { LEVELS, LEVEL_LABEL, ROUND, ROUNDS, answerNames, buildQuestions, centuryText, chosung, eventHint, isNameAnswer, type Level, type Pool, type Question } from './questions.ts';

type Game = 'name' | 'year' | 'find';
/** rule은 난이도 단추 아래에 한 줄씩 적는 난이도 설명(고른 난이도 것만 보인다). pool은 난이도별로 낼 나라와 모습(questions.ts의 Pool) */
const GAMES: { id: Game; title: string; about: string; rule: Record<Level, string[]>; pool: Record<Level, Pool>; play: (p: PlayProps) => JSX.Element }[] = [
  {
    id: 'name',
    title: '나라 이름 맞추기',
    about: '색칠된 영토를 보고 어느 나라인지 맞추기',
    rule: {
      easy: ['4지선다', '해당 나라의 전성기 영토와 대륙 및 바다 표시'],
      normal: ['4지선다', '해당 나라의 전성기 영토만 표시'],
      hard: ['주관식', '해당 나라의 전성기 영토만 표시'],
    },
    pool: { easy: 'top', normal: 'peak', hard: 'peak' },
    play: NameGame,
  },
  {
    id: 'year',
    title: '연도 맞추기',
    about: '영토 모습을 보고 어느 해인지 맞추기',
    rule: {
      easy: ['몇 세기인지 맞추기', '해당 나라의 전성기 영토와 대륙 및 바다 표시'],
      normal: ['몇 세기인지 맞추기', '해당 나라의 전성기 영토만 표시'],
      hard: ['몇 년도인지 맞추기', '해당 나라의 전성기 영토만 표시'],
    },
    pool: { easy: 'top', normal: 'peak', hard: 'peak' },
    play: YearGame,
  },
  {
    id: 'find',
    title: '나라 찾기',
    about: '이름표 없는 지도에서 나라 찾기',
    rule: {
      easy: ['연도와 권역, 나라 이름을 알려주고 나라 찾기'],
      normal: ['연도와 나라 이름을 알려주고 나라 찾기'],
      hard: ['나라 이름만 보고 나라 찾기'],
    },
    pool: { easy: 'top', normal: 'top', hard: 'any' },
    play: FindGame,
  },
];

/** 창이 닫히며 사라지는 시간(ms). styles.css의 mg-out과 같게 */
const CLOSE_MS = 200;

/** 뒤로 가기 단계: 0 지도, 1 게임 고르기, 2 문제 화면(결과 창 포함), 3 결과 창에서 '지도'로 본 지도 (history의 state에 적어 둔다) */
const historyStep = () => (window.history.state as { mg?: number } | null)?.mg ?? 0;

export function MiniGame({ data, onClose }: { data: StaticData; onClose: () => void }) {
  // 고르기 화면에서 펼친 게임(없으면 모두 접힘). 시작하면 이 게임을 한다
  const [game, setGame] = useState<Game | null>(null);
  /** 마지막으로 펼친 게임 */
  const lastGame = useRef<Game | null>(null);
  const [level, setLevel] = useState<Level>('easy');
  const [region, setRegion] = useState<RegionFilter>('all');
  const [count, setCount] = useState<number>(ROUND);
  const [closing, setClosing] = useState(false);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  // 게임 블럭을 펼치면 그 블럭이 고르기 화면 밖으로 나가지 않게 스크롤을 맞춘다(2026-11-27). 난이도를 바꿔 설명 줄 수가 달라져도 다시 맞춘다.
  // 펼쳐지는 0.3초 동안 기다리지 않고 프레임마다 맞춰, 블럭이 펼쳐지면서 화면이 함께 따라간다(다 펼친 뒤 부드러운 스크롤을 시작하던 것보다 빠름).
  // 게임을 하다가 '처음으로'로 고르기 화면에 돌아왔을 때도(블럭이 펼쳐진 채 다시 그려지고 스크롤은 맨 위) 같은 효과가 돌아 바로 맞춘다
  const cardsRef = useRef<HTMLDivElement>(null);
  const inLobby = questions === null;
  useEffect(() => {
    if (!game || !inLobby) return;
    const until = performance.now() + 340;
    let frame = 0;
    const follow = () => {
      const card = cardsRef.current?.querySelector('.mg-card.on');
      const scroller = cardsRef.current?.parentElement;
      if (card && scroller) {
        const [c, s] = [card.getBoundingClientRect(), scroller.getBoundingClientRect()];
        const margin = 12;
        // 블럭이 화면보다 길면 위 끝을 맞추고, 아니면 넘친 쪽만큼만 옮긴다
        if (c.height + margin * 2 > s.height || c.top < s.top + margin) scroller.scrollTop += c.top - s.top - margin;
        else if (c.bottom > s.bottom - margin) scroller.scrollTop += c.bottom - s.bottom + margin;
      }
      if (performance.now() < until) frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [game, level, inLobby]);
  // 결과 창에서 '지도'를 눌러 본 지도를 보는 중(2026-11-23). 미니게임을 닫지 않고 숨겨 두고 '결과 창으로 돌아가기' 단추만 띄운다.
  // 그 단추를 누르거나 본 지도에서 나라 고름을 풀면(×, Esc, 바다 누르기) 결과 창으로 돌아온다.
  // (2026-12-05) 지도를 볼 때 뒤로 가기 한 단계(3)를 쌓아, 뒤로 가기를 누르면 게임 고르기가 아니라 결과 창으로 돌아온다(아래 onPop).
  // 단추·나라 고름 풀기로 돌아올 때도 그 단계를 되돌려 단계가 어긋나지 않게 한다
  const [away, setAway] = useState(false);
  const backFromMap = () => (historyStep() === 3 ? window.history.back() : setAway(false));
  const selectedId = useAppStore((s) => s.selectedId);
  useEffect(() => {
    if (away && selectedId === null) backFromMap();
  }, [away, selectedId]);
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  // 휴대폰 글자판이 올라오면(보이는 화면이 줄면) 미니게임 화면을 보이는 높이에 맞춰 줄이고 지도 칸을 낮춰, 입력 칸이 글자판 위에 보이게 한다(2026-11-28).
  // 화면이 고정(position: fixed)이라 브라우저가 입력 칸을 알아서 올려 주지 못한다. 줄어든 뒤 입력 칸을 문제 영역 안에서 보이는 자리로 스크롤한다.
  // 글자판이 올라왔는지는 '글자를 적는 칸을 누른 채, 보이는 높이가 지금까지 본 가장 큰 높이보다 120px 넘게 줄었는가'로 본다.
  // window.innerHeight와 견주면 안 된다: 안드로이드 크롬 계열은 innerHeight도 보이는 높이를 따라 줄어 차이가 0이 된다(처음 그렇게 했다가 휴대폰에서 듣지 않았다)
  // (2026-11-28 세 번째 고침) 그래도 휴대폰에서 가려졌다. 두 가지를 더했다.
  // ① 높이 변화를 알려 주지 않는 환경 대비: 손가락 화면에서 입력 칸을 누르고 0.7초가 지나도 보이는 높이가 그대로면, 글자판이 화면 아래 절반을 덮었다고 치고
  //    아래 절반을 비운다(guess). 한 번 그렇게 판정된 기기에서는 다음부터 누르자마자 비운다.
  // ② 입력 칸을 줄어든 화면의 맨 아래 끝이 아니라 가운데로 옮긴다(브라우저가 알려 주는 높이가 실제보다 조금 커도 가리지 않게).
  // 주소에 ?kbdebug 를 붙이면 기기가 내놓는 높이 값들을 화면 위에 적어 준다(또 듣지 않을 때 원인을 보려는 것).
  // (2026-11-29) 지도 위에 겹쳐 놓은 정답 입력 블럭(.mg-dock — 이름 맞추기 어려움, 연도 맞추기)의 입력 칸은 화면을 줄이지 않는다.
  // 그 블럭만 글자판 바로 위로 올렸다가(lift, styles.css의 --kb-lift) 글자판이 닫히면 제자리로 돌린다. 그 밖의 입력 칸(나라 찾기의 연도 칸)은 전처럼 화면을 줄인다
  const [kb, setKb] = useState<{ height: number; top: number; pad: number } | null>(null);
  const [lift, setLift] = useState(0);
  const playingRef = useRef(false);
  const [kbInfo, setKbInfo] = useState('');
  const kbOffAt = useRef(0);
  useEffect(() => {
    const vv = window.visualViewport;
    const debug = window.location.search.includes('kbdebug');
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const full = { width: 0, height: 0 };
    let focusedAt = 0;
    let blind = false;
    let reports = false;
    // (2026-11-29) 글자판의 자리를 브라우저가 직접 알려 주는 기능(VirtualKeyboard, 안드로이드 크롬 계열)이 있으면 그것을 먼저 쓴다.
    // 운영자 휴대폰은 글자판이 올라와도 보이는 높이가 줄지 않아 '알려 주지 않는 기기'(blind)로 판정됐고, 그 길은 0.8초 뒤에야 화면 절반 위로 올리며
    // 글자판이 닫힌 것을 알 수 없어 제자리로 돌아오지 못했다. overlaysContent를 켜면 글자판이 화면을 줄이지 않고 그 위에 겹치며, 자리(boundingRect)와 바뀜(geometrychange)을 알려 준다
    const vk = (navigator as Navigator & { virtualKeyboard?: EventTarget & { overlaysContent: boolean; boundingRect: DOMRect } }).virtualKeyboard;
    let vkWorks = false;
    if (vk) vk.overlaysContent = true;
    const timers: number[] = [];
    const fit = () => {
      const seen = vv ? vv.height : window.innerHeight;
      const top = vv ? vv.offsetTop : 0;
      // 화면을 돌리면(너비가 바뀌면) 기준 높이를 새로 잡는다
      if (full.width !== window.innerWidth) [full.width, full.height] = [window.innerWidth, 0];
      full.height = Math.max(full.height, seen, document.documentElement.clientHeight);
      const el = document.activeElement;
      const typing = el instanceof HTMLInputElement && el.type !== 'range' && !el.disabled && !!el.closest('.mg');
      const shrunk = (!vv || vv.scale < 1.01) && full.height - seen > 120;
      // 글자판의 위 끝(화면 좌표). 한 번이라도 자리를 알려 준 기기는 그 값만 믿는다(닫히면 높이 0)
      // (2026-11-30) 글자판 자리는 '높이'만 믿는다. 처음에는 boundingRect.top을 글자판의 위 끝으로 썼는데 운영자 휴대폰에서 블럭이 화면 밖까지 올라갔다
      // (그 기기의 top이 화면 좌표의 위 끝이 아닌 것으로 봄). 글자판은 늘 화면 아래 끝에 붙으므로 위 끝 = 화면 높이 − 글자판 높이.
      // 높이가 화면의 3/4을 넘으면 기기 픽셀로 준 것으로 보고 배율로 나누고, 그래도 넘으면 믿지 않는다
      const layoutH = document.documentElement.clientHeight || window.innerHeight;
      let vkH = vk ? vk.boundingRect.height : 0;
      if (vkH > layoutH * 0.75) vkH /= window.devicePixelRatio || 1;
      const vkTop = vkH > 60 && vkH <= layoutH * 0.75 ? layoutH - vkH : null;
      if (vkTop !== null) vkWorks = true;
      // 한 번이라도 높이가 줄어든 기기는 높이를 알려 주는 기기다: 뒤로 가기로 글자판만 내렸을 때 아래를 비우면 안 된다
      if (shrunk || vkWorks) [blind, reports] = [false, true];
      else if (!reports && typing && coarse && performance.now() - focusedAt > 450) blind = true;
      const dock = typing ? el.closest<HTMLElement>('.mg-dock') : null;
      // 블럭의 제자리 아래 끝(지도 칸 아래 끝에서 블럭의 bottom 값만큼 위)이 보이는 화면의 아래 끝보다 얼마나 아래인가
      // 보이는 높이가 실제로 줄었으면(브라우저가 화면을 줄였으면) 그 값이 가장 확실하다: 글자판 높이까지 또 빼면 두 번 올리게 된다
      const seenBottom = shrunk ? top + seen : vkWorks ? (vkTop === null ? null : top + vkTop) : blind ? full.height * 0.5 : null;
      const home = dock?.parentElement ? dock.parentElement.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(dock).bottom) || 0) : 0;
      // 어떤 값이 오든 블럭이 보이는 화면 위로 나가지는 않게 한다(블럭의 위 끝이 화면 위 끝에서 8px 아래까지만)
      const liftMax = dock ? Math.max(0, home - dock.offsetHeight - (top + 8)) : 0;
      const liftNow = dock && seenBottom !== null ? Math.round(Math.min(liftMax, Math.max(0, home - seenBottom + 8))) : 0;
      setLift(liftNow);
      const next = !typing || dock ? null
        : shrunk ? { height: seen, top, pad: 0 }
        : vkWorks ? (vkTop === null ? null : { height: Math.round(vkTop), top, pad: 0 })
        : blind ? { height: full.height, top: 0, pad: Math.round(full.height * 0.5) } : null;
      setKb((cur) => {
        if (cur && !next) kbOffAt.current = performance.now();
        return cur && next && cur.height === next.height && cur.top === next.top && cur.pad === next.pad ? cur : next;
      });
      if (debug) setKbInfo(`vv ${Math.round(seen)}@${Math.round(top)} x${vv ? vv.scale.toFixed(2) : '-'} in ${window.innerHeight} cl ${document.documentElement.clientHeight} full ${Math.round(full.height)} ${typing ? 'typing' : '-'} ${coarse ? 'coarse' : 'fine'} ${shrunk ? 'shrunk' : vkWorks ? 'vk' : blind ? 'blind' : 'none'} vk ${vk ? `y${Math.round(vk.boundingRect.y)} h${Math.round(vk.boundingRect.height)}` : 'x'} dpr ${window.devicePixelRatio} sy ${Math.round(window.scrollY)} home ${Math.round(home)} lift ${liftNow}`);
    };
    const focusIn = () => {
      focusedAt = performance.now();
      fit();
      // 높이 변화 알림이 오지 않는 기기를 위해, 글자판이 다 올라올 즈음까지 몇 번 다시 잰다
      for (const ms of [150, 300, 480, 800, 1200]) timers.push(window.setTimeout(fit, ms));
    };
    fit();
    vv?.addEventListener('resize', fit);
    vk?.addEventListener('geometrychange', fit);
    vv?.addEventListener('scroll', fit);
    window.addEventListener('resize', fit);
    document.addEventListener('focusin', focusIn);
    document.addEventListener('focusout', fit);
    return () => {
      vv?.removeEventListener('resize', fit);
      vv?.removeEventListener('scroll', fit);
      vk?.removeEventListener('geometrychange', fit);
      if (vk) vk.overlaysContent = false;
      window.removeEventListener('resize', fit);
      document.removeEventListener('focusin', focusIn);
      document.removeEventListener('focusout', fit);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);
  // 화면이 줄어든 뒤(그려진 뒤)에 입력 칸을 보이는 자리 가운데로 옮긴다. 글자판이 올라오는 동안 높이가 여러 번 바뀌므로 그때마다 다시 맞춘다
  useEffect(() => {
    const el = document.activeElement;
    if (kb && el instanceof HTMLInputElement && el.closest('.mg')) el.scrollIntoView({ block: 'center' });
  }, [kb]);
  const [empty, setEmpty] = useState(false);
  const setYear = useAppStore((s) => s.setYear);
  const selectFocus = useAppStore((s) => s.selectFocus);

  const start = () => {
    const qs = buildQuestions(data, GAMES.find((g) => g.id === game)?.pool[level] ?? 'top', region, count);
    setEmpty(!qs.length);
    setOutcomes([]);
    setQuestions(qs.length ? qs : null);
    // 뒤로 가기 한 단계(문제 화면)를 쌓는다. 결과 창의 '다시 하기'는 이미 그 단계에 있다
    if (qs.length && historyStep() !== 2) window.history.pushState({ mg: 2 }, '');
  };
  /** 본 지도를 그 나라·그 해로 옮기고 게임을 닫는다 */
  /** 닫기: PC는 창이 살짝 올라가며 사라진 뒤 닫는다(휴대폰은 화면 전체라 바로) */
  const closeNow = () => {
    if (closing) return;
    if (!window.matchMedia('(min-width: 861px)').matches) return onClose();
    setClosing(true);
    window.setTimeout(onClose, CLOSE_MS);
  };
  // ── 뒤로 가기(2026-11-29): 열 때 한 단계(1: 게임 고르기), 시작할 때 한 단계(2: 문제 화면)를 history에 쌓는다.
  //    뒤로 가기를 누르면 문제 화면 → 게임 고르기 → 지도 차례로 돌아간다. 화면의 단추(집 모양·지도로)도 같은 길로 되돌아가 단계가 어긋나지 않는다.
  //    되돌아간 자리의 주소는 열기 전 것이라, 그 사이 바뀐 주소(href)를 다시 적어 준다
  const closeRef = useRef(closeNow);
  closeRef.current = closeNow;
  const hrefRef = useRef(window.location.href);
  useEffect(() => {
    hrefRef.current = window.location.href;
  });
  useEffect(() => {
    if (historyStep() !== 1) window.history.pushState({ mg: 1 }, '');
    const onPop = (e: PopStateEvent) => {
      const step = (e.state as { mg?: number } | null)?.mg ?? 0;
      window.history.replaceState(e.state, '', hrefRef.current);
      // 앞으로 가기로 문제 화면 단계에 왔는데 문제가 없으면(이미 버린 판) 한 단계 되돌린다.
      // 앞으로 가기로 결과 창의 지도 단계(3)에 오면 그 지도는 이미 닫았으므로 결과 창 단계로 되돌린다
      if (step >= 3) return void window.history.back();
      if (step === 2) {
        if (!playingRef.current) window.history.back();
        else setAway(false);
        return;
      }
      if (step === 1) {
        setQuestions(null);
        setAway(false);
      } else closeRef.current();
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  /** 게임 고르기 화면으로 */
  const toLobby = () => (historyStep() === 2 ? window.history.back() : setQuestions(null));
  /** 지도로(닫기) */
  const close = () => {
    hrefRef.current = window.location.href;
    const step = historyStep();
    if (step > 0) window.history.go(-step);
    else closeNow();
  };
  const viewOnMap = (q: Question) => {
    setYear(q.year);
    selectFocus(q.entity.id);
    close();
  };

  /** 결과 창에서: 본 지도를 그 나라·그 해로 옮기고, 미니게임은 닫지 않고 숨긴다 */
  const viewFromResult = (q: Question) => {
    setYear(q.year);
    selectFocus(q.entity.id);
    if (historyStep() === 2) window.history.pushState({ mg: 3 }, '');
    setAway(true);
  };

  const Play = GAMES.find((g) => g.id === game)?.play;
  const index = outcomes.length;
  const done = questions !== null && index >= questions.length;
  const playing = questions !== null && !done;
  playingRef.current = questions !== null;
  const playingGame = GAMES.find((g) => g.id === game);
  // 단추는 지도 칸(.app-main) 안에 넣어 지도 영역의 위 가운데에 둔다(화면 전체의 가운데가 아님: PC는 왼쪽에 나라 정보 칸이 있다)
  if (away)
    return createPortal(
      <button className="mg-return" onClick={backFromMap}>
        결과 창으로 돌아가기
      </button>,
      document.querySelector('.app-main') ?? document.body,
    );
  return (
    // 바깥(.mg)은 뒤 화면을 흐리게 덮는 막: 창 밖을 누르면 닫는다 (결과 창에서는 닫지 않는다: 잘못 눌러 결과를 잃지 않게, 2026-11-23)
    // 문제를 푸는 동안은 .playing: PC에서 창을 화면 전체로 넓힌다(2026-11-23). 결과는 게임 고르기와 같은 가운데 창으로 돌아온다
    <div className={`mg${questions && !done ? ' playing' : ''}${closing ? ' closing' : ''}${kb ? ' kb' : ''}${kb?.pad ? ' guess' : ''}`} style={kb ? (kb.pad ? { paddingBottom: kb.pad } : { top: kb.top, bottom: 'auto', height: kb.height }) : lift ? ({ '--kb-lift': `${lift}px` } as CSSProperties) : undefined} onClick={(e) => e.target === e.currentTarget && !done && !kb && !lift && performance.now() - kbOffAt.current > 600 && close()}>
      {kbInfo && <div className="mg-kbinfo">{kbInfo}</div>}
    <div className="mg-win" role="dialog" aria-label="미니게임">
      {/* 문제를 푸는 동안(.in-game)에는 '미니게임' 옆에 게임 이름과 난이도를 적는다(2026-11-29, 전에는 그 아래 상태 줄에 있었다) */}
      <header className={`mg-top${playing ? ' in-game' : ''}`}>
        <strong>미니게임{playing && playingGame ? ' -' : ''}</strong>
        {playing && playingGame && (
          <span className="mg-top-game">
            <b>{playingGame.title}</b>
            <span className="mg-level">{LEVEL_LABEL[level]}</span>
          </span>
        )}
        {questions && (
          <button className="mg-ghost mg-home" aria-label="처음으로" title="처음으로" onClick={toLobby}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3.5 11.5 12 4l8.5 7.5" />
              <path d="M5.5 10v9.5h4.5v-5.5h4v5.5h4.5V10" />
            </svg>
          </button>
        )}
        <button className="mg-ghost mg-back" aria-label="지도로" onClick={close}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z" />
            <path d="M9 4v13.5M15 6.5V20" />
          </svg>
          <span>지도로</span>
        </button>
      </header>
      {!questions && (
        <div className="mg-lobby">
          <div className="mg-cards" ref={cardsRef}>
            {GAMES.map((g) => {
              const open = g.id === game;
              return (
                <section key={g.id} className={`mg-card${open ? ' on' : ''}`}>
                  {/* 블럭 머리: 누르면 이 게임만 펼치고(다른 게임은 접힘), 펼친 게임을 다시 누르면 접는다 */}
                  <button className="mg-card-head" aria-expanded={open} onClick={() => {
                    // 다른 게임을 펼치면 난이도·권역·문제 수를 처음 값으로 되돌린다(2026-11-28). 같은 게임을 접었다 펴는 것은 그대로 둔다
                    if (!open && lastGame.current !== g.id) {
                      setLevel('easy');
                      setRegion('all');
                      setCount(ROUND);
                    }
                    if (!open) lastGame.current = g.id;
                    setGame(open ? null : g.id);
                    setEmpty(false);
                  }}>
                    <h3>{g.title}</h3><p>{g.about}</p>
                  </button>
                  <div className="mg-card-body" aria-hidden={!open}>
                    <div className="mg-setup">
                      <div className="mg-field">
                        <span>난이도</span>
                        <span className="mg-seg mg-seg-3">
                          {LEVELS.map((l) => <button key={l} aria-pressed={level === l} onClick={() => setLevel(l)}>{LEVEL_LABEL[l]}</button>)}
                        </span>
                        <p className="mg-sub mg-rule">{g.rule[level].map((line) => <span key={line}>{line}</span>)}</p>
                      </div>
                      <label className="mg-field">
                        <span>권역</span>
                        <select value={region} onChange={(e) => setRegion(e.target.value as RegionFilter)}>
                          <option value="all">모든 권역</option>
                          {REGION_FILTERS.map((id) => <option key={id} value={id}>{REGION_FILTER_INFO[id].label}</option>)}
                        </select>
                      </label>
                      <div className="mg-field">
                        <span>문제 수</span>
                        <span className="mg-seg mg-seg-3">
                          {ROUNDS.map((n) => <button key={n} aria-pressed={count === n} onClick={() => setCount(n)}>{n}개</button>)}
                        </span>
                      </div>
                      <button className="mg-primary" onClick={start}>시작하기</button>
                      {open && empty && <p className="mg-warn">이 조건에 맞는 문제가 없습니다. 권역을 바꿔 보세요.</p>}
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}
      {questions && !done && Play && (
        <Play
          key={index}
          data={data}
          q={questions[index]}
          level={level}
          total={questions.length}
          outcomes={outcomes}
          onView={viewOnMap}
          onNext={(o) => setOutcomes([...outcomes, o])}
        />
      )}
      {questions && done && game && <End game={game} outcomes={outcomes} onAgain={start} onLobby={toLobby} onView={viewFromResult} />}
    </div>
    </div>
  );
}

/** 옆 나라 힌트의 차례(셋째). 보통·어려움은 이 힌트가 둘레의 육지·바다도 함께 연다 */
const NEAR_AT = 3;

/** 1번 게임: 나라 이름 맞추기 (쉬움·보통은 4지선다, 어려움은 이름을 적는 주관식) */
/** 보기 이름: 끝의 괄호 부분을 따로 감싼다(2026-11-29). 평소에는 모양이 그대로이고, 좁은 화면(340px 아래, styles.css)에서만
 *  괄호를 작고 옅게 쓰고 '(묶음)'은 숨겨, 폭 320 휴대폰(글자 확대를 켠 아이폰 등)에서도 모든 이름이 한 줄에 들어가게 한다 */
function optionName(name: string) {
  const m = name.match(/^(.*?)\s*(\([^)]*\))\s*$/);
  if (!m) return <span>{name}</span>;
  return <span>{m[1]} <small className={m[2] === '(묶음)' ? 'grp' : undefined}>{m[2]}</small></span>;
}

function NameGame({ data, q, level, total, outcomes, onNext }: PlayProps) {
  const hard = level === 'hard';
  // 도형 묶음은 '하나 꺼내기'만 쓴다: 본 저장소 최신 코드는 Map 대신 하나씩만 꺼내는 묶음(LazyMap)을 주므로 둘 다에 맞춘다 (2026-11-19)
  const [geo, setGeo] = useState<{ get(key: string): TerritoryFeature | undefined } | null>(null);
  /** 낸 답: 4지선다는 고른 나라의 id, 어려움은 적은 이름 */
  const [picked, setPicked] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [opened, setOpened] = useState(0);

  // 최소·최대 영토 힌트에 쓸 이 나라의 모든 시기 도형
  useEffect(() => {
    let on = true;
    loadEntityGeometry('mid', q.entity.id).then((g) => on && setGeo(g)).catch(() => {});
    return () => {
      on = false;
    };
  }, [q]);

  // 힌트 2: 가장 작았을 때와 가장 컸을 때 (구면 넓이로 고른다)
  const extremes = useMemo(() => {
    if (!geo) return null;
    // 이 나라의 영토 열쇠를 목록에서 찾아 하나씩 꺼낸다 (묶음에서 전부 훑는 기능은 최신 코드에 없다)
    const versions = data.territories
      .filter((t) => t.entityId === q.entity.id)
      .map((t) => geo.get(t.key))
      .filter((f): f is TerritoryFeature => f !== undefined)
      .map((feature) => ({ feature, area: geoArea(feature) }))
      .sort((a, b) => a.area - b.area);
    return versions.length ? { min: versions[0].feature, max: versions[versions.length - 1].feature, one: versions.length === 1 } : null;
  }, [geo, data, q]);

  // 힌트 3: 옆 나라를 지도에 이름과 함께 그린다. 보통·어려움은 그때까지 국경선만 보인다
  const showNear = opened >= NEAR_AT;
  const bare = level !== 'easy' && !showNear;
  const { items, labels, near } = useQuizItems(data, q, showNear);
  const start = useMemo(() => ({ bbox: q.version.bbox }), [q]);
  const event = useMemo(() => eventHint(data, q), [data, q]);
  const names = useMemo(() => answerNames(q.entity), [q]);
  const hints: Hint[] = [
    ['시대', `${centuryText(q.year)}의 모습입니다.`],
    ['최소 영토와 최대 영토', extremes ? (
      extremes.one ? '이 나라는 지도에서 영토가 한 가지 모습뿐입니다.' : (
        // 국경선만 보이는 동안에는 작은 지도도 국경선만 그린다 (둘레의 육지·바다는 다음 힌트)
        <span className="mg-minis">
          <figure><QuizMap fit={extremes.max} main={{ feature: extremes.min, color: q.entity.color }} zoomOut={0.8} bare={bare} /><figcaption>가장 작았을 때</figcaption></figure>
          <figure><QuizMap fit={extremes.max} main={{ feature: extremes.max, color: q.entity.color }} zoomOut={0.8} bare={bare} /><figcaption>가장 컸을 때</figcaption></figure>
        </span>
      )
    ) : '불러오는 중…'],
    nearHint(level !== 'easy', near.length > 0),
    ['역사적 사건', event ?? '이 나라에 걸린 사건이 없습니다.'],
    // 어려움의 마지막 힌트: 정답으로 치는 이름 전부의 초성
    ...(hard ? [['초성', names.map(chosung).join(' 또는 ')] as Hint] : []),
  ];

  const points = Math.max(0, POINTS - HINT_COST * opened);
  const ok = picked !== null && (hard ? isNameAnswer(q.entity, picked) : picked === q.entity.id);
  // 4지선다는 숫자 글쇠 1~4로 고른다
  useEffect(() => {
    if (hard) return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (picked === null && n >= 1 && n <= q.options.length) setPicked(q.options[n - 1].id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (picked === null && text.trim()) setPicked(text.trim());
  };

  const question = <>화면의 <em>나라 이름</em>은?</>;
  return (
    // 어려움(.tall): 가이드·정답 입력이 지도 위로 올라가 아래 영역에는 힌트만 남으므로, 그만큼 지도를 높이고 아래 영역을 줄인다(styles.css)
    <div className={`mg-game${hard ? ' tall' : ''}`}>
      <Status total={total} outcomes={outcomes} question={question} />
      <div className="mg-mapwrap has-dock">
        {/* 육지·바다가 보이는 동안에는(쉬움은 처음부터, 보통·어려움은 옆 나라 힌트를 연 뒤) 본 지도처럼 끌어서 옮기고 확대할 수 있다 */}
        <FindMap items={items} start={start} mainId={q.entity.id} labels={labels} bare={bare} detail padBottom={hard ? 124 : 0} />
        {/* 지도 아래쪽에 겹쳐 놓는 자리(2026-11-29): 답한 뒤의 결과 상자, 그 아래에 어려움의 가이드·정답 입력 블럭 */}
        <div className="mg-dock">
          {picked !== null && (
            <Result
              ok={ok}
              title={ok ? '정답입니다' : hard ? `정답 : ${q.entity.names.ko}` : `정답: ${q.options.findIndex((o) => o.id === q.entity.id) + 1}번`}
              last={outcomes.length + 1 === total}
              onNext={() => onNext({ q, ok, hints: opened, points: ok ? points : 0 })}
            />
          )}
          {hard && (
            <div className="mg-answer">
              <p className="mg-note">
                <span>띄어쓰기 무관, 허용 정답 다수</span>
                <span>예: '잉카 제국'은 '잉카'만 적어도 정답</span>
              </p>
              <form className="mg-year mg-name" onSubmit={submit}>
                <input aria-label="나라 이름" placeholder="나라 이름" value={text} disabled={picked !== null} onChange={(e) => setText(e.target.value)} />
                <button className="mg-primary" disabled={picked !== null || !text.trim()}>제출</button>
              </form>
            </div>
          )}
        </div>
      </div>
      <aside className="mg-panel">
        <p className="mg-q">{question}</p>
        {hard ? null : (
          <div className="mg-opts">
            {q.options.map((o, i) => (
              <button
                key={o.id}
                // 고른 보기(.picked)는 한 번 움직인다: 맞으면 위로 튕기고 틀리면 좌우로 흔들린다(2026-11-28)
                className={picked === null ? '' : `${o.id === q.entity.id ? 'right' : o.id === picked ? 'wrong' : ''}${o.id === picked ? ' picked' : ''}`}
                disabled={picked !== null}
                onClick={() => picked === null && setPicked(o.id)}
              >
                <kbd>{i + 1}</kbd>{optionName(o.names.ko)}
              </button>
            ))}
          </div>
        )}
        <Hints hints={hints} opened={opened} answered={picked !== null} onOpen={() => setOpened(opened + 1)} />
      </aside>
    </div>
  );
}

function End({ outcomes, onAgain, onLobby, onView }: { game: Game; outcomes: Outcome[]; onAgain: () => void; onLobby: () => void; onView: (q: Question) => void }) {
  const score = outcomes.reduce((sum, o) => sum + o.points, 0);
  return (
    <div className="mg-end">
      <h2>최종 결과</h2>
      <div className="mg-score">
        <div className="main"><span>점수</span><b>{score} <small>/ {outcomes.reduce((sum, o) => sum + (o.max ?? POINTS), 0)}</small></b></div>
        <div><span>정답</span><b>{outcomes.filter((o) => o.ok).length} <small>/ {outcomes.length}</small></b></div>
      </div>
      <div className="mg-log">
        {/* 2026-11-23: 가장 긴 연속 정답·연 힌트 칸과 표의 출제한 해·힌트 열을 뺐다 */}
        <div className="hd"><span /><span>나라</span><span>점수</span><span /></div>
        {outcomes.map((o, i) => (
          <div key={i}>
            <span className={`mark${o.ok ? '' : ' no'}`}>{o.ok ? '○' : '×'}</span>
            <b>{o.q.entity.names.ko}</b>
            <span>{o.points}점</span>
            <button className="mg-link" onClick={() => onView(o.q)}>지도</button>
          </div>
        ))}
      </div>
      {/* 오른쪽 끝에 '다시 하기', 그 왼쪽에 '게임 고르기' (2026-11-23) */}
      <div className="mg-row mg-row-end">
        <button className="mg-ghost" onClick={onLobby}>게임 고르기</button>
        <button className="mg-primary" onClick={onAgain}>다시 하기</button>
      </div>
    </div>
  );
}
