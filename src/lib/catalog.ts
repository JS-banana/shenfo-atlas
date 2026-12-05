export const traditionNames = {
  buddhist: "佛教",
  taoist: "道教",
  folk: "民间",
  syncretic: "跨教",
} as const;

const divisions = [
  { id: "buddhist", name: "佛教", traditions: ["buddhist"] },
  { id: "taoist", name: "道教", traditions: ["taoist"] },
  { id: "folk", name: "民间与跨教", traditions: ["folk", "syncretic"] },
];

interface CatalogEntry {
  id: string;
  data: { tradition: keyof typeof traditionNames; priority: "P0" | "P1" };
}

export function groupDeities<T extends CatalogEntry>(entries: T[]) {
  return divisions.map(({ id, name, traditions }) => ({
    id,
    name,
    entries: entries
      .filter(({ data }) => traditions.includes(data.tradition))
      .sort(
        (a, b) =>
          a.data.priority.localeCompare(b.data.priority) ||
          a.id.localeCompare(b.id, "en"),
      ),
  }));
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
