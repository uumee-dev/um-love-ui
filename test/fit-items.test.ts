import { describe, expect, it } from "vitest";
import { fitItems } from "../src/lib/fit-items";

describe("fitItems", () => {
  const widths = [100, 100, 100, 100];
  it("すべて入るときは、残りを開くボタンの場所を空けない", () =>
    expect(fitItems(widths, 430, 10, 80, 0)).toEqual([0, 1, 2, 3]));
  it("入る分だけを、前から選ぶ", () => expect(fitItems(widths, 320, 10, 80, 0)).toEqual([0, 1]));
  it("いまの 1 つが後ろにあっても、必ず出す", () => expect(fitItems(widths, 320, 10, 80, 3)).toEqual([0, 3]));
  it("1 つも入らない幅でも、いまの 1 つは出す", () => expect(fitItems(widths, 50, 10, 80, 2)).toEqual([2]));
  it("選んでいるものがないとき", () => expect(fitItems(widths, 320, 10, 80, -1)).toEqual([0, 1]));
  it("1 つもないとき", () => expect(fitItems([], 320, 10, 80, -1)).toEqual([]));
});
