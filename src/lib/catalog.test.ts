import { expect, test } from "vitest";
import { groupDeities, validateConfusionLinks } from "./catalog";

test("三个分区按体系归档，区内按优先级和拼音 id 排序", () => {
  const entries = [
    { id: "a", data: { tradition: "folk", priority: "P1" } },
    { id: "z", data: { tradition: "syncretic", priority: "P0" } },
    { id: "b", data: { tradition: "folk", priority: "P0" } },
    { id: "c", data: { tradition: "buddhist", priority: "P0" } },
  ] as const;
  expect(
    groupDeities([...entries]).map(({ name, entries }) => [
      name,
      entries.map(({ id }) => id),
    ]),
  ).toEqual([
    ["佛教", ["c"]],
    ["道教", []],
    ["民间与跨教", ["b", "z", "a"]],
  ]);
});

test("易混对象可保留纯文字，也可引用集合中的条目", () => {
  expect(() =>
    validateConfusionLinks([
      { id: "yaoshi", data: { confusions: [{ with_id: "amituo" }, {}] } },
      { id: "amituo", data: { confusions: [] } },
    ]),
  ).not.toThrow();
});

test("目标缺失时标出出错的条目和引用", () => {
  expect(() =>
    validateConfusionLinks([
      { id: "yaoshi", data: { confusions: [{ with_id: "amituo" }] } },
    ]),
  ).toThrow("yaoshi.yaml 的 confusions.with_id 指向不存在的条目 amituo");
});
