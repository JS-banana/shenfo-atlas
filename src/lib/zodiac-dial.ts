export const ZODIAC_ORDER = [
  "鼠",
  "牛",
  "虎",
  "兔",
  "龙",
  "蛇",
  "马",
  "羊",
  "猴",
  "鸡",
  "狗",
  "猪",
] as const;

export type ZodiacAnimal = (typeof ZODIAC_ORDER)[number];

/**
 * 计算十二生肖圆盘上第 index 项的圆周坐标（百分比）：
 * index=0（子鼠）位于正上方，顺时针每步 30°。
 */
export function dialPointPercent(
  index: number,
  total = 12,
  radiusPercent = 42.5,
): { left: string; top: string } {
  const angle = (index / total) * Math.PI * 2;
  const left = 50 + radiusPercent * Math.sin(angle);
  const top = 50 - radiusPercent * Math.cos(angle);
  const fmt = (value: number) => `${Number(value.toFixed(2))}%`;
  return { left: fmt(left), top: fmt(top) };
}

/** 圆盘中央空间有限，去掉括号里的别名（如"大日如来（毗卢遮那佛）"只留主名）。 */
export function shortDeityTitle(name: string): string {
  return name.replace(/（[^）]*）/, "").trim();
}

/** 汇总同一尊神像对应的所有生肖，供"同配：牛、虎"展示。 */
export function sharedAnimalsByDeity(
  pairings: readonly { animal: string; deityId: string }[],
): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const { animal, deityId } of pairings) {
    const list = map.get(deityId);
    if (list) list.push(animal);
    else map.set(deityId, [animal]);
  }
  return map;
}
