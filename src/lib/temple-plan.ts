export interface PlanHallInput {
  name: string;
}

export interface PlanAxisCell {
  id: string;
  fullName: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isMain: boolean;
}

export interface PlanAxisSegment {
  x: number;
  y: number;
  width: number;
  height: number;
  isMain: boolean;
  cells: PlanAxisCell[];
}

export interface PlanSideHall {
  id: string;
  fullName: string;
  label: string;
  side: "left" | "right";
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TemplePlanLayout {
  viewBoxWidth: number;
  viewBoxHeight: number;
  centerX: number;
  axisLineTop: number;
  axisLineBottom: number;
  entryTriangle: string;
  entryLabelX: number;
  entryLabelY: number;
  sideNoteX: number;
  sideNoteY: number;
  axisSegments: PlanAxisSegment[];
  sideHalls: PlanSideHall[];
}

const CHINESE_NUMERALS = [
  "一",
  "二",
  "三",
  "四",
  "五",
  "六",
  "七",
  "八",
  "九",
  "十",
] as const;

export function toChineseNumeral(n: number): string {
  if (n >= 1 && n <= CHINESE_NUMERALS.length) {
    return CHINESE_NUMERALS[n - 1];
  }
  return String(n);
}

/** 殿名含斜杠并列简称时只取第一个名称，如“山门／山门殿”→“山门”。 */
export function shortHallName(name: string): string {
  return name.split(/[／/]/)[0].trim();
}

export function isMainHallSegment(halls: readonly PlanHallInput[]): boolean {
  return halls.some(
    (hall) => hall.name.includes("大雄宝殿") || hall.name.includes("三清殿"),
  );
}

export function axisHallAnchorId(
  segmentIndex: number,
  hallIndex: number,
  segmentLength: number,
): string {
  const seg = segmentIndex + 1;
  return segmentLength > 1
    ? `hall-axis-${seg}-${hallIndex + 1}`
    : `hall-axis-${seg}`;
}

export function sideHallAnchorId(sideIndex: number): string {
  return `hall-side-${sideIndex + 1}`;
}

/**
 * 计算寺观中轴平面图的 SVG 布局：
 * 山门在最下，axis 各段自下而上依次排开，主殿矩形最大，
 * 同段多殿在一个矩形里用细线分格；side_halls 交替排在左右两侧。
 */
export function computeTemplePlanLayout(
  axis: readonly (readonly PlanHallInput[])[],
  sideHalls: readonly PlanHallInput[],
): TemplePlanLayout {
  const viewBoxWidth = 340;
  const centerX = viewBoxWidth / 2;

  const sideNoteY = 18;
  const topMargin = 36;
  const segmentGap = 18;
  const entryHeight = 32;

  // 自上而下对应 axis 的逆序（数组 0 是山门，排在最下）。
  const reversed = axis
    .map((halls, segIndex) => ({ halls, segIndex }))
    .reverse();

  // 先按中轴各段算所需高度，再和两侧配殿所需高度取较大值，保证两侧排得下。
  const axisSpecs = reversed.map(({ halls, segIndex }) => {
    const isMain = isMainHallSegment(halls);
    const isGate = segIndex === 0;
    const isMulti = halls.length > 1;
    const width = isMain ? 126 : isGate ? 84 : isMulti ? 116 : 104;
    const height = isMain ? 52 : isGate ? 30 : isMulti ? 36 : 36;
    return { halls, segIndex, isMain, width, height };
  });

  const rawAxisHeight =
    axisSpecs.reduce((sum, spec) => sum + spec.height, 0) +
    Math.max(0, axisSpecs.length - 1) * segmentGap;

  const sideCount = sideHalls.length;
  const leftCount = Math.ceil(sideCount / 2);
  const rightCount = Math.floor(sideCount / 2);
  const maxSidePerColumn = Math.max(leftCount, rightCount);
  const sideRectWidth = 66;
  const sideRectHeight = 28;
  const sideGap = 10;
  const sideColumnHeight =
    maxSidePerColumn > 0
      ? maxSidePerColumn * sideRectHeight + (maxSidePerColumn - 1) * sideGap
      : 0;

  const contentHeight = Math.max(rawAxisHeight, sideColumnHeight);
  // 若侧殿列比中轴高，适度拉伸中轴段间距让中轴与侧殿上下呼应。
  const effectiveSegmentGap =
    axisSpecs.length > 1 && contentHeight > rawAxisHeight
      ? segmentGap + (contentHeight - rawAxisHeight) / (axisSpecs.length - 1)
      : segmentGap;

  const axisSegments: PlanAxisSegment[] = [];
  let currentY = topMargin;
  for (const spec of axisSpecs) {
    const x = centerX - spec.width / 2;
    const y = currentY;
    const count = spec.halls.length;
    const cellWidth = spec.width / count;

    const cells: PlanAxisCell[] = spec.halls.map((hall, hallIndex) => ({
      id: axisHallAnchorId(spec.segIndex, hallIndex, count),
      fullName: hall.name,
      label: shortHallName(hall.name),
      x: x + hallIndex * cellWidth,
      y,
      width: cellWidth,
      height: spec.height,
      isMain: spec.isMain,
    }));

    axisSegments.push({
      x,
      y,
      width: spec.width,
      height: spec.height,
      isMain: spec.isMain,
      cells,
    });
    currentY += spec.height + effectiveSegmentGap;
  }

  const firstSeg = axisSegments[0];
  const lastSeg = axisSegments[axisSegments.length - 1];
  const axisLineTop = firstSeg ? firstSeg.y : topMargin;
  const axisLineBottom = lastSeg ? lastSeg.y + lastSeg.height : topMargin;

  // 两侧配殿垂直居中对齐中轴区域，左一、右一依次交替往下排。
  const leftX = 16;
  const rightX = viewBoxWidth - 16 - sideRectWidth;
  const axisSpan = axisLineBottom - axisLineTop;
  const leftStartY =
    axisLineTop +
    Math.max(
      0,
      (axisSpan -
        (leftCount * sideRectHeight + Math.max(0, leftCount - 1) * sideGap)) /
        2,
    );
  const rightStartY =
    axisLineTop +
    Math.max(
      0,
      (axisSpan -
        (rightCount * sideRectHeight + Math.max(0, rightCount - 1) * sideGap)) /
        2,
    );

  const placedSideHalls: PlanSideHall[] = [];
  let leftIndex = 0;
  let rightIndex = 0;
  sideHalls.forEach((hall, index) => {
    const isLeft = index % 2 === 0;
    const x = isLeft ? leftX : rightX;
    const y = isLeft
      ? leftStartY + leftIndex * (sideRectHeight + sideGap)
      : rightStartY + rightIndex * (sideRectHeight + sideGap);
    if (isLeft) leftIndex += 1;
    else rightIndex += 1;

    placedSideHalls.push({
      id: sideHallAnchorId(index),
      fullName: hall.name,
      label: shortHallName(hall.name),
      side: isLeft ? "left" : "right",
      x,
      y,
      width: sideRectWidth,
      height: sideRectHeight,
    });
  });

  const triTop = axisLineBottom + 12;
  const triBottom = triTop + 9;
  const entryTriangle = `${centerX},${triTop} ${centerX - 5},${triBottom} ${centerX + 5},${triBottom}`;
  const entryLabelX = centerX + 12;
  const entryLabelY = triBottom - 0.5;
  const sideBottom = placedSideHalls.reduce(
    (bottom, hall) => Math.max(bottom, hall.y + hall.height),
    0,
  );
  const viewBoxHeight = Math.ceil(
    Math.max(axisLineBottom + entryHeight, sideBottom) + 6,
  );

  return {
    viewBoxWidth,
    viewBoxHeight,
    centerX,
    axisLineTop,
    axisLineBottom,
    entryTriangle,
    entryLabelX,
    entryLabelY,
    sideNoteX: centerX,
    sideNoteY,
    axisSegments,
    sideHalls: placedSideHalls,
  };
}
