import type { FinderEntry } from "./feature-finder";
import type { FeatureGroup } from "./feature-terms";
import { requireDeity } from "./guide-entries";

type CropTerm = { group: FeatureGroup; term: string };
type CropReference = CropTerm & { deity_id: string };
type CropDeity = {
  id: string;
  data: { features: FinderEntry["features"]; illustration?: object };
};

export function validateFeatureCrops(
  crops: readonly { data: CropReference }[],
  deities: readonly CropDeity[],
) {
  const entries = new Map(deities.map((entry) => [entry.id, entry]));
  const seen = new Set<string>();
  for (const {
    data: { group, term, deity_id },
  } of crops) {
    const key = `${group}:${term}`;
    const field = `feature-crops.yaml 的 ${key}（${deity_id}）`;
    if (seen.has(key)) throw new Error(`${field} 的分组和词条重复`);
    seen.add(key);

    const { data } = requireDeity(entries, deity_id, field);
    if (!data.features[group].includes(term)) {
      throw new Error(
        `${field} 引用的条目在 features.${group} 中缺少「${term}」`,
      );
    }
    if (!data.illustration) throw new Error(`${field} 引用的条目缺少插画`);
  }
}

export function featureCropFor<T extends CropTerm>(
  crops: readonly { data: T }[],
  group: FeatureGroup,
  term: string,
) {
  return crops.find(({ data }) => data.group === group && data.term === term)
    ?.data;
}
