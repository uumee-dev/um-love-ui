import { describe, expect, test } from "vitest";
import { clampColumn, isColumnShown, rowWindow, selectRange, setColumnShown } from "../src/lib/table";

describe("列の表示", () => {
  test("既定と同じ値を選んでも、選んだことを覚える", () => {
    const column = { key: "note", defaultHidden: true };
    const shown = setColumnShown({}, column, true);
    expect(isColumnShown(column, shown)).toBe(true);
    expect(setColumnShown(shown, column, false)).toEqual({ note: false });
    expect(setColumnShown({}, { key: "name" }, true)).toEqual({ name: true });
  });
  test("幅は範囲に収める", () => {
    expect([clampColumn(10), clampColumn(100.4), clampColumn(9999)]).toEqual([72, 100, 960]);
  });
});

describe("範囲の選択", () => {
  const keys = ["a", "b", "c", "d"];
  test("前に選んだ所から、まとめて選ぶ・外す", () => {
    expect(selectRange(keys, ["x", "a"], "a", "c", true)).toEqual(["x", "a", "b", "c"]);
    expect(selectRange(keys, ["a", "b", "c"], "c", "b", false)).toEqual(["a"]);
  });
  test("起点が表示の外なら、1 件だけ", () => {
    expect(selectRange(keys, [], "z", "c", true)).toEqual(["c"]);
  });
});

describe("描く行", () => {
  test("前後に余分を持ち、端をはみ出さない", () => {
    expect(rowWindow(0, 400, 40, 5000, 5)).toEqual({ start: 0, end: 20 });
    expect(rowWindow(4000, 400, 40, 5000, 5)).toEqual({ start: 95, end: 115 });
    expect(rowWindow(999999, 400, 40, 100, 5)).toEqual({ start: 80, end: 100 });
  });
});
