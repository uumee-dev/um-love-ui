import { describe, expect, it } from "vitest";
import { annotate } from "../src/lib/annotate";

const shown = (parts: ReturnType<typeof annotate>) => parts.map((part) => [part.text, ...part.indexes]);

describe("annotate", () => {
  it("quote は、出る所すべてに印を付ける", () => {
    expect(shown(annotate("あいうあい", [{ quote: "あい" }]))).toEqual([["あい", 0], ["う"], ["あい", 0]]);
  });
  it("位置でも指せる。文の外にはみ出した分は切る", () => {
    expect(shown(annotate("abcd", [{ start: 2, end: 99 }]))).toEqual([["ab"], ["cd", 0]]);
  });
  it("重なる所は、両方の印を持つ。文は欠けない", () => {
    expect(shown(annotate("abcdef", [{ quote: "cde" }, { quote: "bcd" }]))).toEqual([
      ["a"],
      ["b", 1],
      ["cd", 1, 0],
      ["e", 0],
      ["f"],
    ]);
  });
  it("空の quote と、見つからない quote は無視する", () => {
    expect(shown(annotate("abc", [{ quote: "" }, { quote: "z" }]))).toEqual([["abc"]]);
  });
});
