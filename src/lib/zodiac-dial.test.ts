import { describe, expect, it } from "vitest";
import {
  dialPointPercent,
  sharedAnimalsByDeity,
  shortDeityTitle,
  ZODIAC_ORDER,
} from "./zodiac-dial";

describe("zodiac-dial", () => {
  it("places 子(0) at top and advances clockwise", () => {
    expect(ZODIAC_ORDER).toHaveLength(12);
    expect(dialPointPercent(0)).toEqual({ left: "50%", top: "7.5%" });
    expect(dialPointPercent(3)).toEqual({ left: "92.5%", top: "50%" });
    expect(dialPointPercent(6)).toEqual({ left: "50%", top: "92.5%" });
    expect(dialPointPercent(9)).toEqual({ left: "7.5%", top: "50%" });
  });

  it("shortens parenthetical names for dial center", () => {
    expect(shortDeityTitle("大日如来（毗卢遮那佛）")).toBe("大日如来");
    expect(shortDeityTitle("虚空藏菩萨")).toBe("虚空藏菩萨");
  });

  it("groups animals sharing the same deity", () => {
    const grouped = sharedAnimalsByDeity([
      { animal: "鼠", deityId: "guanyin" },
      { animal: "牛", deityId: "xukongzang" },
      { animal: "虎", deityId: "xukongzang" },
    ]);
    expect(grouped.get("guanyin")).toEqual(["鼠"]);
    expect(grouped.get("xukongzang")).toEqual(["牛", "虎"]);
  });
});
