import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fontFilesFor, homeSource, homeTitle } from "../tools/preload-title-font";

const css = readFileSync("node_modules/@fontsource/line-seed-jp/800.css", "utf8");

describe("見出しの書体の先読み", () => {
  it("字を含むファイルだけを選ぶ", () => {
    const sample = `
      @font-face { src: url(./files/a.woff2) format('woff2'); unicode-range: U+3042,U+3044-3046; }
      @font-face { src: url(./files/b.woff2) format('woff2'); unicode-range: U+41-5a; }`;
    expect(fontFilesFor("い", sample)).toEqual(["a.woff2"]);
    expect(fontFilesFor("A", sample)).toEqual(["b.woff2"]);
    expect(fontFilesFor("漢", sample)).toEqual([]);
  });

  it("範囲が重なる字は、後に書かれたファイルだけを選ぶ", () => {
    const sample = `
      @font-face { src: url(./files/a.woff2) format('woff2'); unicode-range: U+41-5a; }
      @font-face { src: url(./files/b.woff2) format('woff2'); unicode-range: U+41; }`;
    expect(fontFilesFor("AB", sample)).toEqual(["b.woff2", "a.woff2"]);
  });

  it("見出しから、タグの外の字だけを取り出す", () => {
    expect(homeTitle('<h1>\n  <span className="a">夜の</span>\n  街の UI\n</h1>')).toBe("夜の街のUI");
  });

  it.each([false, true])("トップページの見出しの字が、どれも含まれ、数が増えすぎない（英語版: %s）", (isEnglish) => {
    const title = homeTitle(homeSource(isEnglish));
    for (const char of title) expect(fontFilesFor(char, css), char).not.toEqual([]);
    // 見出しを変えて、読むファイルが大きく増えたら気づけるように
    expect(fontFilesFor(title, css).length).toBeLessThanOrEqual(8);
  });
});
