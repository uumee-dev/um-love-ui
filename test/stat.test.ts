import { describe, expect, it } from "vitest";
import { targetState } from "../src/lib/stat";

describe("targetState", () => {
  it("目標は、届くと達成", () => expect(targetState(12, 10).isReached).toBe(true));
  it("下げる値の目標は、以下で達成", () => {
    expect(targetState(8, 10, undefined, "down")).toMatchObject({ isReached: true, scale: 10 });
    expect(targetState(12, 10, undefined, "down")).toMatchObject({ isReached: false, scale: 12, gap: 2 });
  });
  it("上限を超えると超過", () =>
    expect(targetState(12, undefined, 10)).toMatchObject({ isOver: true, scale: 10, gap: 2 }));
});
