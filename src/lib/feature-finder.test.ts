import { parseFrontmatter } from "astro/markdown";
import { expect, test } from "vitest";
import { type FinderEntry, findDeities, nextClues } from "./feature-finder";
import { featureGroups, featureTerms, quickCues } from "./feature-terms";

const sources = import.meta.glob<string>("../content/deities/*.yaml", {
  eager: true,
  query: "?raw",
  import: "default",
});

// 用 Astro 的 YAML frontmatter 解析器读取正式条目，漏标会直接反映在候选里。
const entries: FinderEntry[] = Object.values(sources).map((source) => {
  const { frontmatter } = parseFrontmatter(`---\n${source}\n---`);
  return { id: frontmatter.id, features: frontmatter.features };
});

test("空选择保留所有条目和原顺序，每个可选词都有候选", () => {
  const { matches, counts } = findDeities(entries, []);
  expect(matches).toEqual(entries);
  for (const group of featureGroups) {
    for (const value of featureTerms[group]) {
      expect(counts[group][value], value).toBeGreaterThan(0);
    }
  }
});

test("八个快捷线索各有候选，合计能触达至少四分之三的条目", () => {
  const reached = new Set<string>();
  for (const cue of quickCues) {
    const { matches } = findDeities(entries, [cue]);
    expect(matches.length, cue.value).toBeGreaterThan(0);
    for (const entry of matches) reached.add(entry.id);
  }
  expect(reached.size / entries.length).toBeGreaterThanOrEqual(0.75);
});

test("单选后只在当前候选中计数，跨维度选择取交集", () => {
  const lion = { group: "mount", value: "狮子" } as const;
  const { matches, counts } = findDeities(entries, [lion]);
  expect(matches.map(({ id }) => id).sort()).toEqual(["taiyi", "wenshu"]);
  expect(counts.attributes.剑).toBe(1);
  expect(counts.attributes.柳枝).toBe(1);
  expect(counts.mount.白象).toBe(0);
  expect(
    findDeities(entries, [
      lion,
      { group: "attributes", value: "剑" },
    ]).matches.map(({ id }) => id),
  ).toEqual(["wenshu"]);
});

test("再看一处只推荐可区分候选的线索，不重复同一批结果", () => {
  const { matches } = findDeities(entries, [{ group: "mount", value: "狮子" }]);
  const clues = nextClues(matches);
  expect(clues).toHaveLength(2);
  expect(clues).toContainEqual({ group: "mount", value: "九头狮" });
  const ids = clues.map((choice) =>
    findDeities(matches, [choice]).matches.map(({ id }) => id),
  );
  expect(ids).toContainEqual(["wenshu"]);
  expect(ids).toContainEqual(["taiyi"]);
  expect(nextClues([])).toEqual([]);
  expect(nextClues(matches.slice(0, 1))).toEqual([]);
  expect(nextClues(entries).length).toBeLessThanOrEqual(4);
});

test("没有共同候选时，再加任何特征都是零尊", () => {
  const { matches, counts } = findDeities(entries, [
    { group: "mount", value: "白象" },
    { group: "attributes", value: "剑" },
  ]);
  expect(matches).toEqual([]);
  expect(
    Object.values(counts)
      .flatMap(Object.values)
      .every((count) => count === 0),
  ).toBe(true);
});

test("手里的动物和组内其他成员的持物可以一起命中", () => {
  const { matches, counts } = findDeities(entries, [
    { group: "mount", value: "蛇" },
    { group: "attributes", value: "乐器" },
  ]);
  expect(matches.map(({ id }) => id)).toEqual(["sidatianwang"]);
  expect(counts.mount.龙).toBe(1);
  expect(counts.attributes.剑).toBe(1);
});

test("足下、座旁及叙事伴兽也能参加同维度交集", () => {
  const animals = (...values: string[]) =>
    findDeities(
      entries,
      values.map((value) => ({ group: "mount", value })),
    )
      .matches.map(({ id }) => id)
      .sort();
  expect(animals("蛇", "龟")).toEqual(["zhenwu"]);
  expect(animals("龙", "虎")).toEqual(["luohan", "yaowang"]);
  expect(animals("座旁瑞兽（谛听）")).toContain("dizang");
});

test("特定坐骑或冠饰不会在加选上位词时消失", () => {
  for (const { id, features } of entries) {
    if (features.mount.includes("九头狮"))
      expect(features.mount, id).toContain("狮子");
    if (
      features.head.some((term) =>
        ["化佛冠", "宝瓶冠", "五佛冠"].includes(term),
      )
    ) {
      expect(features.head, id).toContain("宝冠");
    }
  }
});

test("口诀里的持物和披发能找到本尊，也保留其他有据的变体", () => {
  const cases = [
    ["attributes", "伞", ["sidatianwang"]],
    ["attributes", "塔", ["sidatianwang"]],
    ["attributes", "绳索", ["budongmingwang", "menshen"]],
    ["attributes", "葫芦", ["baxian", "jigong"]],
    ["attributes", "花篮", ["baxian"]],
    ["head", "披发", ["zhenwu"]],
  ] as const;
  for (const [group, value, ids] of cases) {
    const { matches } = findDeities(entries, [{ group, value }]);
    expect(
      matches.map((entry) => entry.id),
      value,
    ).toEqual(expect.arrayContaining([...ids]));
  }
  expect(Object.values(featureTerms).flat()).not.toContain("赤足");
});

test("只有成对组像使用张闭口和老少二僧特征", () => {
  for (const [value, id] of [
    ["一张口一闭口", "jingang-lishi"],
    ["一老一少两僧", "jiaye-anan"],
  ]) {
    const { matches } = findDeities(entries, [{ group: "face_body", value }]);
    expect(
      matches.map((entry) => entry.id),
      value,
    ).toEqual([id]);
  }
});

test("有图像或变体依据的组合保留对应神像", () => {
  const cases = [
    ["sidatianwang", "attributes", "乐器", "attributes", "塔"],
    ["budongmingwang", "attributes", "剑", "attributes", "绳索"],
    ["baxian", "attributes", "杖", "attributes", "葫芦"],
    ["menshen", "attributes", "桃符", "attributes", "绳索"],
    ["jigong", "attributes", "扇子", "attributes", "葫芦"],
    ["zhenwu", "head", "披发", "mount", "龟"],
    ["zhenwu", "head", "武将盔", "mount", "蛇"],
    ["xukongzang", "attributes", "宝珠", "attributes", "拂尘"],
    ["yuelao", "attributes", "经书经盒或书卷", "attributes", "红线"],
    ["yaowang", "attributes", "医针", "mount", "虎"],
    ["yuanshi", "head", "道冠", "attributes", "宝珠"],
    ["zhunti", "face_body", "额上第三眼", "face_body", "多臂"],
    ["puxian", "mount", "白象", "attributes", "经书经盒或书卷"],
    ["piluzhena", "head", "螺发肉髻", "hands", "一手握另一手食指"],
    ["xukongzang", "head", "宝冠", "head", "五佛冠"],
    ["wencaishen", "head", "官帽", "attributes", "笏板"],
    ["zaojun", "head", "官帽", "face_body", "红脸"],
    ["mile", "attributes", "布袋", "attributes", "念珠"],
    ["mile", "head", "宝冠", "hands", "双手合放膝前"],
    ["amituo", "attributes", "莲台", "hands", "垂手向前摊掌"],
  ] as const;
  for (const [id, firstGroup, firstValue, secondGroup, secondValue] of cases) {
    const { matches } = findDeities(entries, [
      { group: firstGroup, value: firstValue },
      { group: secondGroup, value: secondValue },
    ]);
    expect(
      matches.map((entry) => entry.id),
      id,
    ).toContain(id);
  }
});
