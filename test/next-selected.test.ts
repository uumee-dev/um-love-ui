import { describe, expect, it } from "vitest";
import { nextSelected } from "../src/lib/next-selected";

describe("閉じた後に選ぶ項目", () => {
  it("残っていれば変えない", () => expect(nextSelected(["a", "b"], "a", ["a"])).toBe("a"));
  it("閉じた所に来たもの", () => expect(nextSelected(["a", "b", "c"], "b", ["a", "c"])).toBe("c"));
  it("末尾を閉じたら 1 つ前", () => expect(nextSelected(["a", "b"], "b", ["a"])).toBe("a"));
  it("すべて閉じた", () => expect(nextSelected(["a"], "a", [])).toBeUndefined());
});
