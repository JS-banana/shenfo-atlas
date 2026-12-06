import type { FeatureChoice } from "./feature-finder";
import { featureGroups, featureTerms } from "./feature-terms";

const orderedChoices = featureGroups.flatMap((group) =>
  featureTerms[group].map((value) => ({
    token: `${group}:${value}`,
    choice: { group, value },
  })),
);

export function serializeChoices(choices: readonly FeatureChoice[]) {
  const selected = new Set(
    choices.map(({ group, value }) => `${group}:${value}`),
  );
  return orderedChoices
    .filter(({ token }) => selected.has(token))
    .map(
      ({ choice: { group, value } }) => `${group}:${encodeURIComponent(value)}`,
    )
    .join(",");
}

export function searchWithChoices(
  search: string,
  choices: readonly FeatureChoice[],
): string {
  const params = new URLSearchParams(search);
  params.delete("f");
  const serialized = serializeChoices(choices);
  // 词条已经转义，直接拼入以免 URLSearchParams 再编码其中的百分号。
  return [params.toString(), serialized && `f=${serialized}`]
    .filter(Boolean)
    .join("&");
}

export function parseChoices(search: string): FeatureChoice[] {
  const raw = search.match(/(?:^\??|&)f=([^&]*)/)?.[1];
  // 兼容 URLSearchParams.set 对分隔符的外层编码；词内逗号须在拆项后解码。
  const value = raw?.includes(":") ? raw : new URLSearchParams(search).get("f");
  const selected = new Set<string>();
  for (const token of value?.split(",") ?? []) {
    try {
      selected.add(decodeURIComponent(token));
    } catch {
      // 手改链接里的一项可能含无效的百分号编码，其他项仍可恢复。
    }
  }
  return orderedChoices.flatMap(({ token, choice }) =>
    selected.has(token) ? [{ ...choice }] : [],
  );
}
