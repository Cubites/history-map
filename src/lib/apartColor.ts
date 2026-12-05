/**
 * 바탕과 너무 비슷한 나라 색 띄우기 (2026-12-06, 운영자 사진: 다크 모드 나라 찾기에서 아바스 칼리프국이 땅 바탕과 구분되지 않음).
 * 나라 고유 색(자료의 color)은 그대로 두고, 그릴 때만 밝기를 바꾼다. 쓰는 곳: 미니게임 지도(FindMap·QuizMap), 본 지도(WorldMap의 나라·논쟁 빗금·전쟁 진영 칠하기·속국 테두리·점령 빗금),
 * 판의 색 네모(나라 정보·나라 목록·전쟁 진영 범례)와 전쟁 보기의 진격 화살표·진군로·거점·전투 표시(useApart) — 모두 같은 날 운영자 지시.
 * 색 차이는 OKLab 거리로 잰다(사람 눈에 비슷한 정도에 가깝다). 바탕과의 거리가 NEAR보다 가까우면 색상(a·b)은 두고 밝기(L)만 올려 거리를 APART까지 벌린다.
 * 다크 모드 땅 #34373a 기준으로 걸리는 색은 아바스 칼리프국 #3a3a44, 아프가니스탄 #1f4a5a, 구르 왕조 #5a3a2a, 셀주크 제국 #1d3a66, 팔라 제국 #1a3a6a 다섯 개뿐이다
 * (모두 거리 0.09 미만, 그다음 가까운 색은 0.13). 걸리는 기준을 넓히면(0.2) 동로마·키예프 루스 등 40개가 함께 바뀌어 좁게 잡고, 걸린 색만 확실히 띄운다.
 * 밝은 화면(바탕이 밝을 때)은 아직 건드리지 않는다
 */
import { useMemo } from 'react';
import { useMediaQuery } from './useMediaQuery.ts';

const NEAR = 0.12;
const APART = 0.22;
const cache = new Map<string, string>();

type Lab = [number, number, number];

function hexToLab(hex: string): Lab | null {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  const lin = (c: number) => {
    const x = c / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  const r = lin((n >> 16) & 255);
  const g = lin((n >> 8) & 255);
  const b = lin(n & 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const mm = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * mm - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * mm + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * mm - 0.8086757418 * s,
  ];
}

function labToHex([L, A, B]: Lab): string {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const gamma = (x: number) => {
    const c = Math.min(1, Math.max(0, x));
    const v = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
    return Math.round(v * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${gamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)}${gamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)}${gamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)}`;
}

/** color가 base(그 화면의 땅 바탕색)와 너무 비슷하면 밝기를 올린 색을, 아니면 color를 그대로 돌려준다. 읽을 수 없는 색 형식이면 그대로 */
export function apartFrom(color: string, base: string): string {
  const key = `${color}|${base}`;
  const hit = cache.get(key);
  if (hit) return hit;
  let out = color;
  const c = hexToLab(color);
  const b = hexToLab(base);
  // 밝은 바탕은 건드리지 않는다(위 설명)
  if (c && b && b[0] < 0.5) {
    const chroma2 = (c[1] - b[1]) ** 2 + (c[2] - b[2]) ** 2;
    if (Math.hypot(c[0] - b[0], Math.sqrt(chroma2)) < NEAR) {
      // 색상 차이를 빼고 남은 만큼 밝기로 벌린다
      const dL = Math.sqrt(Math.max(0, APART * APART - chroma2));
      out = labToHex([Math.max(c[0], b[0] + dL), c[1], c[2]]);
    }
  }
  cache.set(key, out);
  return out;
}

/** 판의 색 네모(HTML)용: 지금 화면의 땅 바탕색(--land-unassigned)을 읽어 지도와 같은 색을 돌려주는 함수. 밝은·어두운 화면이 바뀌면 다시 읽는다 */
export function useApart(): (color: string) => string {
  const dark = useMediaQuery('(prefers-color-scheme: dark)');
  return useMemo(() => {
    void dark; // 화면이 바뀌면 바탕색을 다시 읽는다
    const land = getComputedStyle(document.documentElement).getPropertyValue('--land-unassigned').trim();
    return (color: string) => apartFrom(color, land);
  }, [dark]);
}
