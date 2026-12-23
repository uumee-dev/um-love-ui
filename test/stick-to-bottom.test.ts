import { describe, expect, it } from "vitest";
import { keepsStuck } from "../src/lib/use-stick-to-bottom";

describe("下端への追従", () => {
  it("下の端の近くなら付いていく", () => expect(keepsStuck(false, 20, true)).toBe(true));
  it("中身が伸びて離れて見えても、やめない", () => expect(keepsStuck(true, 200, false)).toBe(true));
  it("上へ動いたらやめる", () => expect(keepsStuck(true, 200, true)).toBe(false));
  it("やめた後は、下の端に着くまで戻らない", () => expect(keepsStuck(false, 200, false)).toBe(false));
});
