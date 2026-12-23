import { describe, expect, test } from "vitest";
import { edgeSpeed } from "../src/lib/edge-scroll";

describe("edgeSpeed", () => {
  test("中ほどでは送らない", () => {
    expect(edgeSpeed(200, 0, 400)).toBe(0);
  });
  test("端に近いほど速く、外でも同じ上限", () => {
    expect(edgeSpeed(376, 0, 400)).toBe(8);
    expect(edgeSpeed(500, 0, 400)).toBe(16);
    expect(edgeSpeed(-10, 0, 400)).toBe(-16);
  });
  test("低い範囲では、端の幅を狭める", () => {
    expect(edgeSpeed(40, 0, 80)).toBe(0);
  });
});
