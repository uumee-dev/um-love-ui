import { describe, expect, it } from "vitest";
import { highlightParts } from "../src/lib/highlight";
import { groupOptions } from "../src/lib/option";
import { clampPage, pageOf, pageWindow } from "../src/lib/page";

const hits = (text: string, words: string[]) =>
  highlightParts(text, words)
    .filter((part) => part.isHit)
    .map((part) => part.text);

describe("highlightParts", () => {
  it("分けた文をつなぐと、元の文に戻る", () => {
    const text = "結末が二つある。結末は選べない";
    expect(
      highlightParts(text, ["結末"])
        .map((part) => part.text)
        .join(""),
    ).toBe(text);
    expect(hits(text, ["結末"])).toEqual(["結末", "結末"]);
  });
  it("長い語を先に当てる", () => expect(hits("喫茶店", ["喫茶", "喫茶店"])).toEqual(["喫茶店"]));
  it("大文字と小文字を区別しない", () => expect(hits("Alice", ["alice"])).toEqual(["Alice"]));
  it("全角と半角を区別しない", () => expect(hits("ＡＢＣ商事のﾊﾞｯｸ", ["abc", "バック"])).toEqual(["ＡＢＣ", "ﾊﾞｯｸ"]));
  it("記号も、文字として探す", () => expect(hits("a.b axb (", ["a.b", "("])).toEqual(["a.b", "("]));
  it("語がないときは、強調しない", () => expect(hits("結末", ["", " "])).toEqual([]));
});

describe("ページ", () => {
  it("件数が減ったら、最後のページにする", () => expect(clampPage(5, 12, 10)).toBe(1));
  it("0 件でも、最初のページになる", () => expect(clampPage(3, 0, 10)).toBe(0));
  it("そのページの分だけを取り出す", () => expect(pageOf([1, 2, 3, 4, 5], 1, 2)).toEqual([3, 4]));
});

describe("groupOptions", () => {
  it("離れた所にある同じ group を、最初の位置にまとめる", () =>
    expect(
      groupOptions([{ group: "a" }, { group: "b" }, { group: "a" }, {}]).map((group) => [
        group.value,
        group.items.length,
      ]),
    ).toEqual([
      ["a", 2],
      ["b", 1],
      ["", 1],
    ]));
});

describe("pageWindow", () => {
  it("7 ページまでは、すべて出す", () => expect(pageWindow(0, 3)).toEqual([0, 1, 2]));
  it("どのページでも 7 個で、最初・最後・いまを含む", () => {
    for (let page = 0; page < 20; page++) {
      const shown = pageWindow(page, 20);
      expect(shown).toHaveLength(7);
      expect(shown).toEqual(expect.arrayContaining([0, 19, page]));
    }
  });
});
