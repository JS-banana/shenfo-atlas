export type MarkBox = readonly [
  ymin: number,
  xmin: number,
  ymax: number,
  xmax: number,
];

export interface PercentRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ZoomTransform {
  scale: number;
  /** 相对于插画宽度的水平位移百分比，配合 transform: translate(tx%, ty%) scale(scale) 使用。 */
  tx: number;
  /** 相对于插画高度的垂直位移百分比，配合 transform: translate(tx%, ty%) scale(scale) 使用。 */
  ty: number;
  zoomed: boolean;
}

export interface PinAnchor {
  left: number;
  top: number;
}

export interface LabelPosition {
  left: number;
  top: number;
  placement: "below" | "above";
}

export interface CropBackground {
  /** CSS background-size 值，保持图片原生纵横比让特征框正好铺满正方形圆框。 */
  backgroundSize: string;
  /** CSS background-position 值，将特征框中心对齐到圆框中心并夹紧在图片边界内。 */
  backgroundPosition: string;
  sizeX: number;
  sizeY: number;
  positionX: number;
  positionY: number;
}

const TARGET_HEIGHT_RATIO = 0.55;
const MAX_WIDTH_RATIO = 0.9;
const MIN_SCALE = 1;
const MAX_SCALE = 2.6;
const MAX_ZOOM_AREA_RATIO = 0.4;
const LARGE_PIN_BOX_AREA_RATIO = 0.12;
const PIN_OFFSET_X = 2.4;
const PIN_OFFSET_Y = -1.4;
const PIN_MARGIN_X = 5;
const PIN_MARGIN_Y = 4;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function round(value: number, digits: number): number {
  const factor = 10 ** digits;
  const rounded = Math.round(value * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/** 将 0–1000 归一化框 [ymin, xmin, ymax, xmax] 转为 0–100 的百分比矩形。 */
export function boxToPercentRect(box: MarkBox): PercentRect {
  const [ymin, xmin, ymax, xmax] = box;
  return {
    left: round(xmin / 10, 3),
    top: round(ymin / 10, 3),
    width: round((xmax - xmin) / 10, 3),
    height: round((ymax - ymin) / 10, 3),
  };
}

/** 计算多个标注框的最小外接矩形（百分比坐标）。 */
export function boundingPercentRect(boxes: readonly MarkBox[]): PercentRect {
  if (boxes.length === 0) {
    throw new Error("boundingPercentRect 至少需要一个标注框");
  }
  let ymin = boxes[0][0];
  let xmin = boxes[0][1];
  let ymax = boxes[0][2];
  let xmax = boxes[0][3];
  for (let i = 1; i < boxes.length; i++) {
    const [y0, x0, y1, x1] = boxes[i];
    if (y0 < ymin) ymin = y0;
    if (x0 < xmin) xmin = x0;
    if (y1 > ymax) ymax = y1;
    if (x1 > xmax) xmax = x1;
  }
  return boxToPercentRect([ymin, xmin, ymax, xmax]);
}

/**
 * 给定舞台宽高比与插画宽高比，求推近到所有框外接矩形的缩放和平移。
 * 外接矩形面积超过插画 40% 时不推近，只做圈出；推近时夹紧在插画边界内，不露出白边。
 */
export function computeZoomTransform(
  boxes: readonly MarkBox[],
  stageAspect: number,
  imageAspect = 3 / 4,
): ZoomTransform {
  if (boxes.length === 0) {
    return { scale: 1, tx: 0, ty: 0, zoomed: false };
  }

  const rect = boundingPercentRect(boxes);
  const bw = rect.width / 100;
  const bh = rect.height / 100;

  if (bw <= 0 || bh <= 0 || bw * bh > MAX_ZOOM_AREA_RATIO) {
    return { scale: 1, tx: 0, ty: 0, zoomed: false };
  }

  const aspect = stageAspect > 0 ? stageAspect : imageAspect;
  // 按舞台与插画的宽高比换算目标缩放，同时保证宽框不被水平裁掉。
  const heightScale =
    aspect >= imageAspect
      ? TARGET_HEIGHT_RATIO / bh
      : (TARGET_HEIGHT_RATIO * (imageAspect / aspect)) / bh;
  const widthScale =
    aspect >= imageAspect
      ? (MAX_WIDTH_RATIO * (aspect / imageAspect)) / bw
      : MAX_WIDTH_RATIO / bw;

  const scale = clamp(Math.min(heightScale, widthScale), MIN_SCALE, MAX_SCALE);
  if (scale <= 1.001) {
    return { scale: 1, tx: 0, ty: 0, zoomed: false };
  }

  const cx = (rect.left + rect.width / 2) / 100;
  const cy = (rect.top + rect.height / 2) / 100;
  const idealTx = -scale * (cx - 0.5) * 100;
  const idealTy = -scale * (cy - 0.5) * 100;

  const viewportRatioX = Math.max(1, aspect / imageAspect);
  const viewportRatioY = Math.max(1, imageAspect / aspect);
  const maxTx = Math.max(0, 50 * (scale - viewportRatioX));
  const maxTy = Math.max(0, 50 * (scale - viewportRatioY));

  return {
    scale: round(scale, 4),
    tx: round(clamp(idealTx, -maxTx, maxTx), 3),
    ty: round(clamp(idealTy, -maxTy, maxTy), 3),
    zoomed: true,
  };
}

/**
 * 圈号位置：大框（面积超过图片 12%）放在框内靠上偏右，避免悬在空白处；
 * 小框仍放在右上角外侧。两种情况都夹紧在图片范围内。
 */
export function computePinAnchor(box: MarkBox): PinAnchor {
  const [ymin, xmin, ymax, xmax] = box;
  const width = xmax - xmin;
  const height = ymax - ymin;
  const areaRatio = (width * height) / 1_000_000;

  const rawLeft =
    areaRatio > LARGE_PIN_BOX_AREA_RATIO
      ? (xmin + 0.78 * width) / 10
      : xmax / 10 + PIN_OFFSET_X;
  const rawTop =
    areaRatio > LARGE_PIN_BOX_AREA_RATIO
      ? (ymin + 0.12 * height) / 10
      : ymin / 10 + PIN_OFFSET_Y;

  return {
    left: round(clamp(rawLeft, PIN_MARGIN_X, 100 - PIN_MARGIN_X), 3),
    top: round(clamp(rawTop, PIN_MARGIN_Y, 100 - PIN_MARGIN_Y), 3),
  };
}

/** 将插画空间内的百分比坐标投影到推近后的舞台坐标（0–100）。 */
export function projectPoint(point: PinAnchor, zoom: ZoomTransform): PinAnchor {
  return {
    left: round(50 + (point.left - 50) * zoom.scale + zoom.tx, 3),
    top: round(50 + (point.top - 50) * zoom.scale + zoom.ty, 3),
  };
}

/** 计算选中态文字标签在舞台上的落点，优先贴在第一个椭圆下方，近底边则翻到上方。 */
export function computeLabelPosition(
  boxes: readonly MarkBox[],
  zoom: ZoomTransform,
): LabelPosition {
  const first = boxToPercentRect(boxes[0]);
  const centerX = first.left + first.width / 2;
  const ellipsePadY = first.height * 0.08 + 2.2;
  const below = projectPoint(
    { left: centerX, top: first.top + first.height + ellipsePadY },
    zoom,
  );
  const above = projectPoint(
    { left: centerX, top: first.top - ellipsePadY },
    zoom,
  );

  const useAbove = below.top > 88 && above.top >= 8;
  const chosen = useAbove ? above : below;
  return {
    left: round(clamp(chosen.left, 14, 86), 3),
    top: round(clamp(chosen.top, 6, 94), 3),
    placement: useAbove ? "above" : "below",
  };
}

/**
 * 计算将归一化框 [ymin, xmin, ymax, xmax]（0–1000）填满正方形圆框所需的
 * CSS background-size 与 background-position 百分比。
 * 保持图片原始宽高比（默认 3/4），并夹紧在图片边界内以免露出边缘空白。
 */
export function cropBackground(
  box: MarkBox,
  imageAspect = 3 / 4,
): CropBackground {
  const aspect = imageAspect > 0 ? imageAspect : 3 / 4;
  const rect = boxToPercentRect(box);
  const bw = rect.width / 100;
  const bh = rect.height / 100;

  if (bw <= 0 || bh <= 0) {
    const fallbackScaleX = Math.max(1, aspect);
    const sizeX = round(fallbackScaleX * 100, 3);
    const sizeY = round((fallbackScaleX / aspect) * 100, 3);
    return {
      backgroundSize: `${sizeX}% auto`,
      backgroundPosition: "50% 50%",
      sizeX,
      sizeY,
      positionX: 50,
      positionY: 50,
    };
  }

  // 取宽、高方向所需缩放的较大值，让框的短边正好对齐圆框直径、长边不留白。
  const scaleX = Math.max(1 / bw, aspect / bh);
  const scaleY = scaleX / aspect;
  const cx = (rect.left + rect.width / 2) / 100;
  const cy = (rect.top + rect.height / 2) / 100;

  // CSS background-position 百分比 p 使偏移为 (1 - scale) * p，解 (1 - scale) * p + c * scale = 0.5。
  const posX =
    scaleX > 1.0001 ? clamp((cx * scaleX - 0.5) / (scaleX - 1), 0, 1) : 0.5;
  const posY =
    scaleY > 1.0001 ? clamp((cy * scaleY - 0.5) / (scaleY - 1), 0, 1) : 0.5;

  const sizeX = round(scaleX * 100, 3);
  const sizeY = round(scaleY * 100, 3);
  const positionX = round(posX * 100, 3);
  const positionY = round(posY * 100, 3);

  return {
    backgroundSize: `${sizeX}% auto`,
    backgroundPosition: `${positionX}% ${positionY}%`,
    sizeX,
    sizeY,
    positionX,
    positionY,
  };
}
