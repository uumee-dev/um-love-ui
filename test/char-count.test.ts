import { describe, expect, it } from "vitest";
import { countChars } from "../src/components/ui/char-count";

describe("文字数", () => {
  it("絵文字も 1 字として数える", () => expect(countChars("海🌊")).toBe(2));
});
