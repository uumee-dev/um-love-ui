import { describe, expect, it } from "vitest";
import { ratioOf } from "../src/lib/aspect";

describe("画像の枠の形", () => {
  it("名前と数値のどちらでも指定できる", () => {
    expect(ratioOf("square")).toBe(1);
    expect(ratioOf("landscape")).toBeCloseTo(16 / 9);
    expect(ratioOf(3 / 4)).toBe(0.75);
  });

  it("枠にできない値は、横長にする", () => {
    for (const bad of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) expect(ratioOf(bad)).toBeCloseTo(16 / 9);
  });
});
