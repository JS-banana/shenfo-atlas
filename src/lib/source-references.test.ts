import { expect, test } from "vitest";
import { sourceReferences } from "./source-references";

const source = {
  id: "s1",
  title: "原典",
  url: "https://example.com",
  tier: "A",
};

test("来源 schema 接受本条来源的冷知识和分歧引用", () => {
  expect(
    sourceReferences.safeParse({
      sources: [source],
      trivia: [{ text: "冷知识", source: "s1" }],
      disputes: [
        { topic: "分歧", views: [{ view: "一种说法", source: "s1" }] },
      ],
    }).success,
  ).toBe(true);
});

test("来源 schema 拒绝重复 id 和悬空引用，并报告具体字段", () => {
  const result = sourceReferences.safeParse({
    sources: [source, { ...source, id: " s1 " }],
    trivia: [{ text: "冷知识", source: "s9" }],
    disputes: [{ topic: "分歧", views: [{ view: "一种说法", source: "s8" }] }],
  });
  expect(result.success).toBe(false);
  expect(result.error?.issues).toMatchObject([
    { path: ["sources", 1, "id"], message: "来源 id 重复：s1" },
    { path: ["trivia", 0, "source"], message: "本条未收录来源 s9" },
    {
      path: ["disputes", 0, "views", 0, "source"],
      message: "本条未收录来源 s8",
    },
  ]);
});
