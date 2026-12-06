import { describe, expect, it } from "vitest";
import {
  boundingPercentRect,
  boxToPercentRect,
  computeLabelPosition,
  computePinAnchor,
  computeZoomTransform,
  type MarkBox,
  projectPoint,
} from "./plate-marks";

describe("boxToPercentRect", () => {
  it("将 0–1000 归一化框转为百分比矩形", () => {
    expect(boxToPercentRect([18, 434, 114, 566])).toEqual({
      left: 43.4,
      top: 1.8,
      width: 13.2,
      height: 9.6,
    });
  });
});

describe("boundingPercentRect", () => {
  it("单框直接返回该框的百分比矩形", () => {
    expect(boundingPercentRect([[152, 594, 480, 678]])).toEqual({
      left: 59.4,
      top: 15.2,
      width: 8.4,
      height: 32.8,
    });
  });

  it("多框返回包含全部框的最小外接矩形", () => {
    const boxes: MarkBox[] = [
      [134, 214, 330, 370],
      [286, 502, 410, 616],
    ];
    expect(boundingPercentRect(boxes)).toEqual({
      left: 21.4,
      top: 13.4,
      width: 40.2,
      height: 27.6,
    });
  });

  it("空数组抛错", () => {
    expect(() => boundingPercentRect([])).toThrow();
  });
});

describe("computeZoomTransform", () => {
  it("小框推近并受上限 2.6 倍限制，近顶边时夹紧不推出边缘", () => {
    // 观音口诀 1：冠中化佛，靠近上边缘
    const result = computeZoomTransform([[18, 434, 114, 566]], 0.75);
    expect(result.zoomed).toBe(true);
    expect(result.scale).toBe(2.6);
    expect(result.tx).toBe(0);
    // 最大允许平移为 50 * (2.6 - 1) = 80%，刚好对齐顶边
    expect(result.ty).toBe(80);
  });

  it("中等双框按外接矩形高度占舞台约 55% 缩放", () => {
    // 观音口诀 2：净瓶杨柳，外接矩形高 27.6%
    const result = computeZoomTransform(
      [
        [134, 214, 330, 370],
        [286, 502, 410, 616],
      ],
      0.75,
    );
    expect(result.zoomed).toBe(true);
    expect(result.scale).toBeCloseTo(0.55 / 0.276, 2);
    // 确认四边都未推出舞台（|tx|、|ty| 不超过 50 * (scale - 1)）
    const maxShift = 50 * (result.scale - 1);
    expect(Math.abs(result.tx)).toBeLessThanOrEqual(maxShift + 0.01);
    expect(Math.abs(result.ty)).toBeLessThanOrEqual(maxShift + 0.01);
  });

  it("宽框同时受水平可用空间约束，避免被左右裁切", () => {
    // 文殊口诀 1：骑青狮，宽 82%、高 43%、面积 35.3%
    const result = computeZoomTransform([[486, 102, 916, 922]], 0.75);
    expect(result.zoomed).toBe(true);
    expect(result.scale).toBeGreaterThan(1);
    expect(result.scale).toBeLessThanOrEqual(0.9 / 0.82 + 0.001);
  });

  it("外接矩形面积超过插画 40% 时不推近，只做圈出", () => {
    // 四大天王口诀 2：外接面积 45.8%
    const result = computeZoomTransform(
      [
        [52, 198, 266, 418],
        [470, 534, 770, 836],
      ],
      0.75,
    );
    expect(result).toEqual({ scale: 1, tx: 0, ty: 0, zoomed: false });
  });

  it("更宽舞台下水平方向不会把未超出舞台宽度的插画推歪", () => {
    const result = computeZoomTransform([[152, 594, 480, 678]], 1.2, 0.75);
    expect(result.zoomed).toBe(true);
    const maxTx = Math.max(0, 50 * (result.scale - 1.2 / 0.75));
    expect(Math.abs(result.tx)).toBeLessThanOrEqual(maxTx + 0.01);
  });
});

describe("computePinAnchor", () => {
  it("放在框的右上角外侧", () => {
    const anchor = computePinAnchor([286, 502, 410, 616]);
    expect(anchor.left).toBeGreaterThan(61.6);
    expect(anchor.top).toBeLessThan(28.6);
  });

  it("靠近右上边缘时往图内收，不出图", () => {
    const anchor = computePinAnchor([5, 820, 120, 990]);
    expect(anchor.left).toBeLessThanOrEqual(95);
    expect(anchor.top).toBeGreaterThanOrEqual(4);
  });
});

describe("projectPoint & computeLabelPosition", () => {
  it("无缩放时投影坐标保持不变", () => {
    const zoom = { scale: 1, tx: 0, ty: 0, zoomed: false };
    expect(projectPoint({ left: 32, top: 45 }, zoom)).toEqual({
      left: 32,
      top: 45,
    });
  });

  it("靠底边的框将标签翻到椭圆上方", () => {
    const boxes: MarkBox[] = [[620, 180, 950, 820]];
    const zoom = computeZoomTransform(boxes, 0.75);
    const label = computeLabelPosition(boxes, zoom);
    expect(label.placement).toBe("above");
    expect(label.top).toBeGreaterThanOrEqual(6);
    expect(label.top).toBeLessThanOrEqual(94);
  });
});
