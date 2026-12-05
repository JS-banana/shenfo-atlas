import { expect, test } from "vitest";
import { hasMarkdownLink, parseTopicLinks } from "./topic-links";

const topics = new Set(["benmingfo", "another-topic"]);

test("专题链接转换成站内路由，保留原文本和链接顺序", () => {
  expect(
    parseTopicLinks(
      "参见[本命佛](../topics/benmingfo.md)和[另一篇](../topics/another-topic.md)。",
      topics,
    ),
  ).toEqual([
    "参见",
    { label: "本命佛", href: "/topics/benmingfo/" },
    "和",
    { label: "另一篇", href: "/topics/another-topic/" },
    "。",
  ]);
  expect(parseTopicLinks("普通文字 [注]", topics)).toEqual(["普通文字 [注]"]);
});

test("专题链接指向缺失目标时失败", () => {
  expect(() => parseTopicLinks("[错链](../topics/missing.md)", topics)).toThrow(
    "行内链接指向不存在的专题：missing",
  );
});

test.each([
  "[条目](../deities/guanyin.yaml)",
  "[锚点](../topics/benmingfo.md#part)",
  "[站外](https://example.com)",
  "[空地址]()",
  "[未闭合](../topics/benmingfo.md",
  '[带标题](../topics/benmingfo.md "标题")',
  "[引用][ref]",
  "[带[内括号]的标题](../topics/benmingfo.md)",
  "[ref]: ../topics/benmingfo.md",
  "![图](../topics/benmingfo.md)",
  "<https://example.com>",
])("不支持的链接语法会被识别并拒绝（%s）", (text) => {
  expect(hasMarkdownLink(text)).toBe(true);
  expect(() => parseTopicLinks(text, topics)).toThrow(
    "不支持的 Markdown 链接写法",
  );
});
