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

/** 只提示能把当前候选分开的可见特征，同一批候选不重复提示。 */
export function nextClues(matches: readonly FinderEntry[]): FeatureChoice[] {
  if (matches.length < 2) return [];
  const subsets = new Map<string, { choice: FeatureChoice; size: number }>();
  for (const group of featureGroups) {
    for (const value of featureTerms[group]) {
      const subset = matches.filter(({ features }) =>
        features[group].includes(value),
      );
      if (!subset.length || subset.length === matches.length) continue;
      const key = subset.map(({ id }) => id).join(",");
      const saved = subsets.get(key);
      // 按部位顺序优先保留动物等直观线索，同一部位再选短词。
      if (
        !saved ||
        (saved.choice.group === group &&
          saved.choice.value.length > value.length)
      ) {
        subsets.set(key, { choice: { group, value }, size: subset.length });
      }
    }
  }
  // 优先给出能把候选大致分成两半的线索，而不是堆一排罕见特征。
  const distance = (size: number) => Math.abs(matches.length - 2 * size);
  return [...subsets.values()]
    .sort((a, b) => distance(a.size) - distance(b.size))
    .slice(0, 4)
    .map(({ choice }) => choice);
}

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
