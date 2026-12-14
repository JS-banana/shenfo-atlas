import type { CollectionEntry } from "astro:content";
import { featureCropFor } from "./feature-crops";
import { requireDeity } from "./guide-entries";
import { computeCircularCropStyle } from "./scroll-layout";

// 必须逐对核实局部图、口诀与易混点吻合。不能按第一条口诀自动配图。
const comparisons = [
  {
    tab: "看坐骑",
    group: "mount",
    title: "文殊与普贤",
    hint: "文殊常骑青狮，普贤常骑白象。若省去了坐骑，再看同龛的主尊和题签。",
    pair: [
      { id: "wenshu", term: "狮子", detail: "青狮", tell: 1 },
      { id: "puxian", term: "白象", detail: "白象", tell: 1 },
    ],
  },
  {
    tab: "看宝冠",
    group: "head",
    title: "观音与大势至",
    hint: "同在阿弥陀佛两旁，观音冠中常有一尊小佛，大势至冠中常有一只宝瓶。",
    pair: [
      { id: "guanyin", term: "化佛冠", detail: "化佛", tell: 1 },
      { id: "dashizhi", term: "宝瓶冠", detail: "宝瓶", tell: 1 },
    ],
  },
  {
    tab: "看面相",
    group: "face_body",
    title: "关公与赵公明",
    hint: "同是武财神，关公常见红脸长髯，赵公明多是黑脸虬髯，身边还可能有黑虎。",
    pair: [
      { id: "guangong", term: "红脸", detail: "红脸", tell: 1 },
      { id: "zhaogongming", term: "黑脸", detail: "黑脸", tell: 1 },
    ],
  },
] as const;

export function comparisonPlates(
  deities: Map<string, CollectionEntry<"deities">>,
  crops: CollectionEntry<"featureCrops">[],
) {
  return comparisons.map(({ tab, title, hint, group, pair }) => ({
    tab,
    title,
    hint,
    figures: pair.map(({ id, term, detail, tell }) => {
      const { data } = requireDeity(deities, id, "辨像对照");
      const crop = featureCropFor(crops, group, term);
      const illustration = data.illustration;
      if (
        crop?.deity_id !== id ||
        !illustration?.marks.some((mark) => mark.tell === tell)
      ) {
        throw new Error(`辨像对照缺少 ${id} 的「${term}」局部图或圈号 ${tell}`);
      }
      const { file } = illustration;
      const { sizeX, sizeY, posX, posY } = computeCircularCropStyle(
        crop.box,
        file.width / file.height,
        0.82,
      );
      return {
        id,
        name: data.name,
        file,
        detail,
        tell,
        zoom: `width:${sizeX}%;height:${sizeY}%;left:${(1 - sizeX / 100) * posX}%;top:${(1 - sizeY / 100) * posY}%`,
      };
    }),
  }));
}

export type ComparisonFigures = ReturnType<
  typeof comparisonPlates
>[number]["figures"];

export function comparisonFor(
  plates: ReturnType<typeof comparisonPlates>,
  id: string,
  otherId?: string,
) {
  for (const {
    figures: [a, b],
  } of plates) {
    if (id === a.id && otherId === b.id) return [a, b];
    if (id === b.id && otherId === a.id) return [b, a];
  }
}
