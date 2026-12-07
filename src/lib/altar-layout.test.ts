import { describe, expect, it } from "vitest";
import { layoutAltar } from "./altar-layout";

describe("layoutAltar", () => {
  const center = { name: "中尊" };
  const first = { name: "第一尊", illustration_half: "right" };
  const second = { name: "第二尊", illustration_half: "left" };
  const third = { name: "第三尊" };

  it("优先采用第一种完整排位，保留原成员与插画裁切信息", () => {
    const layout = layoutAltar(
      [center, first, second],
      [
        { center: center.name },
        { order: [second.name, center.name, first.name] },
        { order: [first.name, center.name, second.name] },
      ],
    );
    expect(layout.kind).toBe("order");
    expect(layout.members).toEqual([second, center, first]);
    expect(layout.members[0]).toBe(second);
    expect(layout.members[2]).toBe(first);
  });

  it("侧尊为偶数时，中尊两侧各放一半", () => {
    const members = [center, first, second];
    expect(layoutAltar(members, [{ center: center.name }])).toEqual({
      kind: "center",
      members: [first, center, second],
    });
    expect(members).toEqual([center, first, second]);
  });

  it("侧尊为奇数时，余下的一尊放在右侧并维持侧尊顺序", () => {
    expect(
      layoutAltar([first, second, third, center], [{ center: center.name }]),
    ).toEqual({
      kind: "center",
      members: [first, center, second, third],
    });
  });

  it("没有排法时沿用成员原顺序", () => {
    const members = [center, second, first];
    expect(layoutAltar(members, [])).toEqual({ kind: "none", members });
  });
});
