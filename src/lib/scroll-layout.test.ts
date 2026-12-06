import { describe, expect, it } from "vitest";
import {
  computeCircularCropStyle,
  computeScrollLayout,
  findActiveSegmentIndex,
  gapsToViewportNormalized,
  MIST_PARALLAX,
  progressToMistOffset,
  progressToTranslateX,
  scrollYToProgress,
  targetProgressForElement,
} from "./scroll-layout";

describe("computeScrollLayout", () => {
  const baseInput = {
    segments: [
      { id: "buddhist", count: 17 },
      { id: "taoist", count: 11 },
      { id: "folk", count: 13 },
    ],
    figureHeight: 400,
    viewportWidth: 1280,
    viewportHeight: 860,
    introWidth: 192,
    gapWidth: 128,
    startPadding: 64,
    endPadding: 96,
  };

  it("computes segment bounds, inter-division gaps, and outer scroll height", () => {
    const layout = computeScrollLayout(baseInput);

    expect(layout.figureWidth).toBe(300);
    expect(layout.figureStep).toBe(200);

    // 佛教段：start=64, figuresStart=256, 17尊宽=(16*200+300)=3500 -> end=3756
    expect(layout.segments[0].startX).toBe(64);
    expect(layout.segments[0].figuresStartX).toBe(256);
    expect(layout.segments[0].endX).toBe(3756);
    expect(layout.segments[0].startProgress).toBe(0);

    // 第一个段间空白：3756..3884，中心 3820，宽 128
    expect(layout.gaps).toHaveLength(2);
    expect(layout.gaps[0]).toEqual({
      afterSegmentId: "buddhist",
      beforeSegmentId: "taoist",
      startX: 3756,
      endX: 3884,
      centerX: 3820,
      width: 128,
    });

    // 道教段：start=3884, figuresStart=4076, 11尊宽=(10*200+300)=2300 -> end=6376
    expect(layout.segments[1].startX).toBe(3884);
    expect(layout.segments[1].endX).toBe(6376);

    // 第二个段间空白：6376..6504，中心 6440，宽 128
    expect(layout.gaps[1].centerX).toBe(6440);
    expect(layout.gaps[1].width).toBe(128);

    // 民间段：start=6504, figuresStart=6696, 13尊宽=(12*200+300)=2700 -> end=9396
    expect(layout.segments[2].startX).toBe(6504);
    expect(layout.segments[2].endX).toBe(9396);

    // 总宽 9396 + 96 = 9492, maxTranslateX = 9492 - 1280 = 8212
    expect(layout.trackWidth).toBe(9492);
    expect(layout.maxTranslateX).toBe(8212);
    expect(layout.scrollDistance).toBe(8212);
    expect(layout.outerHeight).toBe(860 + 8212);

    // 各段 startProgress 单调递增且落在 (0, 1)
    expect(layout.segments[1].startProgress).toBeCloseTo((3884 - 64) / 8212, 6);
    expect(layout.segments[2].startProgress).toBeCloseTo((6504 - 64) / 8212, 6);
  });

  it("handles track shorter than viewport without negative translate", () => {
    const layout = computeScrollLayout({
      ...baseInput,
      segments: [{ id: "buddhist", count: 1 }],
      viewportWidth: 2000,
    });
    expect(layout.maxTranslateX).toBe(0);
    expect(layout.scrollDistance).toBe(0);
    expect(layout.outerHeight).toBe(baseInput.viewportHeight);
    expect(layout.segments[0].startProgress).toBe(0);
  });
});

describe("scroll progress and parallax helpers", () => {
  it("clamps scrollYToProgress to [0, 1]", () => {
    expect(scrollYToProgress(0, 100, 1000)).toBe(0);
    expect(scrollYToProgress(100, 100, 1000)).toBe(0);
    expect(scrollYToProgress(600, 100, 1000)).toBe(0.5);
    expect(scrollYToProgress(1500, 100, 1000)).toBe(1);
    expect(scrollYToProgress(500, 100, 0)).toBe(0);
  });

  it("maps progress to translateX and 0.35x mist parallax", () => {
    expect(progressToTranslateX(-0.2, 5000)).toBe(0);
    expect(progressToTranslateX(0.5, 5000)).toBe(2500);
    expect(progressToTranslateX(1.5, 5000)).toBe(5000);
    expect(progressToMistOffset(0.5, 5000)).toBeCloseTo(
      2500 * MIST_PARALLAX,
      6,
    );
  });

  it("projects inter-division gaps into normalized viewport coordinates", () => {
    const projected = gapsToViewportNormalized(
      [
        { centerX: 1000, width: 128 },
        { centerX: 2280, width: 128 },
      ],
      1000,
      1280,
    );
    expect(projected[0]).toEqual({ center: 0, width: 0.1 });
    expect(projected[1]).toEqual({ center: 1, width: 0.1 });
  });

  it("detects active segment from viewport probe position", () => {
    const segments = [
      { startX: 64, endX: 1000 },
      { startX: 1128, endX: 2000 },
      { startX: 2128, endX: 3000 },
    ];
    expect(findActiveSegmentIndex(segments, 0, 1000)).toBe(0);
    expect(findActiveSegmentIndex(segments, 900, 1000)).toBe(1);
    expect(findActiveSegmentIndex(segments, 1900, 1000)).toBe(2);
  });

  it("computes keyboard focus target progress only when element is outside safe area", () => {
    // 已在安全区内，返回 null
    expect(targetProgressForElement(400, 200, 0, 4000, 1200)).toBeNull();
    // 超出右缘，居中到视口中央：center=2500 -> desiredTranslate=1900 -> p=0.475
    expect(targetProgressForElement(2400, 200, 0, 4000, 1200)).toBeCloseTo(
      0.475,
      6,
    );
    // 贴近开头，夹紧到 0
    expect(targetProgressForElement(20, 200, 500, 4000, 1200)).toBe(0);
  });
});

describe("computeCircularCropStyle", () => {
  it("always covers the circle (>= 100% on both axes) and stays within 0–100% position", () => {
    const cases = [
      [486, 102, 916, 922] as const, // 文殊骑青狮（大框）
      [18, 434, 114, 566] as const, // 观音冠中化佛（顶部小框）
      [146, 398, 340, 582] as const, // 赵公明黑脸虬髯（中上框）
    ];
    for (const box of cases) {
      const style = computeCircularCropStyle(box, 3 / 4, 0.78);
      expect(style.sizeX).toBeGreaterThanOrEqual(100);
      expect(style.sizeY).toBeGreaterThanOrEqual(100);
      expect(style.posX).toBeGreaterThanOrEqual(0);
      expect(style.posX).toBeLessThanOrEqual(100);
      expect(style.posY).toBeGreaterThanOrEqual(0);
      expect(style.posY).toBeLessThanOrEqual(100);
    }
  });

  it("centers a symmetric middle box near 50%", () => {
    const style = computeCircularCropStyle([400, 400, 600, 600], 3 / 4, 0.8);
    expect(style.posX).toBeCloseTo(50, 1);
    expect(style.posY).toBeCloseTo(50, 1);
  });
});
