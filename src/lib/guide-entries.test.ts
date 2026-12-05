import { describe, expect, it } from "vitest";
import { groupsForDeity, requireDeity } from "./guide-entries";

describe("组合与殿堂的条目引用", () => {
  it("按实际成员反查，合册中的两位成员只产生一个组合链接", () => {
    const groups = [
      {
        id: "a",
        data: {
          name: "甲",
          members: [{ deity_id: "shared" }, { deity_id: "shared" }],
        },
      },
      { id: "b", data: { name: "乙", members: [{}, { deity_id: "shared" }] } },
      { id: "c", data: { name: "丙", members: [{ deity_id: "other" }] } },
    ];
    expect(groupsForDeity(groups, "shared", [])).toEqual([
      { id: "a", name: "甲" },
      { id: "b", name: "乙" },
    ]);
    expect(groupsForDeity(groups, "absent", [])).toEqual([]);
    expect(groupsForDeity(groups, "shared", ["乙（个别寺院）", "丙"])).toEqual([
      { id: "b", name: "乙（个别寺院）" },
      { id: undefined, name: "丙" },
      { id: "a", name: "甲" },
    ]);
  });

  it("解析有效条目，悬空引用报告来源位置和错误 id", () => {
    const entries = new Map([["yaoshi", { name: "药师佛" }]]);
    expect(requireDeity(entries, "yaoshi", "药师殿")).toBe(
      entries.get("yaoshi"),
    );
    expect(() => requireDeity(entries, "missing", "东方三圣 · 药师佛")).toThrow(
      "东方三圣 · 药师佛 的 deity_id 指向不存在的条目 missing",
    );
  });
});
