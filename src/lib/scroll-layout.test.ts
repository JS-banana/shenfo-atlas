import { describe, expect, it } from "vitest";
import {
  computeCircularCropStyle,
  findActiveSegmentIndex,
  gapsToViewportNormalized,
  MIST_PARALLAX,
  progressToMistOffset,
  progressToTranslateX,
  scrollYToProgress,
  targetProgressForElement,
} from "./scroll-layout";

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
