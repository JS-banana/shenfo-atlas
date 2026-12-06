import { boxToPercentRect, type MarkBox } from "./plate-marks";

export type IllustrationHalf = "left" | "right";

export interface AltarMark {
  tell: 1 | 2 | 3;
  label: string;
  boxes: readonly MarkBox[];
}

export interface MarkEllipse {
  key: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export interface MarkLabelLayout {
  left: number;
  top: number;
  placement: "above" | "below";
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function round(value: number, digits = 3): number {
  const factor = 10 ** digits;
  const rounded = Math.round(value * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/** 提取正文第一句（保留末尾标点），用于列表卡片摘要。 */
export function firstSentence(text: string): string {
  const trimmed = text.trim();
  const match = trimmed.match(/^[^。！？!?]+[。！？!?]?/);
  return match ? match[0] : trimmed;
}

/** 从条目插画标注里取 tell 最小的一项（第一条有画上标注的口诀）。 */
export function selectPrimaryMark(
  marks: readonly AltarMark[],
): AltarMark | undefined {
  if (marks.length === 0) return undefined;
  let chosen = marks[0];
  for (let i = 1; i < marks.length; i++) {
    if (marks[i].tell < chosen.tell) {
      chosen = marks[i];
    }
  }
  return chosen;
}

/** 共用半张插画时，只保留水平中心落在对应半幅里的标注框。 */
export function filterBoxesForHalf(
  boxes: readonly MarkBox[],
  half?: IllustrationHalf,
): MarkBox[] {
  if (!half) return [...boxes];
  return boxes.filter(([, xmin, , xmax]) => {
    const centerX = (xmin + xmax) / 2;
    return half === "left" ? centerX < 500 : centerX >= 500;
  });
}

/** 计算标注框在对应 SVG viewBox 下的椭圆几何（与神像页一致的外扩与夹紧）。 */
export function computeMarkEllipses(
  boxes: readonly MarkBox[],
  imageAspect: number,
  half?: IllustrationHalf,
): { viewBox: string; ellipses: MarkEllipse[] } {
  const fullWidth = Math.round(1000 * imageAspect);
  const halfWidth = fullWidth / 2;
  const minX = half === "right" ? halfWidth : 0;
  const maxX = half === "left" ? halfWidth : fullWidth;
  const pad = 8;

  const viewBox =
    half === "left"
      ? `0 0 ${halfWidth} 1000`
      : half === "right"
        ? `${halfWidth} 0 ${halfWidth} 1000`
        : `0 0 ${fullWidth} 1000`;

  const ellipses = boxes.map((box) => {
    const [ymin, xmin, ymax, xmax] = box;
    const cx = ((xmin + xmax) / 2) * imageAspect;
    const cy = (ymin + ymax) / 2;
    const rawRx = ((xmax - xmin) / 2) * imageAspect * 1.12 + 12;
    const rawRy = ((ymax - ymin) / 2) * 1.12 + 12;
    return {
      key: box.join("-"),
      cx: round(cx, 2),
      cy: round(cy, 2),
      rx: round(
        Math.max(16, Math.min(rawRx, cx - minX - pad, maxX - cx - pad)),
        2,
      ),
      ry: round(Math.max(16, Math.min(rawRy, cy - pad, 1000 - cy - pad)), 2),
    };
  });

  return { viewBox, ellipses };
}

/**
 * 计算标注文字标签相对于当前展示容器（整图或半图）的百分比落点。
 * 同神像页规则，以第一个框为主锚点优先贴在下方；近底边则翻到上方，避免压到坛基线或斜对角框相撞。
 */
export function computeMarkLabelLayout(
  boxes: readonly MarkBox[],
  half?: IllustrationHalf,
): MarkLabelLayout {
  const rect = boxToPercentRect(boxes[0]);
  const rawCenterX = rect.left + rect.width / 2;
  const containerX =
    half === "left"
      ? rawCenterX * 2
      : half === "right"
        ? (rawCenterX - 50) * 2
        : rawCenterX;

  const padY = rect.height * 0.08 + 2.8;
  const belowTop = rect.top + rect.height + padY;
  const aboveTop = rect.top - padY;

  const useAbove = belowTop > 86 && aboveTop >= 8;
  const top = useAbove ? aboveTop : belowTop;

  return {
    left: round(clamp(containerX, 12, 88), 2),
    top: round(clamp(top, 6, 94), 2),
    placement: useAbove ? "above" : "below",
  };
}
