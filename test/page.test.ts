import { describe, expect, it } from "vitest";
import { needsPager, pageSizes, pageWindow } from "../src/lib/page";

describe("needsPager", () => {
  it("いまの件数で分かれるなら出す（全 8 件・5 件ずつ）", () => expect(needsPager(8, 5, [10, 25])).toBe(true));
  it("いまの件数で収まっても、少ない件数に戻せるなら出す", () => expect(needsPager(30, 50, [10, 50])).toBe(true));
  it("どちらでも収まるなら出さない", () => expect(needsPager(8, 10, [10, 25])).toBe(false));
  it("件数を選べないときは、いまの件数だけで決める", () => {
    expect(needsPager(24, 24, [])).toBe(false);
    expect(needsPager(25, 24, [])).toBe(true);
  });
});

describe("pageSizes", () => {
  it("選択肢にない件数を足して、小さい順に並べる", () => expect(pageSizes(24, [10, 25, 50])).toEqual([10, 24, 25, 50]));
  it("選択肢にあれば、そのまま", () => expect(pageSizes(25, [10, 25])).toEqual([10, 25]));
});

describe("pageWindow", () => {
  it("最初・最後・いまの前後を残す", () => expect(pageWindow(6, 14)).toEqual([0, null, 5, 6, 7, null, 13]));
});
