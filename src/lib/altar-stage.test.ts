import { describe, expect, it } from "vitest";
import {
  computeMarkEllipses,
  computeMarkLabelLayout,
  filterBoxesForHalf,
  firstSentence,
  selectPrimaryMark,
} from "./altar-stage";
import type { MarkBox } from "./plate-marks";

describe("firstSentence", () => {
  it("提取首个句号前的第一句并保留句号", () => {
    expect(
      firstSentence(
        "找中尊的莲台与接引手势，再看两尊菩萨的冠心。观音冠中可见小佛。",
      ),
    ).toBe("找中尊的莲台与接引手势，再看两尊菩萨的冠心。");
  });

  it("没有句末标点时返回去空白后的全文", () => {
    expect(firstSentence("  先看主坛题名  ")).toBe("先看主坛题名");
  });
});

describe("selectPrimaryMark", () => {
  it("返回 tell 最小的一条标注", () => {
    const picked = selectPrimaryMark([
      { tell: 3, label: "第三条", boxes: [[100, 100, 200, 200]] },
      { tell: 2, label: "第二条", boxes: [[300, 300, 400, 400]] },
    ]);
    expect(picked?.tell).toBe(2);
    expect(picked?.label).toBe("第二条");
  });

  it("空数组返回 undefined", () => {
    expect(selectPrimaryMark([])).toBeUndefined();
  });
});

describe("filterBoxesForHalf", () => {
  const boxes: readonly MarkBox[] = [
    [204, 126, 364, 248], // centerX = 187 (left)
    [204, 754, 344, 872], // centerX = 813 (right)
  ];

  it("未指定半幅时保留全部框", () => {
    expect(filterBoxesForHalf(boxes)).toHaveLength(2);
  });

  it("left 只保留中心在左半的框", () => {
    expect(filterBoxesForHalf(boxes, "left")).toEqual([[204, 126, 364, 248]]);
  });

  it("right 只保留中心在右半的框", () => {
    expect(filterBoxesForHalf(boxes, "right")).toEqual([[204, 754, 344, 872]]);
  });
});

describe("computeMarkEllipses", () => {
  it("半张图使用对应半幅 viewBox 并保持椭圆落在半幅边界内", () => {
    const left = computeMarkEllipses([[204, 126, 364, 248]], 0.75, "left");
    expect(left.viewBox).toBe("0 0 375 1000");
    expect(left.ellipses).toHaveLength(1);
    expect(left.ellipses[0].cx).toBeLessThan(375);
    expect(left.ellipses[0].cx - left.ellipses[0].rx).toBeGreaterThanOrEqual(8);

    const right = computeMarkEllipses([[204, 754, 344, 872]], 0.75, "right");
    expect(right.viewBox).toBe("375 0 375 1000");
    expect(right.ellipses[0].cx).toBeGreaterThan(375);
    expect(right.ellipses[0].cx + right.ellipses[0].rx).toBeLessThanOrEqual(
      742,
    );
  });
});

describe("computeMarkLabelLayout", () => {
  it("普通位置优先放在框下方", () => {
    const pos = computeMarkLabelLayout([[82, 434, 166, 566]]);
    expect(pos.placement).toBe("below");
    expect(pos.left).toBe(50);
    expect(pos.top).toBeGreaterThan(16.6);
  });

  it("贴近底边的框自动翻到上方", () => {
    const pos = computeMarkLabelLayout([[700, 300, 920, 600]]);
    expect(pos.placement).toBe("above");
    expect(pos.top).toBeLessThan(70);
  });

  it("右半图的框坐标映射到半图容器的 0-100%", () => {
    // xmin=754, xmax=872 -> center=81.3% -> 右半内 (81.3 - 50) * 2 = 62.6%
    const pos = computeMarkLabelLayout([[204, 754, 344, 872]], "right");
    expect(pos.left).toBeCloseTo(62.6, 1);
  });
});
