import { expect, test } from "vitest";
import {
  catalogSequence,
  groupDeities,
  validateConfusionLinks,
} from "./catalog";

test("三个分区按体系归档，区内按类别、优先级和 id 排序", () => {
  const entries = [
    { id: "a", data: { tradition: "folk", category: "先贤", priority: "P0" } },
    {
      id: "z",
      data: { tradition: "syncretic", category: "民间神", priority: "P0" },
    },
    {
      id: "b",
      data: { tradition: "folk", category: "民间神", priority: "P0" },
    },
    {
      id: "c",
      data: { tradition: "syncretic", category: "民间神", priority: "P1" },
    },
    {
      id: "d",
      data: { tradition: "syncretic", category: "帝君", priority: "P1" },
    },
    {
      id: "e",
      data: { tradition: "syncretic", category: "元君", priority: "P0" },
    },
    {
      id: "f",
      data: { tradition: "buddhist", category: "菩萨", priority: "P0" },
    },
    {
      id: "g",
      data: { tradition: "buddhist", category: "佛", priority: "P1" },
    },
    {
      id: "h",
      data: { tradition: "buddhist", category: "护法", priority: "P0" },
    },
    {
      id: "i",
      data: { tradition: "buddhist", category: "天王", priority: "P0" },
    },
    {
      id: "j",
      data: { tradition: "buddhist", category: "明王", priority: "P0" },
    },
    {
      id: "k",
      data: { tradition: "taoist", category: "护法", priority: "P0" },
    },
    {
      id: "l",
      data: { tradition: "taoist", category: "仙真", priority: "P1" },
    },
    {
      id: "m",
      data: { tradition: "taoist", category: "天尊", priority: "P0" },
    },
  ] as const;
  expect(
    groupDeities([...entries]).map(({ name, entries }) => [
      name,
      entries.map(({ id }) => id),
    ]),
  ).toEqual([
    ["佛教", ["g", "f", "j", "i", "h"]],
    ["道教", ["m", "l", "k"]],
    ["民间与跨教", ["d", "e", "b", "z", "c", "a"]],
  ]);
});

test("图版顺序把三个分区首尾相接", () => {
  const entries = [
    {
      id: "t",
      data: { tradition: "taoist", category: "天尊", priority: "P0" },
    },
    { id: "f", data: { tradition: "folk", category: "先贤", priority: "P0" } },
    {
      id: "b",
      data: { tradition: "buddhist", category: "菩萨", priority: "P0" },
    },
    {
      id: "a",
      data: { tradition: "buddhist", category: "佛", priority: "P0" },
    },
  ] as const;
  expect(catalogSequence([...entries]).map(({ id }) => id)).toEqual([
    "a",
    "b",
    "t",
    "f",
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
