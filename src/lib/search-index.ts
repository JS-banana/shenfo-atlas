import type { CollectionEntry } from "astro:content";
import { catalogSequence } from "./catalog";
import { featureGroups, featureTerms } from "./feature-terms";
import { serializeChoices } from "./finder-url";
import { axisHallAnchorId, sideHallAnchorId } from "./temple-plan";

type DeityData = CollectionEntry<"deities">["data"];
type SearchFields = Pick<
  DeityData,
  "name" | "aliases" | "category" | "tradition"
>;
type SearchSource = {
  id: string;
  data: SearchFields & Pick<DeityData, "priority">;
};
export type SearchIndexEntry = {
  id: string;
  thumb?: string;
  name: string;
  aliases: string[];
  category: string;
  tradition?: DeityData["tradition"];
  /** 神像沿用 /deities/:id/；其他结果直接指向组合、殿、专题或已选线索。 */
  href?: string;
};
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

type Hall = { name: string };

export function buildGuideIndex(
  groups: { id: string; data: { name: string } }[],
  temples: { id: string; data: { axis: Hall[][]; side_halls: Hall[] } }[],
  topics: { id: string; data: { title: string } }[],
): SearchIndexEntry[] {
  const guides: SearchIndexEntry[] = [];
  function add(
    href: string,
    name: string,
    category: string,
    aliases: string[] = [],
  ) {
    guides.push({ id: href, href, name, category, aliases });
  }
  for (const { id, data } of groups) add(`/groups/${id}/`, data.name, "组合");
  for (const { id, data } of temples) {
    const category = id === "buddhist" ? "佛寺" : "道观";
    const route = `/temples/${id}/`;
    add(route, category, "逛寺观");
    data.axis.forEach((segment, row) => {
      segment.forEach(({ name }, col) => {
        add(
          `${route}#${axisHallAnchorId(row, col, segment.length)}`,
          name,
          category,
        );
      });
    });
    data.side_halls.forEach(({ name }, index) => {
      add(`${route}#${sideHallAnchorId(index)}`, name, category);
    });
  }
  for (const { id, data } of topics) {
    add(`/topics/${id}/`, data.title, id === "benmingfo" ? "民俗说法" : "专题");
  }
  add("/benmingfo/", "本命佛查询", "民俗说法", ["生肖"]);
  const examples: Record<string, string[]> = {
    瓶: ["净瓶"],
    狮子: ["青狮", "骑狮"],
    虎: ["黑虎", "骑虎"],
    白象: ["骑象", "骑白象"],
    乐器: ["琵琶"],
    手指垂下触地: ["触地印"],
    双手合放膝前: ["禅定印"],
  };
  for (const group of featureGroups) {
    for (const value of featureTerms[group]) {
      add(
        `/find/?f=${serializeChoices([{ group, value }])}`,
        value,
        "按特征找",
        examples[value],
      );
    }
  }
  return guides;
}

export function resultHref(entry: SearchIndexEntry) {
  return entry.href ?? `/deities/${entry.id}/`;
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

export function searchIndex(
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
