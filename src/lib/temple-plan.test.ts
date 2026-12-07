import { describe, expect, it } from "vitest";
import {
  axisHallAnchorId,
  computeTemplePlanLayout,
  isMainHallSegment,
  shortHallName,
  toChineseNumeral,
} from "./temple-plan";

describe("temple-plan helpers", () => {
  it("简称只取第一个斜杠前的名称", () => {
    expect(shortHallName("山门／山门殿")).toBe("山门");
    expect(shortHallName("三清殿／三清阁")).toBe("三清殿");
    expect(shortHallName("天王殿")).toBe("天王殿");
  });

  it("主殿判定识别大雄宝殿与三清殿", () => {
    expect(isMainHallSegment([{ name: "大雄宝殿" }])).toBe(true);
    expect(
      isMainHallSegment([{ name: "三清殿／三清阁" }, { name: "四御殿" }]),
    ).toBe(true);
    expect(isMainHallSegment([{ name: "天王殿" }])).toBe(false);
  });

  it("中文序号转换", () => {
    expect(toChineseNumeral(1)).toBe("一");
    expect(toChineseNumeral(5)).toBe("五");
  });

  it("锚点 ID 对单殿与同段多殿区分清晰", () => {
    expect(axisHallAnchorId(0, 0, 1)).toBe("hall-axis-1");
    expect(axisHallAnchorId(3, 0, 2)).toBe("hall-axis-4-1");
    expect(axisHallAnchorId(3, 1, 2)).toBe("hall-axis-4-2");
  });
});

describe("computeTemplePlanLayout", () => {
  it("山门在最下、主殿最宽最高、同段多殿分格、配殿交替分列两侧且不与中轴重叠", () => {
    const layout = computeTemplePlanLayout(
      [
        [{ name: "山门／山门殿" }],
        [{ name: "天王殿" }],
        [{ name: "大雄宝殿" }],
        [{ name: "法堂" }, { name: "藏经楼／藏经阁" }],
      ],
      [
        { name: "伽蓝殿" },
        { name: "祖师殿" },
        { name: "观音殿／观音阁" },
        { name: "地藏殿／地藏阁" },
        { name: "弥陀殿／净土佛殿" },
      ],
    );

    // 逆序摆放：最上面是法堂+藏经楼，最下面是山门
    expect(layout.axisSegments).toHaveLength(4);
    expect(layout.axisSegments[0].cells.map((c) => c.label)).toEqual([
      "法堂",
      "藏经楼",
    ]);
    expect(layout.axisSegments[3].cells[0].label).toBe("山门");

    // 主殿矩形最大
    const mainSeg = layout.axisSegments.find((s) => s.isMain);
    expect(mainSeg).toBeDefined();
    if (!mainSeg) throw new Error("expected main segment");
    for (const seg of layout.axisSegments) {
      if (seg !== mainSeg) {
        expect(mainSeg.width).toBeGreaterThan(seg.width);
        expect(mainSeg.height).toBeGreaterThan(seg.height);
      }
    }

    // 侧殿交替排在左、右，不与最宽的主殿重叠
    expect(layout.sideHalls.map((s) => s.side)).toEqual([
      "left",
      "right",
      "left",
      "right",
      "left",
    ]);
    for (const side of layout.sideHalls) {
      if (side.side === "left") {
        expect(side.x + side.width).toBeLessThan(mainSeg.x);
      } else {
        expect(side.x).toBeGreaterThan(mainSeg.x + mainSeg.width);
      }
      expect(side.y + side.height).toBeLessThanOrEqual(layout.viewBoxHeight);
    }
  });

  it("一段中轴、五座配殿时，最下方的配殿保留画布下边距", () => {
    const layout = computeTemplePlanLayout(
      [[{ name: "山门" }]],
      ["伽蓝殿", "祖师殿", "观音殿", "地藏殿", "弥陀殿"].map((name) => ({
        name,
      })),
    );

    const bottom = Math.max(
      ...layout.sideHalls.map(({ y, height }) => y + height),
    );
    expect(layout.viewBoxHeight).toBe(bottom + 6);
  });
});
