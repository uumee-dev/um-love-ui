import { describe, expect, it } from "vitest";
import { barSpan } from "../src/lib/bar";

describe("barSpan", () => {
  it("正の値だけなら、左の端から", () => expect(barSpan(5, [5, 10])).toEqual({ start: 0, width: 50 }));
  it("負の値は、0 から左へ", () => expect(barSpan(-5, [-5, 15])).toEqual({ start: 0, width: 25 }));
  it("負の値があると、正の値は 0 から右へ", () => expect(barSpan(15, [-5, 15])).toEqual({ start: 25, width: 75 }));
  it("すべて 0 なら、長さなし", () => expect(barSpan(0, [0, 0])).toEqual({ start: 0, width: 0 }));
});
