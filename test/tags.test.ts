import { describe, expect, it } from "vitest";
import { matchesQuery } from "../src/lib/match";
import { addTags, splitTags } from "../src/lib/tags";

describe("タグ", () => {
  it("読点・カンマ・改行・タブで分ける", () =>
    expect(splitTags(" 海, 山、川，空\n森\t\t,")).toEqual(["海", "山", "川", "空", "森"]));
  it("重なるものは足さない", () => expect(addTags(["海"], ["海", "山", "山"], {}).tags).toEqual(["海", "山"]));
  it("数の上限で止める", () =>
    expect(addTags(["海"], ["山", "川"], { maxTags: 2 })).toEqual({
      tags: ["海", "山"],
      rejected: ["川"],
      over: "count",
    }));
  it("長すぎるものは足さない。絵文字は 1 字", () =>
    expect(addTags([], ["🌊🌊", "あいう"], { maxLength: 2 })).toEqual({
      tags: ["🌊🌊"],
      rejected: ["あいう"],
      over: "length",
    }));
});

describe("検索の一致", () => {
  it("空白で区切った言葉をすべて含む", () => {
    expect(matchesQuery("営業 佐藤", ["佐藤 花", "営業部"])).toBe(true);
    expect(matchesQuery("営業 鈴木", ["佐藤 花", "営業部"])).toBe(false);
  });
  it("全角と半角、大文字と小文字は同じ。数でも探せる", () => {
    expect(matchesQuery("ａｂ-１２", ["AB-12"])).toBe(true);
    expect(matchesQuery("42", [42])).toBe(true);
  });
  it("何も書いていなければ当てはまる", () => expect(matchesQuery("  ", ["a"])).toBe(true));
});
