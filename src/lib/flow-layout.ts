import type { Tone } from "./tone";

/** 入力と出力の 1 件 */
export interface FlowNode {
  /** 見分ける id */
  id: string;
  /** 名前 */
  label: string;
  /** 種類ごとの色 */
  tone?: Tone;
  /** 右に添える量（「1,204 件」など） */
  meta?: string;
  /** 中身がなかったか。点線で出します */
  empty?: boolean;
}

export interface FlowStep {
  /** 処理を見分ける id */
  id: string;
  /** 処理の名前 */
  title: string;
  /** 何をする処理かの 1 行 */
  description?: string;
  /** 3 行目の補足（担当・使った仕組み・条件など） */
  note?: string;
  /** 右に出す量や時刻（「3.2 秒」「12/23 10:00」など） */
  meta?: string;
  /** 完了・処理中・待ち・失敗・実行なしのどれか */
  status?: "done" | "running" | "waiting" | "failed" | "skipped";
  /** この処理に進む条件（「10 万円以上」など）。同じ段の処理に付けると、分岐になります */
  when?: string;
  /** この処理が読む入力（inputs の id） */
  inputs?: readonly string[];
  /** この処理が出す出力（outputs の id） */
  outputs?: readonly string[];
}

/** 段の並び。処理 1 つか、同じ段に置く処理の配列（並列か分岐） */
export type FlowStages = readonly (FlowStep | readonly FlowStep[])[];

/** 流れ図の寸法（px）。箱の高さを決めておくと、線の位置を描く前に計算できる */
export const FLOW = {
  node: 34,
  nodeGap: 8,
  step: 82,
  stepGap: 18,
  column: 64,
  minWidth: 680,
  groupHead: 24,
  groupPad: 8,
};

export interface FlowStage {
  steps: readonly FlowStep[];
  /** 1 つだけの段は single。条件があれば branch、なければ parallel */
  kind: "single" | "parallel" | "branch";
}

export function toStages(steps: FlowStages): FlowStage[] {
  return steps.map((item) => {
    const list: readonly FlowStep[] = Array.isArray(item) ? item : [item as FlowStep];
    const kind = list.length < 2 ? "single" : list.some((step) => step.when) ? "branch" : "parallel";
    return { steps: list, kind };
  });
}

export interface FlowEdge {
  key: string;
  d: string;
  step: string;
  node: string;
  tone: Tone;
}

/** size の高さの箱を count 個並べたときの、全体の高さ */
const stackHeight = (count: number, size: number, gap: number) => Math.max(0, count * size + (count - 1) * gap);

/** 左に入力、中央に処理、右に出力を置く位置と、その間の線。列は上下の中央でそろえる */
export function layoutFlow(
  width: number,
  inputs: readonly FlowNode[],
  stages: readonly FlowStage[],
  outputs: readonly FlowNode[],
) {
  const side = Math.round((width - FLOW.column * 2) * 0.27);
  const middle = width - FLOW.column * 2 - side * 2;
  const stepX = side + FLOW.column;
  const outputX = stepX + middle + FLOW.column;
  const inputsHeight = stackHeight(inputs.length, FLOW.node, FLOW.nodeGap);
  const stageHeight = ({ steps, kind }: FlowStage) =>
    kind === "single" ? FLOW.step : FLOW.groupHead + stackHeight(steps.length, FLOW.step, FLOW.nodeGap) + FLOW.groupPad;
  const stepsHeight =
    stages.reduce((sum, stage) => sum + stageHeight(stage), 0) + Math.max(0, stages.length - 1) * FLOW.stepGap;
  const outputsHeight = stackHeight(outputs.length, FLOW.node, FLOW.nodeGap);
  const height = Math.max(inputsHeight, stepsHeight, outputsHeight);
  const nodeY = (total: number) => (index: number) => (height - total) / 2 + index * (FLOW.node + FLOW.nodeGap);
  const inputY = nodeY(inputsHeight);
  const outputY = nodeY(outputsHeight);
  let top = (height - stepsHeight) / 2;
  const placed = stages.map((stage) => {
    const at = { ...stage, top, height: stageHeight(stage) };
    top += at.height + FLOW.stepGap;
    return at;
  });
  const boxes = placed.flatMap((stage) =>
    stage.steps.map((step, index) => ({
      step,
      // 並びの中の箱は、枠の内側に寄せる
      inset: stage.kind === "single" ? 0 : FLOW.groupPad,
      top: stage.top + (stage.kind === "single" ? 0 : FLOW.groupHead + index * (FLOW.step + FLOW.nodeGap)),
    })),
  );

  const curve = (x1: number, y1: number, x2: number, y2: number) => {
    const bend = (x2 - x1) / 2;
    return `M${x1},${y1} C${x1 + bend},${y1} ${x2 - bend},${y2} ${x2},${y2}`;
  };
  // 1 つの箱に着く線は、箱の高さの中に散らす（1 点に集めると、どの線か追えない）
  const port = (index: number, count: number) => FLOW.step * ((index + 1) / (count + 1));

  const edges = boxes.flatMap(({ step, top, inset }): FlowEdge[] => {
    const link = (ids: readonly string[], list: readonly FlowNode[], from: "in" | "out") => {
      const known = ids.filter((id) => list.some((item) => item.id === id));
      return known.map((id, index) => {
        const at = list.findIndex((item) => item.id === id);
        const inner = top + port(index, known.length);
        const outer = (from === "in" ? inputY(at) : outputY(at)) + FLOW.node / 2;
        return {
          key: `${from}:${step.id}:${id}`,
          d:
            from === "in"
              ? curve(side, outer, stepX + inset, inner)
              : curve(stepX + middle - inset, inner, outputX, outer),
          step: step.id,
          node: `${from}:${id}`,
          tone: list[at].tone ?? "neutral",
        };
      });
    };
    return [...link(step.inputs ?? [], inputs, "in"), ...link(step.outputs ?? [], outputs, "out")];
  });
  return { height, side, middle, stepX, outputX, inputY, outputY, stages: placed, boxes, edges };
}
