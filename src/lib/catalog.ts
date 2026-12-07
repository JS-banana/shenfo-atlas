export const traditionNames = {
  buddhist: "佛教",
  taoist: "道教",
  folk: "民间",
  syncretic: "跨教",
} as const;

const divisions = [
  {
    id: "buddhist",
    name: "佛教",
    traditions: ["buddhist"],
    categories: ["佛", "菩萨", "明王", "天王", "护法", "罗汉", "弟子", "祖师"],
  },
  {
    id: "taoist",
    name: "道教",
    traditions: ["taoist"],
    categories: ["天尊", "帝君", "元君", "尊神", "仙真", "护法"],
  },
  {
    id: "folk",
    name: "民间与跨教",
    traditions: ["folk", "syncretic"],
    categories: ["帝君", "元君", "民间神", "先贤"],
  },
];

type CatalogEntry = {
  id: string;
  data: Pick<
    CollectionEntry<"deities">["data"],
    "tradition" | "category" | "priority"
  >;
};

export function groupDeities<T extends CatalogEntry>(entries: T[]) {
  return divisions.map(({ id, name, traditions, categories }) => {
    const rank = new Map(
      categories.map((category, index) => [category, index]),
    );
    return {
      id,
      name,
      entries: entries
        .filter(({ data }) => traditions.includes(data.tradition))
        .sort(
          (a, b) =>
            (rank.get(a.data.category) ?? categories.length) -
              (rank.get(b.data.category) ?? categories.length) ||
            a.data.priority.localeCompare(b.data.priority) ||
            a.id.localeCompare(b.id, "en"),
        ),
    };
  });
}

// 图版编号和"前一尊 / 后一尊"都沿用图鉴列表的排列顺序。
export function catalogSequence<T extends CatalogEntry>(entries: T[]) {
  return groupDeities(entries).flatMap((division) => division.entries);
}

// 集合加载完再核对，删除目标文件时也能查出旧条目里的悬空链接。
export function validateConfusionLinks(
  entries: { id: string; data: { confusions: { with_id?: string }[] } }[],
) {
  const ids = new Set(entries.map((entry) => entry.id));
  for (const { id, data } of entries) {
    for (const { with_id } of data.confusions) {
      if (with_id && !ids.has(with_id)) {
        throw new Error(
          `${id}.yaml 的 confusions.with_id 指向不存在的条目 ${with_id}`,
        );
      }
    }
  }
}

import type { CollectionEntry } from "astro:content";
