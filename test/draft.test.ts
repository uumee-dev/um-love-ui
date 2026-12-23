import { describe, expect, it } from "vitest";
import { followValue } from "../src/lib/draft";

describe("下書き", () => {
  it("触っていなければ、届いた文に差し替える", () =>
    expect(followValue({ base: "a", text: "a" }, "b")).toEqual({ base: "b", text: "b" }));

  it("書きかけは消さない（base が古いままなので、食い違いが分かる）", () =>
    expect(followValue({ base: "a", text: "aaa" }, "b")).toEqual({ base: "a", text: "aaa" }));

  it("届いた文と同じなら、食い違いではない", () =>
    expect(followValue({ base: "a", text: "b" }, "b")).toEqual({ base: "b", text: "b" }));
});
