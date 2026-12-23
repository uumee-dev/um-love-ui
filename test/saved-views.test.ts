import { describe, expect, test } from "vitest";
import { openingView, sameState } from "../src/lib/saved-views";

const VIEWS = [{ id: "a", name: "a", state: { q: "" } }];

describe("保存した見え方", () => {
  test("キーの順が違っても同じ", () => {
    expect(sameState({ a: 1, b: ["x"] }, { b: ["x"], a: 1 })).toBe(true);
    expect(sameState({ a: 1 }, { a: 2 })).toBe(false);
    expect(sameState([1], { 0: 1 })).toBe(false);
  });
  test("URL に条件があるときは、開いたときの表示を当てない", () => {
    expect(openingView(VIEWS, "a", false)?.id).toBe("a");
    expect(openingView(VIEWS, "a", true)).toBeUndefined();
    expect(openingView(VIEWS, null, false)).toBeUndefined();
  });
});
