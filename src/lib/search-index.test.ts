import { expect, test } from "vitest";
import {
  buildGuideIndex,
  buildSearchIndex,
  resultHref,
  searchIndex as searchDeities,
} from "./search-index";

function deity(id: string, name: string, aliases: string[] = []) {
  return {
    id,
    data: {
      name,
      aliases,
      category: "菩萨",
      tradition: "buddhist",
      priority: "P0",
      summary: "供图鉴页使用",
    } as const,
  };
}

test("索引只保留检索所需字段，按图鉴分区、类别、优先级排列", () => {
  const minor = deity("a-minor", "同名甲");
  const folk = deity("a-folk", "同名乙");
  const buddha = deity("a-buddha", "同名丙");
  const index = buildSearchIndex([
    { ...minor, data: { ...minor.data, priority: "P1" } },
    { ...folk, data: { ...folk.data, category: "民间神", tradition: "folk" } },
    deity("z-major", "同名丁"),
    { ...buddha, data: { ...buddha.data, category: "佛" } },
  ]);
  expect(index.map(({ id }) => id)).toEqual([
    "a-buddha",
    "z-major",
    "a-minor",
    "a-folk",
  ]);
  expect(index[0]).toEqual({
    id: "a-buddha",
    name: "同名丙",
    aliases: [],
    category: "佛",
    tradition: "buddhist",
  });
  expect(searchDeities(index, "同名").map(({ id }) => id)).toEqual(
    index.map(({ id }) => id),
  );
});

test("六档按匹配位置排序，每条取自己的最佳命中", () => {
  const index = buildSearchIndex([
    deity("a-alias-contains", "菩萨甲", ["前观音后"]),
    deity("b-name-contains", "南海观音"),
    deity("c-alias-prefix", "千手观音", ["观音大士", "观音圣像"]),
    deity("d-alias-exact", "白衣观音", ["观音大士", "观音"]),
    deity("e-name-prefix", "观音菩萨", ["观音"]),
    deity("f-name-exact", "观音"),
    deity("g-no-match", "地藏王菩萨"),
  ]);
  expect(
    searchDeities(index, "观音").map(({ id, match }) => [id, match]),
  ).toEqual([
    ["f-name-exact", { type: "name" }],
    ["e-name-prefix", { type: "name" }],
    ["d-alias-exact", { type: "alias", alias: "观音" }],
    ["c-alias-prefix", { type: "alias", alias: "观音大士" }],
    ["b-name-contains", { type: "name" }],
    ["a-alias-contains", { type: "alias", alias: "前观音后" }],
  ]);
});

test("保留命中的原始别名，供界面与正式名称一起展示", () => {
  const guangong = deity("guangong", "关公", ["关羽", "关帝", "关圣帝君"]);
  const index = buildSearchIndex([
    deity("guanyin", "观音菩萨", ["观世音", "南海观音"]),
    {
      ...guangong,
      data: { ...guangong.data, category: "帝君", tradition: "syncretic" },
    },
  ]);
  expect(searchDeities(index, "南海观音")).toMatchObject([
    {
      id: "guanyin",
      name: "观音菩萨",
      match: { type: "alias", alias: "南海观音" },
    },
  ]);
  expect(searchDeities(index, "关帝")).toMatchObject([
    { id: "guangong", name: "关公", match: { type: "alias", alias: "关帝" } },
  ]);
});

test("名称和查询都忽略空白、大小写，空查询返回空数组", () => {
  const index = buildSearchIndex([
    deity("guanyin", "Guān Yīn", ["南海　观音"]),
  ]);
  expect(searchDeities(index, "\tGUĀN  yīn ").at(0)?.match).toEqual({
    type: "name",
  });
  expect(searchDeities(index, " 南海观音 ").at(0)?.match).toEqual({
    type: "alias",
    alias: "南海　观音",
  });
  expect(searchDeities(index, "")).toEqual([]);
  expect(searchDeities(index, "　 \t\n")).toEqual([]);
});

test("站内索引保留同名组合和神像，也可直达同段殿、配殿、专题和特征", () => {
  const entries = [
    ...buildSearchIndex([deity("sanguan", "三官大帝")]),
    ...buildGuideIndex(
      [{ id: "sanguan", data: { name: "三官" } }],
      [
        {
          id: "taoist",
          data: {
            axis: [
              [{ name: "山门" }],
              [{ name: "三清殿／三清阁" }, { name: "四御殿" }],
            ],
            side_halls: [{ name: "三官殿" }],
          },
        },
      ],
      [{ id: "caishen", data: { title: "在财神殿认财神" } }],
    ),
  ];
  const paths = (q: string) => searchDeities(entries, q).map(resultHref);
  expect(paths("三官")).toEqual([
    "/groups/sanguan/",
    "/deities/sanguan/",
    "/temples/taoist/#hall-side-1",
  ]);
  expect(paths("三清阁")).toEqual(["/temples/taoist/#hall-axis-2-1"]);
  expect(paths("四御殿")).toEqual(["/temples/taoist/#hall-axis-2-2"]);
  expect(paths("财神")).toEqual(["/topics/caishen/"]);
  expect(paths("净瓶")).toEqual([
    `/find/?f=attributes:${encodeURIComponent("瓶")}`,
  ]);
  expect(paths("生肖")).toContain("/benmingfo/");
});

test("最多返回排序后的前八条", () => {
  const index = buildSearchIndex([
    ...Array.from({ length: 9 }, (_, i) => deity(`entry-${i}`, `观音${i}`)),
    deity("last", "观音"),
  ]);
  expect(searchDeities(index, "观音").map(({ id }) => id)).toEqual([
    "last",
    "entry-0",
    "entry-1",
    "entry-2",
    "entry-3",
    "entry-4",
    "entry-5",
    "entry-6",
  ]);
});

test("传入缩略图映射时仅给有图的条目输出 thumb 并透传给搜索结果", () => {
  const index = buildSearchIndex(
    [deity("guanyin", "观音菩萨", ["南海观音"]), deity("plain", "观音无图")],
    new Map([["guanyin", "/_astro/guanyin-thumb.webp"]]),
  );
  expect(index.find(({ id }) => id === "guanyin")?.thumb).toBe(
    "/_astro/guanyin-thumb.webp",
  );
  expect("thumb" in (index.find(({ id }) => id === "plain") ?? {})).toBe(false);
  expect(searchDeities(index, "南海观音")[0]?.thumb).toBe(
    "/_astro/guanyin-thumb.webp",
  );
});
