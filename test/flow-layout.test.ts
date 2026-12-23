import { describe, expect, it } from "vitest";
import { FLOW, layoutFlow, toStages } from "../src/lib/flow-layout";

const inputs = [
  { id: "a", label: "A" },
  { id: "b", label: "B" },
];
const outputs = [{ id: "x", label: "X" }];

describe("layoutFlow", () => {
  it("線は、入力から処理へ、処理から出力へ引く", () => {
    const { edges } = layoutFlow(
      900,
      inputs,
      toStages([{ id: "s", title: "S", inputs: ["a", "b"], outputs: ["x"] }]),
      outputs,
    );
    expect(edges.map((edge) => edge.key)).toEqual(["in:s:a", "in:s:b", "out:s:x"]);
  });
  it("一覧にない id の線は引かない", () => {
    expect(layoutFlow(900, inputs, toStages([{ id: "s", title: "S", inputs: ["ない"] }]), outputs).edges).toEqual([]);
  });
  it("同じ段の処理は、条件があれば分岐、なければ並列", () => {
    const step = (id: string, when?: string) => ({ id, title: id, when });
    const kinds = toStages([step("1"), [step("2"), step("3")], [step("4", "はい"), step("5", "いいえ")]]);
    expect(kinds.map((stage) => stage.kind)).toEqual(["single", "parallel", "branch"]);
  });
  it("どの箱も、重ならずに全体の高さと幅の中に収まる", () => {
    const stages = toStages([{ id: "1", title: "1" }, ["2", "3"].map((id) => ({ id, title: id }))]);
    const at = layoutFlow(800, inputs, stages, outputs);
    const tops = at.boxes.map((box) => box.top);
    tops.slice(1).forEach((top, index) => expect(top).toBeGreaterThanOrEqual(tops[index] + FLOW.step));
    expect(tops[0]).toBeGreaterThanOrEqual(0);
    expect(tops[2] + FLOW.step).toBeLessThanOrEqual(at.height);
    expect(at.inputY(0)).toBeGreaterThanOrEqual(0);
    expect(at.outputX + at.side).toBeLessThanOrEqual(801);
  });
  it("何もないときの高さは 0", () => expect(layoutFlow(800, [], [], []).height).toBe(0));
});
