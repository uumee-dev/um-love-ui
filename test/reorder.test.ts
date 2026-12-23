import { describe, expect, test } from "vitest";
import { moveItem } from "../src/lib/reorder";

describe("moveItem", () => {
  test("前後に動かし、範囲の外は変えない", () => {
    expect(moveItem([1, 2, 3], 2, 0)).toEqual([3, 1, 2]);
    expect(moveItem([1, 2, 3], 0, 1)).toEqual([2, 1, 3]);
    expect(moveItem([1, 2, 3], 0, -1)).toEqual([1, 2, 3]);
  });
});
