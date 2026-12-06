import {
  type FeatureGroup,
  featureGroups,
  featureTerms,
} from "./feature-terms";

export type FinderEntry = {
  id: string;
  features: Record<FeatureGroup, readonly string[]>;
};

export type FeatureChoice = { group: FeatureGroup; value: string };

export function findDeities<T extends FinderEntry>(
  entries: readonly T[],
  selected: readonly FeatureChoice[],
) {
  const matches = entries.filter(({ features }) =>
    selected.every(({ group, value }) => features[group].includes(value)),
  );

  // 再选一项只会缩小当前候选集。每条即使含有同一线索的多个变体，也只计一次。
  const counts: Record<string, Record<string, number>> = {};
  for (const group of featureGroups) {
    counts[group] = {};
    for (const value of featureTerms[group]) {
      counts[group][value] = matches.filter(({ features }) =>
        features[group].includes(value),
      ).length;
    }
  }
  return { matches, counts };
}
