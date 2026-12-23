import { describe, expect, it } from "vitest";
import { loadPhase } from "../src/lib/load-phase";

const phase = (loading: boolean, failed: boolean, isEmpty: boolean) => loadPhase({ loading, failed, isEmpty });

describe("一覧の状態", () => {
  it("失敗は、ほかより先", () => expect(phase(true, true, false)).toBe("error"));
  it("中身がない読み込みは、最初の読み込み", () => expect(phase(true, false, true)).toBe("loading"));
  it("読み直しの間は、前の中身を残す", () => expect(phase(true, false, false)).toBe("refreshing"));
  it("空は、読み込みが終わってから", () => expect(phase(false, false, true)).toBe("empty"));
  it("中身がある", () => expect(phase(false, false, false)).toBe("ready"));
});
