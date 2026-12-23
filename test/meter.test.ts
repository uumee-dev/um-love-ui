import { describe, expect, it } from "vitest";
import { meterState } from "../src/lib/meter";

describe("量の状態", () => {
  it("使う量は、上限に達したら full、超えたら over", () => {
    const rule = { max: 50, good: "low" as const, warnAt: 40 };
    expect([31, 40, 50, 51].map((n) => meterState(n, rule))).toEqual(["normal", "warn", "full", "over"]);
  });

  it("残る量は、少ない側で注意し、なくなったら empty", () => {
    const rule = { max: 50, good: "high" as const, warnBelow: 10 };
    expect([50, 11, 10, 0].map((n) => meterState(n, rule))).toEqual(["full", "normal", "warn", "empty"]);
  });

  it("集める量は、超えても over にしない", () => {
    expect(meterState(13, { max: 12, good: "high" })).toBe("full");
    expect(meterState(0, { max: 12, good: "high" })).toBe("normal");
  });
});
