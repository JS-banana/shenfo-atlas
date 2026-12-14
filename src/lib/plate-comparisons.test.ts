import type { CollectionEntry } from "astro:content";
import { parseFrontmatter } from "astro/markdown";
import { expect, test } from "vitest";
import cropYaml from "../content/feature-crops.yaml?raw";
import { comparisonFor, comparisonPlates } from "./plate-comparisons";

const yaml = import.meta.glob<string>("../content/deities/*.yaml", {
  eager: true,
  query: "?raw",
  import: "default",
});

function loadPlates() {
  const deities = new Map<string, CollectionEntry<"deities">>();
  for (const source of Object.values(yaml)) {
    const { frontmatter: data } = parseFrontmatter(`---\n${source}\n---`);
    data.illustration.file = { width: 1200, height: 1600 };
    deities.set(data.id, { id: data.id, data } as CollectionEntry<"deities">);
  }
  const { frontmatter } = parseFrontmatter(`---\ncrops:\n${cropYaml}\n---`);
  const crops = frontmatter.crops.map(
    (data: CollectionEntry<"featureCrops">["data"]) => ({ data }),
  );
  return comparisonPlates(deities, crops);
}

test("用实际标注生成对照，双向查询都把当前神像排在前面", () => {
  const plates = loadPlates();
  expect(
    comparisonFor(plates, "dashizhi", "guanyin")?.map((f) => f.detail),
  ).toEqual(["宝瓶", "化佛"]);
  expect(
    comparisonFor(plates, "wenshu", "puxian")?.map((f) => f.detail),
  ).toEqual(["青狮", "白象"]);
  expect(comparisonFor(plates, "guanyin", "zhunti")).toBeUndefined();
  expect(comparisonFor(plates, "guanyin")).toBeUndefined();
});
