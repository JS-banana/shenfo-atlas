import { boxToPercentRect, type MarkBox } from "./plate-marks";

export interface SegmentSpec {
  id: string;
  count: number;
}

export interface ScrollLayoutInput {
  segments: readonly SegmentSpec[];
  figureHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  introWidth: number;
  gapWidth: number;
  startPadding: number;
  endPadding: number;
  /** 纵向滚动距离与横向位移之比，默认 1:1。 */
  scrollRatio?: number;
}

export interface SegmentLayout {
  id: string;
  count: number;
  startX: number;
  figuresStartX: number;
  endX: number;
  width: number;
  /** 将该段引首对准起点留白处所需的归一化滚动进度（0–1）。 */
  startProgress: number;
}

export interface GapLayout {
  afterSegmentId: string;
  beforeSegmentId: string;
  startX: number;
  endX: number;
  centerX: number;
  width: number;
}

export interface ScrollLayout {
  figureWidth: number;
  figureStep: number;
  trackWidth: number;
  maxTranslateX: number;
  scrollDistance: number;
  outerHeight: number;
  segments: SegmentLayout[];
  gaps: GapLayout[];
}

export interface NormalizedGap {
  center: number;
  width: number;
}

export interface CircularCropStyle {
  sizeX: number;
  sizeY: number;
  posX: number;
  posY: number;
}

export const MIST_PARALLAX = 0.35;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function round(value: number, digits: number): number {
  const factor = 10 ** digits;
  const rounded = Math.round(value * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * 计算长卷各段起止坐标、段间雾气空白的中心与宽度，以及纵向滚动外层高度。
 * 单尊画幅宽 0.75H，相邻两尊左缘相距 0.5H。
 */
export function computeScrollLayout(input: ScrollLayoutInput): ScrollLayout {
  const {
    segments,
    figureHeight,
    viewportWidth,
    viewportHeight,
    introWidth,
    gapWidth,
    startPadding,
    endPadding,
    scrollRatio = 1,
  } = input;

  const figureWidth = figureHeight * 0.75;
  const figureStep = figureHeight * 0.5;

  const rawSegments: Omit<SegmentLayout, "startProgress">[] = [];
  const gaps: GapLayout[] = [];
  let cursor = startPadding;

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (i > 0) {
      const gapStart = cursor;
      const gapEnd = cursor + gapWidth;
      gaps.push({
        afterSegmentId: segments[i - 1].id,
        beforeSegmentId: seg.id,
        startX: gapStart,
        endX: gapEnd,
        centerX: gapStart + gapWidth / 2,
        width: gapWidth,
      });
      cursor = gapEnd;
    }

    const startX = cursor;
    const figuresStartX = startX + introWidth;
    const figuresWidth =
      seg.count > 0 ? (seg.count - 1) * figureStep + figureWidth : 0;
    const endX = figuresStartX + figuresWidth;

    rawSegments.push({
      id: seg.id,
      count: seg.count,
      startX,
      figuresStartX,
      endX,
      width: endX - startX,
    });
    cursor = endX;
  }

  const trackWidth = cursor + endPadding;
  const maxTranslateX = Math.max(0, trackWidth - viewportWidth);
  const scrollDistance = maxTranslateX * Math.max(0, scrollRatio);
  const outerHeight = viewportHeight + scrollDistance;

  const computedSegments: SegmentLayout[] = rawSegments.map((seg, index) => ({
    ...seg,
    startProgress:
      index === 0 || maxTranslateX <= 0
        ? 0
        : clamp((seg.startX - startPadding) / maxTranslateX, 0, 1),
  }));

  return {
    figureWidth,
    figureStep,
    trackWidth,
    maxTranslateX,
    scrollDistance,
    outerHeight,
    segments: computedSegments,
    gaps,
  };
}

/** 将纵向滚动位置转为长卷归一化进度 [0, 1]。 */
export function scrollYToProgress(
  scrollY: number,
  outerTop: number,
  scrollDistance: number,
): number {
  if (scrollDistance <= 0) return 0;
  return clamp((scrollY - outerTop) / scrollDistance, 0, 1);
}

/** 将归一化进度 [0, 1] 转为长卷横向平移量（px）。 */
export function progressToTranslateX(
  progress: number,
  maxTranslateX: number,
): number {
  if (maxTranslateX <= 0) return 0;
  return clamp(progress, 0, 1) * maxTranslateX;
}

/** 计算背景雾随长卷产生的横向视差位移（默认 0.35 倍）。 */
export function progressToMistOffset(
  progress: number,
  maxTranslateX: number,
  parallax = MIST_PARALLAX,
): number {
  return progressToTranslateX(progress, maxTranslateX) * parallax;
}

/** 将各段空白在长卷上的位置投影到当前视口的归一化水平坐标，供着色器 uniform 使用。 */
export function gapsToViewportNormalized(
  gaps: readonly Pick<GapLayout, "centerX" | "width">[],
  translateX: number,
  viewportWidth: number,
): NormalizedGap[] {
  if (viewportWidth <= 0) {
    return gaps.map(() => ({ center: -10, width: 0.1 }));
  }
  return gaps.map((gap) => ({
    center: (gap.centerX - translateX) / viewportWidth,
    width: gap.width / viewportWidth,
  }));
}

/** 根据当前视口参考点位置，返回正在浏览的段索引。 */
export function findActiveSegmentIndex(
  segments: readonly Pick<SegmentLayout, "startX" | "endX">[],
  translateX: number,
  viewportWidth: number,
  focusRatio = 0.3,
): number {
  if (segments.length === 0) return 0;
  const probeX = translateX + viewportWidth * clamp(focusRatio, 0, 1);
  let active = 0;
  for (let i = 0; i < segments.length; i++) {
    if (probeX >= segments[i].startX) {
      active = i;
    }
  }
  return active;
}

/**
 * 键盘 Tab 聚焦长卷内某尊时，若该尊超出视口安全区，返回将其居中所需的进度 [0, 1]；
 * 已在安全区内则返回 null，避免无谓跳动。
 */
export function targetProgressForElement(
  elementLeftInTrack: number,
  elementWidth: number,
  currentTranslateX: number,
  maxTranslateX: number,
  viewportWidth: number,
  safeMargin = 48,
): number | null {
  if (maxTranslateX <= 0 || viewportWidth <= 0) return null;
  const visibleLeft = elementLeftInTrack - currentTranslateX;
  const visibleRight = visibleLeft + elementWidth;
  if (visibleLeft >= safeMargin && visibleRight <= viewportWidth - safeMargin) {
    return null;
  }
  const desiredTranslate =
    elementLeftInTrack + elementWidth / 2 - viewportWidth / 2;
  return clamp(desiredTranslate / maxTranslateX, 0, 1);
}

/**
 * 根据插画 marks 归一化框，计算圆形局部图所需的 CSS background-size 与 background-position（百分比）。
 * 保证底图始终铺满整个圆框、不露空白边。
 */
export function computeCircularCropStyle(
  box: MarkBox,
  imageAspect = 3 / 4,
  fitRatio = 0.78,
): CircularCropStyle {
  const rect = boxToPercentRect(box);
  // 以高度为 1 的归一化坐标系换算框的物理宽高（考虑插画宽高比）。
  const imgW = imageAspect > 0 ? imageAspect : 3 / 4;
  const imgH = 1;
  const boxW = (rect.width / 100) * imgW;
  const boxH = (rect.height / 100) * imgH;
  const minImgSide = Math.min(imgW, imgH);
  const safeFit = clamp(fitRatio, 0.3, 1);
  const targetSpan = Math.min(minImgSide, Math.max(boxW, boxH) / safeFit);

  const scaleW = imgW / targetSpan;
  const scaleH = imgH / targetSpan;

  const cx = (rect.left + rect.width / 2) / 100;
  const cy = (rect.top + rect.height / 2) / 100;

  const posX =
    scaleW > 1.0001
      ? clamp(((cx * scaleW - 0.5) / (scaleW - 1)) * 100, 0, 100)
      : 50;
  const posY =
    scaleH > 1.0001
      ? clamp(((cy * scaleH - 0.5) / (scaleH - 1)) * 100, 0, 100)
      : 50;

  return {
    sizeX: round(scaleW * 100, 2),
    sizeY: round(scaleH * 100, 2),
    posX: round(posX, 2),
    posY: round(posY, 2),
  };
}
