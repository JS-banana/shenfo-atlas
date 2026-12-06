import { expect, test } from "vitest";
import { featureCropFor, validateFeatureCrops } from "./feature-crops";

const lion = {
  data: {
    group: "mount",
    term: "狮子",
    deity_id: "wenshu",
    box: [465, 55, 920, 560],
    caption: "文殊的青狮",
  },
} as const;

const wenshu = {
  id: "wenshu",
  data: {
    features: {
      mount: ["狮子"],
      attributes: [],
      head: [],
      face_body: [],
      hands: [],
    },
    illustration: { file: "./wenshu.jpg" },
  },
};

test("带插画且有该特征的条目通过校验，小圆图用分组与词条一起查找", () => {
  expect(() => validateFeatureCrops([lion], [wenshu])).not.toThrow();
  expect(featureCropFor([lion], "mount", "狮子")).toBe(lion.data);
  expect(featureCropFor([lion], "mount", "马")).toBeUndefined();
  expect(featureCropFor([lion], "head", "狮子")).toBeUndefined();
});

test("小圆图引用不存在的条目时报出词条和目标", () => {
  expect(() => validateFeatureCrops([lion], [])).toThrow(
    "feature-crops.yaml 的 mount:狮子（wenshu） 的 deity_id 指向不存在的条目 wenshu",
  );
});

test("目标缺少该特征时报出对应分组", () => {
  const withoutLion = {
    ...wenshu,
    data: { ...wenshu.data, features: { ...wenshu.data.features, mount: [] } },
  };
  expect(() => validateFeatureCrops([lion], [withoutLion])).toThrow(
    "mount:狮子（wenshu） 引用的条目在 features.mount 中缺少「狮子」",
  );
});

test("目标缺少插画时拒绝该小圆图", () => {
  const withoutIllustration = {
    id: wenshu.id,
    data: { features: wenshu.data.features },
  };
  expect(() => validateFeatureCrops([lion], [withoutIllustration])).toThrow(
    "mount:狮子（wenshu） 引用的条目缺少插画",
  );
});

test("同组同词只允许一个小圆图", () => {
  const anotherLion = { data: { ...lion.data, deity_id: "taiyi" } };
  expect(() =>
    validateFeatureCrops(
      [lion, anotherLion],
      [wenshu, { ...wenshu, id: "taiyi" }],
    ),
  ).toThrow("mount:狮子（taiyi） 的分组和词条重复");
});
