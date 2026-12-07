import type { CollectionEntry } from "astro:content";
import { catalogSequence } from "./catalog";

type DeityData = CollectionEntry<"deities">["data"];
type SearchFields = Pick<
  DeityData,
  "name" | "aliases" | "category" | "tradition"
>;
type SearchSource = {
  id: string;
  data: SearchFields & Pick<DeityData, "priority">;
};
export type SearchIndexEntry = { id: string; thumb?: string } & SearchFields;
export type SearchResult = SearchIndexEntry & {
  match: { type: "name" } | { type: "alias"; alias: string };
};

export function buildSearchIndex(
  entries: readonly SearchSource[],
  thumbs?: ReadonlyMap<string, string>,
): SearchIndexEntry[] {
  return catalogSequence([...entries]).map(
    ({ id, data: { name, aliases, category, tradition } }) => {
      const thumb = thumbs?.get(id);
      return {
        id,
        name,
        aliases: [...aliases],
        category,
        tradition,
        ...(thumb ? { thumb } : {}),
      };
    },
  );
}

function normalize(value: string) {
  return value.replace(/\s+/g, "").toLowerCase();
}

function rankMatch(
  value: string,
  query: string,
  ranks: readonly [number, number, number],
) {
  const name = normalize(value);
  if (name === query) return ranks[0];
  if (name.startsWith(query)) return ranks[1];
  if (name.includes(query)) return ranks[2];
  return Infinity;
}

export function searchDeities(
  index: readonly SearchIndexEntry[],
  query: string,
): SearchResult[] {
  const term = normalize(query);
  if (!term) return [];

  const matches: { rank: number; result: SearchResult }[] = [];
  for (const entry of index) {
    let rank = rankMatch(entry.name, term, [0, 1, 4]);
    let match: SearchResult["match"] = { type: "name" };
    for (const alias of entry.aliases) {
      const aliasRank = rankMatch(alias, term, [2, 3, 5]);
      if (aliasRank < rank) {
        rank = aliasRank;
        match = { type: "alias", alias };
      }
    }
    if (rank !== Infinity) matches.push({ rank, result: { ...entry, match } });
  }
  // 索引已按图鉴排序，稳定排序会在同档保留原顺序。
  return matches
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 8)
    .map(({ result }) => result);
}
