type Arrangement = { order: readonly string[] } | { center: string };

export type AltarLayoutKind = "order" | "center" | "none";

export function layoutAltar<Member extends { name: string }>(
  members: readonly Member[],
  arrangements: readonly Arrangement[],
): { kind: AltarLayoutKind; members: readonly Member[] } {
  const ordered = arrangements.find((layout) => "order" in layout);
  if (ordered) {
    const byName = new Map(members.map((member) => [member.name, member]));
    return {
      kind: "order",
      // 构建期已校验排位包含所有成员，每位恰好一次。
      members: ordered.order.map((name) => byName.get(name) as Member),
    };
  }

  const centered = arrangements.find((layout) => "center" in layout);
  if (centered) {
    const flankMembers = [...members];
    const centerIndex = flankMembers.findIndex(
      (member) => member.name === centered.center,
    );
    const [center] = flankMembers.splice(centerIndex, 1);
    const middle = Math.floor(flankMembers.length / 2);
    return {
      kind: "center",
      members: [
        ...flankMembers.slice(0, middle),
        center,
        ...flankMembers.slice(middle),
      ],
    };
  }

  return { kind: "none", members };
}
