import { expect, test } from "vitest";
import { parseChoices, serializeChoices } from "./finder-url";

const diting = { group: "mount", value: "座旁瑞兽（谛听）" } as const;
const lion = { group: "mount", value: "狮子" } as const;
const sword = { group: "attributes", value: "剑" } as const;
const lotus = { group: "attributes", value: "莲花" } as const;

test("URL 状态往返时还原中文选择", () => {
  const choices = [lion, diting, lotus, sword];
  const value = serializeChoices(choices);
  expect(parseChoices(`?f=${value}&other=1`)).toEqual(choices);
  expect(parseChoices("?f=mount:狮子,attributes:剑")).toEqual([lion, sword]);
});

test("编码按特征表的分组、词条顺序去重排列", () => {
  expect(serializeChoices([sword, lotus, lion, lotus])).toBe(
    serializeChoices([lion, lotus, sword]),
  );
  expect(serializeChoices([sword, lion])).toBe(
    "mount:%E7%8B%AE%E5%AD%90,attributes:%E5%89%91",
  );
});

test("允许查询参数外层转义，并保留词内转义的逗号", () => {
  const params = new URLSearchParams({ f: serializeChoices([lion, sword]) });
  expect(params.toString()).toContain("%2C");
  expect(parseChoices(`?${params}`)).toEqual([lion, sword]);
  expect(parseChoices("?f=mount:狮子%2Cattributes:剑,attributes:莲花")).toEqual(
    [lotus],
  );
});

test("忽略未知分组、错组词条、重复项和损坏的转义", () => {
  expect(
    parseChoices(
      "?f=attributes:剑,unknown:剑,mount:剑,mount:狮子,mount:%ZZ,attributes:剑,constructor:狮子",
    ),
  ).toEqual([lion, sword]);
});

test("没有选择时往返为空", () => {
  expect(serializeChoices([])).toBe("");
  for (const search of ["", "?", "?f", "?f=", "?other=1", "?f=,,,"]) {
    expect(parseChoices(search)).toEqual([]);
  }
});
