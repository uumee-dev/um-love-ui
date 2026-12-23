import { describe, expect, it } from "vitest";
import { parseHex } from "../src/lib/color";

describe("色の文字", () => {
  it("# は省けて、3 桁と全角も読む", () => {
    expect(parseHex("7C3AED")).toBe("#7c3aed");
    expect(parseHex(" #abc ")).toBe("#aabbcc");
    expect(parseHex("＃ＦＦ００００")).toBe("#ff0000");
  });
  it("読めないものは null", () => {
    expect(parseHex("#12")).toBeNull();
    expect(parseHex("red")).toBeNull();
  });
});
