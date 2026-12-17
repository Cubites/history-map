// 지도 시점 (DESIGN.md §3). 면적 보존 도법(Equal Earth)에서 보고 있는 경도를 항상 중앙 경선으로 둔다.
// 옆으로 움직이면 지도를 밀어내는 대신 도법을 회전시키므로, 보는 곳은 늘 왜곡이 가장 작은 중심에 온다.
// 확대하면 람베르트 정적 방위 도법(보는 곳 중심)으로 부드럽게 바뀌어 고위도 지역의 모양도 바로잡는다 (D13, §3.1).
import {
  geoAzimuthalEqualAreaRaw,
  geoEqualEarth,
  geoEqualEarthRaw,
  geoProjection,
  type GeoProjection,
  type GeoRawProjection,
} from 'd3-geo';
import type { LonLat } from '../schema/index.ts';
import { REGION_FILTERS, REGION_FILTER_INFO, type RegionFilter, type RegionFilterUnit } from '../schema/regions.ts';

/**
 * cover(2026-11-26): 지도 아래쪽을 늘 가리는 높이(px). 휴대폰에서 지도가 나라 정보 판 뒤까지 깔릴 때 WorldMap이 넣는다(없으면 0).
 * 세계가 화면보다 낮을 때 세로 가운데를 판 위 보이는 곳 기준으로 잡는 데 쓴다(constrain)
 */
export type Size = { width: number; height: number; cover?: number };

/**
 * 시점. 세로 위치와 (세계가 화면보다 좁을 때의) 가로 위치는 화면 픽셀로 둔다.
 * 지도 끝을 화면 경계에 붙이는 계산(constrain)을 픽셀 단위로 정확하게 하기 위해서다.
 */
export interface View {
  /** 중앙 경선의 경도 */
  lon: number;
  /** 확대 배율. 1이면 세계 전체가 화면에 들어온다 */
  k: number;
  /** 적도가 놓인 화면 y 좌표(px) */
  ty: number;
  /** 중앙 경선이 화면 가운데에서 벗어난 거리(px). 세계가 화면보다 좁을 때만 0이 아닐 수 있다 */
  dx: number;
}

/** 경위도와 배율로 적은 시점 (버튼 이동, 애니메이션용) */
export interface GeoView {
  lon: number;
  lat: number;
  k: number;
}

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 60;
/** 최대로 축소했을 때 세계가 화면 가로나 세로 한쪽에 꼭 맞도록 여백을 두지 않는다 */
const PADDING = 0;

/** 첫 화면과 "동아시아" 버튼이 보여줄 범위 (DESIGN.md D5). 권역 필터의 '한국·동아시아'와 같은 범위다 (regions.ts) */
export const EAST_ASIA_BOUNDS: [[west: number, south: number], [east: number, north: number]] = REGION_FILTER_INFO['east-asia'].bounds!;
export const DEFAULT_LON = 117;

// 축척 1일 때 세계 타원의 반폭·반높이와 적도에서 경도 1°의 폭 (Equal Earth는 적도에서 x가 경도에 비례)
const unit = geoEqualEarth().scale(1).translate([0, 0]);
const HALF_WIDTH = unit([180, 0])![0];
const HALF_HEIGHT = -unit([0, 90])![1];
const EQUATOR_PER_DEGREE = unit([1, 0])![0];

/** 배율 1에서 세계가 화면에 꼭 맞는 축척 */
export function baseScale({ width, height }: Size): number {
  return geoEqualEarth().fitExtent([[PADDING, PADDING], [width - PADDING, height - PADDING]], { type: 'Sphere' }).scale();
}

/**
 * 우리 데이터는 점이 이미 촘촘하므로 기본은 곡선 보정(적응형 재표본화)을 끈다. 측정 결과 계산이 약 40% 줄었다.
 * 점이 적은 지구 테두리와 이음새에서 잘린 면은 곡선 보정이 없으면 직선이 되어 타원이 각지고
 * 육지가 테두리 밖으로 튀어나오므로, 그런 곳에만 `precise`로 곡선 보정을 켠 투영을 쓴다.
 */
export function createProjection(size: Size, s0: number, view: View, precise = false): GeoProjection {
  const t = regionalBlend(size, s0, view.k);
  const world = worldProjection(size, s0, view, precise);
  if (t === 0) return world;
  // 화면 가운데의 땅은 도법이 바뀌어도 그대로 가운데에 있도록, Equal Earth 기준 중심 위도를 구해 그 점을 가운데에 둔다
  const center = world.invert!([size.width / 2 + view.dx, size.height / 2]);
  const lat = center && Number.isFinite(center[1]) ? center[1] : 0;
  const projection = geoProjection(blendRaw(t))
    // Equal Earth는 경도 180° 선(이음새)을 따라 자르지만, 방위 도법에서는 그 선이 한 줄로 겹쳐 지도가 사라진다.
    // 지역 도법이 절반 넘게 섞이면 중심에서 170° 떨어진 원으로 자른다 (이 축척에서는 화면 밖).
    .clipAngle(t >= 0.5 ? 170 : null)
    // 지역 도법이 섞일수록 보는 위도를 도법의 중심으로 옮긴다 (t=1이면 보는 곳이 정중앙, 북쪽이 위)
    .rotate([-view.lon, -lat * t])
    .scale(s0 * view.k)
    .translate([size.width / 2, size.height / 2])
    .precision(precise ? Math.SQRT1_2 : 0);
  const [x, y] = projection([view.lon, lat])!;
  return projection.translate([size.width + view.dx - x, size.height - y]);
}

/** 세계 지도: 가로로만 회전하는 Equal Earth */
function worldProjection(size: Size, s0: number, view: View, precise: boolean): GeoProjection {
  return geoEqualEarth()
    .rotate([-view.lon, 0])
    .scale(s0 * view.k)
    .translate([size.width / 2 + view.dx, view.ty])
    .precision(precise ? Math.SQRT1_2 : 0);
}

// ── 확대하면 지역 도법으로 (DESIGN.md §3.1 D13) ─────────────────
/**
 * 지도 축척(s0·k)이 화면의 긴 변의 이 비율에 이르면 지역 도법을 섞기 시작해서, 끝 비율에서 완전히 바꾼다.
 * 배율(k) 대신 화면 크기에 대한 비율로 정해, 좁은 모바일 화면에서도 지구 반대편 가장자리가 보이기 전에 바뀌지 않게 한다.
 * (PC 2096×1102에서 대략 배율 2.5~3.5, 성능 측정 기준)
 */
const BLEND_START = 0.45;
const BLEND_END = 0.65;

/** 지역 도법이 섞인 정도 (0: Equal Earth, 1: 람베르트 정적 방위 도법) */
export function regionalBlend(size: Size, s0: number, k: number): number {
  const ratio = (s0 * k) / Math.max(size.width, size.height);
  const x = clamp((ratio - BLEND_START) / (BLEND_END - BLEND_START), 0, 1);
  return x * x * (3 - 2 * x); // smoothstep: 양 끝에서 부드럽게
}

const blendCache = new Map<number, GeoRawProjection>();

/**
 * 두 도법의 좌표를 t 비율로 섞는다. 둘 다 면적을 보존하는 도법이라 섞은 도법도 면적 왜곡이 작다.
 * 섞은 도법은 역변환 공식이 없어서 뉴턴법으로 푼다 (나라 클릭, 끌기, 화면 밖 판정에 필요).
 */
function blendRaw(t: number): GeoRawProjection {
  if (t >= 1) return geoAzimuthalEqualAreaRaw;
  const key = Math.round(t * 1000) / 1000;
  const hit = blendCache.get(key);
  if (hit) return hit;
  const raw: GeoRawProjection = (lambda, phi) => {
    const a = geoEqualEarthRaw(lambda, phi);
    let b = geoAzimuthalEqualAreaRaw(lambda, phi);
    // 보는 곳의 정반대 점(대척점)은 방위 도법에서 바깥 원 전체에 해당해 d3가 늘 오른쪽 끝 [2, 0]을 돌려준다.
    // 지구 테두리를 그릴 때는 왼쪽 끝(경도 −180°, 위도 0°)도 이 점이라, 그대로 섞으면 테두리 왼쪽이 화면 안으로 접혀
    // 지도 왼쪽 끝에 빈 삼각형이 보였다(PC에서 축척 500 km 무렵, 2026-11-23). 왼쪽이면 왼쪽 끝 [-2, 0]으로 둔다
    if (lambda < 0 && 1 + Math.cos(lambda) * Math.cos(phi) < 1e-12) b = [-2, 0];
    return [a[0] * (1 - key) + b[0] * key, a[1] * (1 - key) + b[1] * key];
  };
  raw.invert = (x, y) => {
    // 더 많이 섞인 쪽 도법의 역변환으로 시작점을 잡는다
    const start = (key < 0.5 ? geoEqualEarthRaw.invert! : geoAzimuthalEqualAreaRaw.invert!)(x, y);
    let [lambda, phi] = start;
    const h = 1e-7;
    for (let i = 0; i < 12; i++) {
      const [fx, fy] = raw(lambda, phi);
      const ex = fx - x;
      const ey = fy - y;
      if (Math.abs(ex) < 1e-10 && Math.abs(ey) < 1e-10) break;
      const [ax, ay] = raw(lambda + h, phi);
      const [bx, by] = raw(lambda, phi + h);
      const a = (ax - fx) / h, c = (ay - fy) / h, b = (bx - fx) / h, d = (by - fy) / h;
      const det = a * d - b * c;
      if (!Number.isFinite(det) || Math.abs(det) < 1e-12) return [NaN, NaN];
      lambda -= (d * ex - b * ey) / det;
      phi -= (-c * ex + a * ey) / det;
    }
    return [lambda, phi];
  };
  if (blendCache.size > 256) blendCache.clear();
  blendCache.set(key, raw);
  return raw;
}

export function normalizeLon(lon: number): number {
  return ((((lon + 180) % 360) + 360) % 360) - 180;
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/**
 * 축소했을 때 지도 밖 빈 곳이 보이지 않도록 지도 끝을 화면 경계에 붙인다 (DESIGN.md §6.6).
 * - 세로: 위·아래 끝이 화면 안으로 들어오면 그 경계에 붙이고, 지도가 화면보다 낮으면 세로 가운데(아래가 가려져 있으면 보이는 곳의 가운데)에 둔다.
 * - 가로: 세계가 화면보다 넓으면 좌우가 회전으로 이어지므로 끝이 없다. 세계가 화면보다 좁을 때만
 *   회전 대신 옮기고, 왼쪽·오른쪽 끝이 화면 안으로 들어오면 그 경계에 붙인다.
 */
export function constrain(size: Size, s0: number, view: View): View {
  const k = clamp(view.k, MIN_ZOOM, MAX_ZOOM);
  const halfWidth = HALF_WIDTH * s0 * k;
  const halfHeight = HALF_HEIGHT * s0 * k;
  let { lon, dx, ty } = view;

  if (2 * halfWidth <= size.width) {
    const room = size.width / 2 - halfWidth;
    dx = clamp(dx, -room, room);
  } else if (dx !== 0) {
    // 확대해서 세계가 화면보다 넓어지면 가로 어긋남을 도법 회전으로 넘겨 화면이 튀지 않게 한다
    lon -= dx / (EQUATOR_PER_DEGREE * s0 * k);
    dx = 0;
  }

  // 아래쪽이 가려져 있으면(size.cover, 휴대폰의 나라 정보 판) 가린 곳을 뺀 보이는 높이의 가운데에 둔다(2026-11-26).
  // 세계가 보이는 높이보다는 높고 화면 전체보다는 낮은 동안에는 위 끝을 화면 위 끝에 붙인다(두 경우 사이가 끊기지 않게)
  const shownHeight = size.height - (size.cover ?? 0);
  if (2 * halfHeight <= shownHeight) {
    ty = shownHeight / 2;
  } else if (2 * halfHeight <= size.height) {
    ty = halfHeight;
  } else {
    // 지역 도법이 섞일수록 끝 제한을 풀어, 다 바뀌면 극점이 화면 가운데까지 올 수 있게 한다.
    // 끝 제한은 Equal Earth 기준이라, 그대로 두면 극지방을 세로로 누르는 세계 도법의 특성 때문에
    // 확대할수록 극점이 화면 밖으로 밀려난다 (확대 10배에서 북극이 화면 위로 약 680px 밖).
    // 극점 바로 위(세계 타원 밖)는 역변환이 불안정하므로 극점에서 0.5px 앞까지만 허용한다
    const slack = regionalBlend(size, s0, k) * (size.height / 2 - 0.5);
    ty = clamp(ty, size.height - halfHeight - slack, halfHeight + slack);
  }
  return { lon: normalizeLon(lon), k, ty, dx };
}

/**
 * 경위도 시점을 화면 시점으로. 해당 위도가 화면 가운데에 오게 한다.
 * 배율은 먼저 한도(MIN_ZOOM~MAX_ZOOM) 안으로 맞춘 뒤 세로 위치를 구한다(2026-11-21). 전에는 한도 넘는 배율로 위치를 구하고 constrain이 배율만 깎아,
 * 범위가 좁은 전쟁(후삼국 통일 전쟁·정묘호란·봉오동·청산리)을 폭 좁은 휴대폰에서 열면 필요한 배율이 60을 넘어 화면이 북쪽으로 수백 px 밀렸다
 */
export function toView(size: Size, s0: number, { lon, lat, k: wanted }: GeoView): View {
  const k = clamp(wanted, MIN_ZOOM, MAX_ZOOM);
  // 시점(ty)은 Equal Earth 기준으로 정의되므로 세계 도법으로 계산한다
  const projection = worldProjection(size, s0, { lon, k, ty: 0, dx: 0 }, false);
  const y = projection([lon, lat])![1];
  return constrain(size, s0, { lon, k, ty: size.height / 2 - y, dx: 0 });
}

/** 화면 가운데의 위도 */
export function centerLat(size: Size, s0: number, view: View): number {
  const projection = worldProjection(size, s0, view, false);
  const p = invertPoint(projection, [size.width / 2 + view.dx, size.height / 2]);
  return p ? p[1] : 0;
}

export function toGeoView(size: Size, s0: number, view: View): GeoView {
  return { lon: view.lon, lat: centerLat(size, s0, view), k: view.k };
}

/** 경위도 범위가 화면에 꽉 차는 시점. 화면 비율(PC 가로, 모바일 세로)에 따라 배율이 달라진다 */
export function fitBounds(size: Size, s0: number, [[west, south], [east, north]]: typeof EAST_ASIA_BOUNDS): View {
  const center = { lon: (west + east) / 2, lat: (south + north) / 2 };
  const projection = createProjection(size, s0, toView(size, s0, { ...center, k: 1 }));
  const points = [[west, south], [west, north], [east, south], [east, north], [center.lon, north], [center.lon, south]]
    .map((p) => projection(p as LonLat)!);
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const k = 0.95 * Math.min(size.width / (Math.max(...xs) - Math.min(...xs)), size.height / (Math.max(...ys) - Math.min(...ys)));
  return toView(size, s0, { ...center, k });
}

/** 나라로 옮길 때 보여 줄 가장 좁은 범위(경위도 °). 모나코·산마리노 같은 작은 나라도 둘레 지역과 함께 보이게 한다 */
const FOCUS_MIN_SPAN = 8;
/** 나라로 옮길 때 영토 둘레에 두는 여백(범위 폭에 대한 비율, 한쪽) */
const FOCUS_MARGIN = 0.15;
/** 나라로 옮길 때의 최대 배율. 작은 나라도 지나치게 크게 확대하지 않는다 */
const FOCUS_MAX_ZOOM = 24;

/**
 * 검색에서 고른 나라(또는 사건의 나라) 영토가 화면에 알맞게 들어오는 시점 (2026-11-11).
 * 범위에 여백을 두고, 너무 좁으면 FOCUS_MIN_SPAN까지 넓히며, 배율은 FOCUS_MAX_ZOOM을 넘지 않는다.
 * 큰 나라는 영토 전체가 보이도록 축소하고, 작은 나라는 둘레와 함께 보이도록 확대한다
 */
export function fitFocus(size: Size, s0: number, [west, south, east, north]: [number, number, number, number]): View {
  const lonSpan = Math.max(FOCUS_MIN_SPAN, (east - west) * (1 + 2 * FOCUS_MARGIN));
  const latSpan = Math.max(FOCUS_MIN_SPAN * 0.6, (north - south) * (1 + 2 * FOCUS_MARGIN));
  const lon = (west + east) / 2;
  const lat = (south + north) / 2;
  const s = Math.max(-85, lat - latSpan / 2);
  const n = Math.min(85, lat + latSpan / 2);
  const view = fitBounds(size, s0, [[lon - lonSpan / 2, s], [lon + lonSpan / 2, n]]);
  if (view.k <= FOCUS_MAX_ZOOM) return view;
  return toView(size, s0, { lon, lat, k: FOCUS_MAX_ZOOM });
}

/** 화면 한 점의 경위도. 지도 바깥(세계 타원 밖)이면 null */
export function invertPoint(projection: GeoProjection, point: [number, number]): LonLat | null {
  const p = projection.invert?.(point);
  if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) return null;
  const back = projection(p);
  // 타원 밖의 점은 역변환이 엉뚱한 값을 돌려주므로 다시 투영해서 확인한다
  if (!back || Math.hypot(back[0] - point[0], back[1] - point[1]) > 1) return null;
  return p as LonLat;
}

/** 해당 위도에서 경도 1°가 화면에서 차지하는 폭(px) */
export function pxPerDegree(projection: GeoProjection, view: View, lat: number): number {
  const a = projection([view.lon - 0.5, lat]);
  const b = projection([view.lon + 0.5, lat]);
  return a && b ? Math.abs(b[0] - a[0]) : 1;
}

/**
 * 확대·축소 (휠·핀치·버튼). `anchor`는 확대 기준점(포인터)의 화면 좌표.
 * 먼저 recenter로 근사한 뒤, 기준점 아래에 있던 땅이 다시 기준점 아래로 오도록 시점을 보정한다.
 * 도법이 회전하고 섞이기 때문에 한 번의 근사로는 땅이 수십 px 밀린다 (측정: 1.25배 확대에 11~60px).
 */
export function zoomAround(size: Size, s0: number, view: View, target: [number, number], k: number, anchor: [number, number]): View {
  const ground = invertPoint(createProjection(size, s0, view), anchor);
  let next = recenter(size, s0, view, target, k);
  if (!ground) return next;
  const center: [number, number] = [size.width / 2, size.height / 2];
  for (let i = 0; i < 3; i++) {
    const now = createProjection(size, s0, next)(ground);
    if (!now) break;
    const [ex, ey] = [now[0] - anchor[0], now[1] - anchor[1]];
    if (Math.hypot(ex, ey) < 0.5) break;
    // 밀린 만큼 반대로 옮긴다 (같은 배율에서의 이동)
    next = recenter(size, s0, next, [center[0] + ex, center[1] + ey], next.k);
  }
  return next;
}

/**
 * d3-zoom의 이동량(끌기, 휠·핀치 확대의 기준점 보정)을 시점 변화로 바꾼다.
 * `target`은 새 화면 가운데에 올 점의 (옮기기 전) 화면 좌표, `k`는 새 배율.
 */
export function recenter(size: Size, s0: number, view: View, target: [number, number], k: number): View {
  const ratio = k / view.k;
  const center: [number, number] = [size.width / 2, size.height / 2];
  const meridianX = center[0] + view.dx;
  // 세로: 적도 줄을 같은 비율로 옮긴다
  const ty = (view.ty - target[1]) * ratio + center[1];
  const halfWidth = HALF_WIDTH * s0 * clamp(k, MIN_ZOOM, MAX_ZOOM);

  if (ratio !== 1 && 2 * halfWidth <= size.width) {
    // 세계가 화면보다 좁을 때 확대·축소하면 회전하지 않고 옮긴다 (끝이 화면 경계에 붙도록 constrain이 제한)
    return constrain(size, s0, { lon: view.lon, k, ty, dx: (meridianX - target[0]) * ratio });
  }
  // 그 밖에는 target 지점의 경위도를 새 화면 가운데로 삼는다 (가로는 도법 회전).
  // 회전은 지도 끝 위치를 바꾸지 않으므로 빈 곳을 만들지 않는다. 지역 도법이 섞여 있어도 같은 방식으로 맞는다.
  const projection = createProjection(size, s0, view);
  const point: [number, number] = [meridianX + (target[0] - center[0]), target[1]];
  const hit = invertPoint(projection, point);
  if (hit) {
    // 극점을 넘어 반대편을 잡으면 경도가 180° 뒤집혀 지도가 갑자기 돌아가므로, 극점에서 멈춘다
    if (regionalBlend(size, s0, view.k) > 0 && Math.abs(hit[1]) > 45 && Math.abs(normalizeLon(hit[0] - view.lon)) > 90) {
      const lat = Math.sign(hit[1] || centerLat(size, s0, view)) * 90;
      return constrain(size, s0, { ...toView(size, s0, { lon: view.lon, lat, k }), dx: view.dx });
    }
    return constrain(size, s0, { ...toView(size, s0, { lon: hit[0], lat: hit[1], k }), dx: view.dx });
  }
  // 지도 바깥(세계 타원 밖)을 잡았으면 Equal Earth 기준으로 근사한다
  const lon = view.lon + (target[0] - center[0]) / (EQUATOR_PER_DEGREE * s0 * view.k);
  return constrain(size, s0, { lon, k, ty, dx: view.dx });
}

type Bounds = [[west: number, south: number], [east: number, north: number]];

/**
 * 자동 고르기에서 REGION_FILTERS 순서보다 먼저 보는 좁은 상자 (2026-10-29, 서아시아 단위를 더하며).
 * 유럽 범위(남 34°)와 서아시아 범위(북 42°)는 지중해 남쪽 기슭·시리아 북부·이란 서북에서 겹친다. 순서만으로는
 * 튀니스·알제가 유럽이 되므로, 겹치는 곳 가운데 아프리카·아시아 쪽 땅만 서아시아로 먼저 고르고(안달루시아 남쪽 해안·시칠리아·
 * 판텔레리아·몰타·키프로스·하타이·튀르키예 남동부는 상자 밖이라 유럽), 아제르바이잔 동부(바쿠·렌코란, 경도 48° 동쪽이라 유럽 범위 밖)는 유럽으로 먼저 고른다.
 * 국경 근처 수십 km는 어느 쪽이든 될 수 있다(배율이 낮으면 차이가 보이지 않음)
 */
const REGION_PICK_FIRST: { id: RegionFilterUnit; box: Bounds }[] = [
  { id: 'middle-east', box: [[-11, 34], [-2, 35.95]] }, // 모로코 북부·알제리 서부 (탕헤르 35.77°, 타리파 36.01°부터 유럽)
  { id: 'middle-east', box: [[-2, 34], [11.5, 37.3]] }, // 알제리·튀니지 해안 (알메리아는 서경 2° 서쪽, 아길라스 37.4°·판텔레리아 동경 11.9°는 밖)
  { id: 'middle-east', box: [[35, 34], [36.6, 35.8]] }, // 레바논 북부·시리아 해안 (키프로스 동쪽 끝 34.6°, 하타이 남쪽 끝 35.8°)
  { id: 'middle-east', box: [[36.6, 34], [38, 36.6]] }, // 시리아 북부 알레포 쪽 (튀르키예 국경 36.6~37°)
  { id: 'middle-east', box: [[38, 34], [44.8, 37]] }, // 유프라테스 동쪽 시리아·이라크 북부 (모술·아르빌)
  { id: 'middle-east', box: [[44.8, 34], [48, 38.4]] }, // 이란 서북 (타브리즈·우르미아, 나히체반·아르메니아 남쪽 끝 38.8°는 밖)
  { id: 'europe', box: [[48, 38.4], [50.8, 42]] }, // 아제르바이잔 동부 (바쿠·렌코란, 유럽 조각)
  { id: 'oceania', box: [[131, 2], [141, 12]] }, // 팔라우·야프(동남아 상자보다 먼저)
  // 북아메리카·라틴아메리카(2026-11-21): 라틴아메리카 범위(북 32.7°)가 먼저 골라지므로, 미국 남쪽 가장자리만 북아메리카로 먼저 고른다(국경은 리오그란데강을 따라 계단꼴로 어림)
  { id: 'north-america', box: [[-114.8, 31.4], [-108.2, 32.7]] }, // 애리조나·뉴멕시코 남쪽 끝
  { id: 'north-america', box: [[-106.4, 31.8], [-34, 32.7]] }, // 엘패소 동쪽
  { id: 'north-america', box: [[-103, 29.8], [-34, 31.8]] }, // 빅벤드 동쪽 텍사스
  { id: 'north-america', box: [[-99.3, 27.6], [-34, 29.8]] }, // 러레이도 동쪽 텍사스·멕시코만 북쪽 기슭
  { id: 'north-america', box: [[-97.3, 26], [-79.9, 27.6]] }, // 텍사스 남쪽 끝·플로리다(그랜드바하마 서경 79.3°는 밖)
  { id: 'north-america', box: [[-83, 24.4], [-79.9, 26]] }, // 플로리다 남부·키스(쿠바 북쪽 기슭 23.2°는 밖)
];

/** 권역 범위가 꽉 차는 배율(fitBounds)의 이 비율보다 더 축소하면 특정 권역이 아니라 세계를 보는 것으로 친다(권역 폭의 약 2배가 보일 때) */
const REGION_ZOOM_MIN = 0.5;

/**
 * 지금 시점이 보는 권역 (2026-10-27, 지도를 옮기면 권역 단추를 그에 맞춰 고른다. DESIGN.md §6.4.2).
 * 화면 가운데가 권역 범위(REGION_FILTER_INFO.bounds) 안이고, 배율이 그 권역 단추를 눌렀을 때 배율의 REGION_ZOOM_MIN배 이상이면 그 권역.
 * 아니면(너무 축소했거나 어느 권역도 아닌 곳) 'all'(세계). 배율로 재므로 화면 비율(PC 가로, 휴대폰 세로)과 위도에 상관없이 같은 기준이 된다
 */
export function regionOfView(size: Size, s0: number, view: View): RegionFilter {
  const center = invertPoint(createProjection(size, s0, view), [size.width / 2 + view.dx, size.height / 2]);
  if (!center) return 'all';
  const [lon, lat] = [normalizeLon(center[0]), center[1]];
  const inLon = (west: number, east: number) => (west <= lon && lon <= east) || (west <= lon + 360 && lon + 360 <= east); // 동쪽 끝이 180°를 넘는 범위(오세아니아 236)도 서경 쪽을 맞춤
  const inBox = ([[west, south], [east, north]]: Bounds) => inLon(west, east) && south <= lat && lat <= north;
  // 배율 기준은 늘 그 권역 단추의 범위(REGION_FILTER_INFO.bounds)로 잰다. 자동 고르기에만 쓰는 좁은 상자를 먼저 보고, 그다음 REGION_FILTERS 순서
  const zoomedIn = (id: RegionFilterUnit) => view.k >= fitBounds(size, s0, REGION_FILTER_INFO[id].bounds!).k * REGION_ZOOM_MIN;
  for (const { id, box } of REGION_PICK_FIRST) if (inBox(box) && zoomedIn(id)) return id;
  for (const id of REGION_FILTERS) if (inBox(REGION_FILTER_INFO[id].bounds!) && zoomedIn(id)) return id;
  return 'all';
}

/**
 * 지금 권역을 그대로 둘 만큼 아직 그 권역을 보고 있는지 (2026-12-16 운영자 지시).
 * 그 권역 단추가 옮겨 주는 범위(focus, 없으면 bounds)의 가운데가 보이는 화면 안(아래 가린 곳 제외)에 있고, 배율이 regionOfView와 같은 기준 이상이며,
 * 화면 가운데에서 그 가운데까지가 새로 골라질 권역(rival)의 가운데까지보다 가까우면 참(rival이 'all'이거나 세로로 옮길 수 없는 배율이면 거리는 보지 않음).
 * 폭 좁은 휴대폰에서 북아메리카를 보면 지도 위 끝이 막혀 화면 가운데가 멕시코 위도(라틴아메리카 범위)에 머물므로,
 * 화면 가운데만으로 고르면 조금만 끌어도 라틴아메리카로 바뀌던 것을 막는다(WorldMap의 followRegion에서 씀).
 * 거리 비교가 없으면 PC에서 유럽을 보다 끌어 서아시아를 지나도 유럽 가운데가 화면에 남아 서아시아를 건너뛴다
 */
export function regionStillShown(size: Size, s0: number, view: View, id: RegionFilter, rival: RegionFilter): boolean {
  if (id === 'all') return false;
  const info = REGION_FILTER_INFO[id];
  if (view.k < fitBounds(size, s0, info.bounds!).k * REGION_ZOOM_MIN) return false;
  const projection = createProjection(size, s0, view);
  const middle = (filter: RegionFilterUnit) => {
    const [[west, south], [east, north]] = regionFocus(filter);
    return projection([(west + east) / 2, (south + north) / 2]);
  };
  // 도법 좌표의 가로는 화면보다 dx만큼 밀려 있다(regionOfView와 같음)
  const center = [size.width / 2 + view.dx, size.height / 2];
  const p = middle(id);
  if (!p || p[0] - view.dx < 0 || p[0] - view.dx > size.width || p[1] < 0 || p[1] > size.height - (size.cover ?? 0)) return false;
  // 세계 높이가 화면 높이 안이면 세로로 옮길 수 없어(constrain) 화면 가운데가 늘 적도 근처다. 이때는 거리를 재면 적도에 가까운 권역이 늘 이기므로 보지 않는다
  if (rival === 'all' || 2 * HALF_HEIGHT * s0 * view.k <= size.height) return true;
  const q = middle(rival);
  if (!q) return true;
  return Math.hypot(p[0] - center[0], p[1] - center[1]) < Math.hypot(q[0] - center[0], q[1] - center[1]);
}

function regionFocus(id: RegionFilterUnit): Bounds {
  const info = REGION_FILTER_INFO[id];
  return (info.focus ?? info.bounds)!;
}
