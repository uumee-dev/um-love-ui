import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TextDiff } from "../src";
import { countTextDiff, diffText } from "../src/lib/text-diff";

const shape = (before: string, after: string) =>
  diffText(before, after).map((line) => `${line.kind} ${line.line} ${line.pieces.map((piece) => piece.text).join("")}`);
const changed = (before: string, after: string, kind: string) =>
  diffText(before, after)
    .filter((line) => line.kind === kind)
    .flatMap((line) => line.pieces.filter((piece) => piece.changed).map((piece) => piece.text));

describe("diffText", () => {
  it("同じ文には、違いがない", () => expect(shape("a\nb", "a\nb")).toEqual(["same 1 a", "same 2 b"]));
  it("最後に足した行だけを、足したことにする", () =>
    expect(shape("一行目", "一行目\n二行目")).toEqual(["same 1 一行目", "add 2 二行目"]));
  it("最後の改行だけでは、行が変わったことにしない", () =>
    expect(diffText("一行目", "一行目\n").filter((line) => line.pieces[0].text === "一行目")).toMatchObject([
      { kind: "same" },
    ]));
  it("消した行の番号は変更前、残りは変更後で数える", () =>
    expect(shape("a\nb\nc", "a\nc")).toEqual(["same 1 a", "remove 2 b", "same 2 c"]));
  it("変わった行は、消した行・足した行の順に並ぶ", () =>
    expect(shape("a\n猫が好き。", "a\n犬が好き。")).toEqual(["same 1 a", "remove 2 猫が好き。", "add 2 犬が好き。"]));
  it("行の中で変わった語だけに、印を付ける", () => {
    expect(changed("古い猫が好き。", "古い犬が好き。", "add")).toEqual(["犬"]);
    expect(changed("古い猫が好き。", "古い犬が好き。", "remove")).toEqual(["猫"]);
  });
  it("ほとんど違う行には、語の印を付けない", () =>
    expect(changed("あまり話さない。", "静かだが、本の話になると止まらない。", "add")).toEqual([]));
  it("空の文から書いたものは、すべて足した行になる", () =>
    expect(diffText("", "a\nb").filter((line) => line.kind === "add")).toHaveLength(2));
});

describe("diffText の空の文", () => {
  it("新規作成は、足した行だけ", () => expect(diffText("", "a\nb").map((line) => line.kind)).toEqual(["add", "add"]));
  it("全削除は、消した行だけ", () => expect(diffText("a", "").map((line) => line.kind)).toEqual(["remove"]));
  it("両方空なら、0 行", () => expect(diffText("", "")).toEqual([]));
});

describe("diffText の長い文", () => {
  const long = (mark: string) => Array.from({ length: 3000 }, (_, index) => `${mark}${index}`).join("\n");
  it("比べきれないほど違っても、前後の同じ行は残す", () => {
    const lines = diffText(`先頭\n${long("a")}\n末尾`, `先頭\n${long("b")}\n末尾`);
    expect(lines.filter((line) => line.kind === "same").map((line) => line.pieces[0].text)).toEqual(["先頭", "末尾"]);
    expect(lines.filter((line) => line.kind === "add")).toHaveLength(3000);
  });
  it("長い 1 行を丸ごと書き換えても、行の違いだけは出す", () =>
    expect(diffText("あ、".repeat(4000), "い。".repeat(4000)).map((line) => line.kind)).toEqual(["remove", "add"]));
  it("改行の書き方の違いは、変わったことにしない", () =>
    expect(countTextDiff("a\r\nb\r\nc", "a\nb\nd")).toEqual({ added: 1, removed: 1 }));
});

describe("TextDiff の startLine", () => {
  it("前と後の行番号を、渡した行から数える", () => {
    const html = renderToStaticMarkup(
      createElement(TextDiff, { before: "a\nb", after: "a\nc", startLine: { before: 10, after: 20 } }),
    );
    expect([...html.matchAll(/tabular-nums">(\d+)</g)].map((match) => match[1])).toEqual(["20", "11", "21"]);
  });
});
