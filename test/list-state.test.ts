import { describe, expect, test } from "vitest";
import { restore } from "../src/lib/stored";
import { readParams, writeParams } from "../src/lib/url-params";

const DEFAULTS = { q: "", tag: "", folder: "all" };

describe("url-params", () => {
  test("無い値は既定にする", () => {
    expect(readParams("?q=%E6%B5%B7&page=sample", DEFAULTS)).toEqual({ q: "海", tag: "", folder: "all" });
  });
  test("既定の値は書かず、知らないキーは残す", () => {
    expect(writeParams("?page=sample&tag=x", DEFAULTS, { q: "a", tag: "", folder: "all" })).toBe("?page=sample&q=a");
    expect(writeParams("?q=a", DEFAULTS, DEFAULTS)).toBe("");
  });
});

describe("stored", () => {
  test("壊れた値と型の違う値は、既定にする", () => {
    expect(restore("{", 1)).toBe(1);
    expect(restore('"10"', 1)).toBe(1);
    expect(restore("{}", ["a"])).toEqual(["a"]);
    expect(restore(null, "card")).toBe("card");
  });
  test("後から足した項目も欠けない", () => {
    expect(restore('{"size":50}', { size: 10, view: "card" })).toEqual({ size: 50, view: "card" });
  });
});
