import { expect, test } from "vitest";
import { getMainVisual } from "./main-visual";

const file = {
  src: "/statue.jpg",
  width: 1080,
  height: 1440,
  format: "jpg" as const,
};
const illustration = {
  file: { ...file, src: "/illustration.jpg" },
  ai_generated: true as const,
  generator: "imagegen",
  generation_report: "docs/research/example.md",
  verified_features: ["骑青狮", "手持直剑"],
  marks: [],
};
const photo = {
  file,
  page_url: "https://example.com/statue",
  credit: "示例",
  source: "示例",
  license: "CC0",
  location_or_object: "正殿",
  target_in_frame: "中央像",
  verified_features: ["青狮"],
};
const images = { main: photo, detail: [], history: [] };
const name = "文殊菩萨";

test("优先选识别插画，只有插画时也返回主视觉和画面描述", () => {
  const expected = {
    kind: "illustration",
    file: illustration.file,
    alt: "文殊菩萨，骑青狮；手持直剑。",
  };
  expect(getMainVisual({ name, illustration, images })).toEqual(expected);
  expect(getMainVisual({ name, illustration })).toEqual(expected);
});

test("无插画时选实拍主图", () => {
  expect(getMainVisual({ name, images })).toMatchObject({
    kind: "photo",
    file,
    photo,
  });
});

test("无图或首页推荐条目缺失时没有主视觉", () => {
  expect(getMainVisual({ name })).toBeUndefined();
  expect(getMainVisual()).toBeUndefined();
});
