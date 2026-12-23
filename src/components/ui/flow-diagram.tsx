import { cn } from "cn";
import { Check, CircleSlash, Clock, X } from "lucide-react";
import { type CSSProperties, useState } from "react";
import {
  FLOW,
  type FlowNode,
  type FlowStage,
  type FlowStages,
  type FlowStep,
  layoutFlow,
  toStages,
} from "../../lib/flow-layout";
import { useElementWidth } from "../../lib/use-element-width";
import { useValue } from "../../lib/use-value";
import type { Messages } from "../../locale/ja";
import { useMessages } from "../../locale/use-messages";
import { Spinner } from "./spinner";

type StepStatus = NonNullable<FlowStep["status"]>;

const ICONS = {
  done: <Check data-tone="success" className="size-3.5 text-tone-ink" />,
  running: <Spinner label="" />,
  waiting: <Clock data-tone="warning" className="size-3.5 text-tone-ink" />,
  failed: <X data-tone="danger" className="size-3.5 text-tone-ink" />,
  skipped: <CircleSlash className="size-3.5" />,
};

interface FlowDiagramProps {
  /** 読むもの（元のデータ・書類など） */
  inputs?: readonly FlowNode[];
  /**
   * 処理や手続き。順番どおりに並べます。同じ段で進むものは、配列にまとめます。
   * まとめた処理に when（条件）を付けると分岐、付けないと並列になります
   */
  steps: FlowStages;
  /** 出すもの（作るデータ・書き込む先など） */
  outputs?: readonly FlowNode[];
  /** 3 つの列の見出しと、並列・分岐の段の見出し（「読む」「書く」など） */
  headings?: Partial<Messages["flowDiagram"]["headings"]>;
  /** 状態の呼び方（承認の経路なら { done: "承認", waiting: "確認中" } など） */
  statusLabels?: Partial<Record<StepStatus, string>>;
  /** 上の処理から下の処理へ線を引きます。順番に意味がないときは false にします */
  linked?: boolean;
  /** 中身がなかった入力と出力に出す文字 */
  emptyText?: string;
  /** 選んでいる処理の id。省くと、部品の中で持ちます。選ぶと、つながる線と入力・出力が明るくなります */
  value?: string | null;
  onValueChange?: (id: string) => void;
}

/**
 * 入力 → 処理 → 出力の流れ図です。処理や入力をクリックすると、つながる線だけが残ります。
 * 入力と出力がないときと、狭い場所では、処理を上から順に並べます
 */
export function FlowDiagram({
  inputs = [],
  steps,
  outputs = [],
  headings,
  statusLabels,
  linked = true,
  emptyText = useMessages().flowDiagram.empty,
  value,
  onValueChange,
}: FlowDiagramProps) {
  const words = useMessages();
  const [selected, setSelected] = useValue<string | null>(
    value,
    null,
    (next) => next !== null && onValueChange?.(next),
  );
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [node, setNode] = useState<string | null>(null);
  const names = { ...words.flowDiagram.headings, ...headings };
  const labels = { ...words.flowDiagram.status, ...statusLabels };
  const chooseStep = (id: string) => {
    setNode(null);
    setSelected(id);
  };
  // つなぐ相手も受け取る側もないときは、選んでも何も起きないのでボタンにしない
  const canSelect = onValueChange !== undefined || inputs.length + outputs.length > 0;
  const stages = toStages(steps);
  // 線で結ぶ相手がないときは、列に分けずに並べる
  const isWide = width >= FLOW.minWidth && inputs.length + outputs.length > 0;
  const stepBox = (step: FlowStep) => (
    <div key={step.id} className="flex min-w-0 flex-col gap-1.5">
      <NodeChips label={names.inputs} ids={step.inputs} list={inputs} />
      <StepBox
        step={step}
        labels={labels}
        selected={selected === step.id}
        dimmed={false}
        onClick={canSelect ? () => chooseStep(step.id) : undefined}
        style={{ height: "auto", minHeight: 44, paddingBlock: 12, flex: 1 }}
      />
      <NodeChips label={names.outputs} ids={step.outputs} list={outputs} />
    </div>
  );
  return (
    <div ref={ref} className="w-full min-w-0">
      {width > 0 && !isWide && (
        <ol aria-label={names.steps} className="flex max-w-2xl flex-col">
          {stages.map((stage, index) => (
            <li key={stage.steps[0]?.id} className="flex flex-col">
              {index > 0 && <span aria-hidden className={cn("ml-6 h-4 w-0.5", linked && "bg-control-line")} />}
              {stage.kind === "single" ? (
                stepBox(stage.steps[0])
              ) : (
                <div role="group" aria-label={names[stage.kind]} className="rounded-lg border p-2">
                  <p className="pb-1.5 text-muted-foreground text-xs">{names[stage.kind]}</p>
                  <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-2">
                    {stage.steps.map(stepBox)}
                  </div>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
      {isWide && (
        <WideFlow
          width={width}
          inputs={inputs}
          stages={stages}
          outputs={outputs}
          names={names}
          labels={labels}
          linked={linked}
          emptyText={emptyText}
          step={node ? null : selected}
          node={node}
          onStep={canSelect ? chooseStep : undefined}
          onNode={(id) => setNode((now) => (now === id ? null : id))}
        />
      )}
    </div>
  );
}

function NodeChips({ label, ids = [], list }: { label: string; ids?: readonly string[]; list: readonly FlowNode[] }) {
  const items = list.filter((item) => ids.includes(item.id));
  if (items.length === 0) return null;
  return (
    <p className="flex flex-wrap items-center gap-1 text-2xs text-muted-foreground">
      {label}
      {items.map((item) => (
        <span key={item.id} data-tone={item.tone ?? "neutral"} className="tone-tile rounded-sm px-1.5 py-0.5">
          {item.label}
        </span>
      ))}
    </p>
  );
}

function StepBox({
  step,
  labels,
  selected,
  dimmed,
  onClick,
  style,
}: {
  step: FlowStep;
  labels: Record<StepStatus, string>;
  selected: boolean;
  dimmed: boolean;
  onClick?: () => void;
  style?: CSSProperties;
}) {
  const { status } = step;
  const Box = onClick ? "button" : "div";
  return (
    <Box
      {...(onClick && { type: "button" as const, onClick, "aria-pressed": selected })}
      data-tone="primary"
      style={{ height: FLOW.step, ...style }}
      className={cn(
        "surface flex w-full flex-col justify-center gap-0.5 rounded-lg! px-3.5 text-left transition-[opacity,background-color,box-shadow] duration-(--duration-fast)",
        onClick && "focus-ring",
        selected ? "tone-picked" : onClick && "hover:bg-field",
        status === "skipped" && "border border-dashed bg-transparent! shadow-none! text-muted-foreground",
        // つながらないものは、薄くせずに塗りを外す（どれも読めるままにする）
        dimmed && "bg-transparent! text-muted-foreground",
      )}
    >
      <span className="flex w-full items-center gap-2 text-sm">
        {status && (
          <span role="img" aria-label={labels[status]} className="flex shrink-0">
            {ICONS[status]}
          </span>
        )}
        <span className="min-w-0 flex-1 truncate font-bold">{step.title}</span>
        <span className="shrink-0 text-muted-foreground text-xs tabular-nums">
          {step.meta}
          {status && status !== "done" && status !== "running" && (
            <span className={cn(step.meta && "pl-1.5")}>{labels[status]}</span>
          )}
        </span>
      </span>
      {step.when && <span className="w-full truncate font-bold text-primary-ink text-xs">{step.when}</span>}
      {step.description && <span className="w-full truncate text-xs">{step.description}</span>}
      {step.note && <span className="w-full truncate text-2xs text-muted-foreground">{step.note}</span>}
    </Box>
  );
}

interface WideFlowProps {
  width: number;
  inputs: readonly FlowNode[];
  stages: readonly FlowStage[];
  outputs: readonly FlowNode[];
  names: Messages["flowDiagram"]["headings"];
  labels: Record<StepStatus, string>;
  linked: boolean;
  emptyText: string;
  step: string | null;
  node: string | null;
  onStep?: (id: string) => void;
  onNode: (id: string) => void;
}

function WideFlow({
  width,
  inputs,
  stages,
  outputs,
  names,
  labels,
  linked,
  emptyText,
  step,
  node,
  onStep,
  onNode,
}: WideFlowProps) {
  const layout = layoutFlow(width, inputs, stages, outputs);
  const hasFocus = step !== null || node !== null;
  const isLit = (edge: { step: string; node: string }) => edge.step === step || edge.node === node;
  const lit = layout.edges.filter(isLit);
  const column = (from: "in" | "out", list: readonly FlowNode[]) =>
    list.map((item, index) => {
      const id = `${from}:${item.id}`;
      const isOn = node === id || lit.some((edge) => edge.node === id);
      return (
        <button
          key={id}
          type="button"
          data-tone={item.tone ?? "neutral"}
          aria-pressed={node === id}
          onClick={() => onNode(id)}
          style={{
            height: FLOW.node,
            width: layout.side,
            left: from === "in" ? 0 : layout.outputX,
            top: from === "in" ? layout.inputY(index) : layout.outputY(index),
          }}
          className={cn(
            "focus-ring tone-tile absolute flex items-center gap-2 rounded-md px-3 text-left text-xs transition-[background-color,color] duration-(--duration-fast)",
            item.empty && "border border-dashed border-current bg-transparent",
            hasFocus && !isOn && "bg-transparent! text-muted-foreground! shadow-[inset_0_0_0_1px_var(--border)]",
          )}
        >
          <span title={item.label} className="min-w-0 flex-1 truncate font-bold">
            {item.label}
          </span>
          <span className="shrink-0 text-2xs tabular-nums">{item.empty ? emptyText : item.meta}</span>
        </button>
      );
    });
  const heads = [
    { label: names.inputs, left: 0, show: inputs.length > 0 },
    { label: names.steps, left: layout.stepX, show: true },
    { label: names.outputs, left: layout.outputX, show: outputs.length > 0 },
  ];
  return (
    <div className="flex flex-col gap-2">
      <div className="relative h-4 text-2xs text-muted-foreground">
        {heads.map(
          (head) =>
            head.show && (
              <span key={head.left} className="absolute" style={{ left: head.left }}>
                {head.label}
              </span>
            ),
        )}
      </div>
      <div className="relative" style={{ height: layout.height }}>
        <svg aria-hidden width={width} height={layout.height} fill="none" className="absolute inset-0">
          {linked &&
            layout.stages
              .slice(1)
              .map((stage) => (
                <path
                  key={stage.steps[0]?.id}
                  d={`M${layout.stepX + 24},${stage.top - FLOW.stepGap} v${FLOW.stepGap}`}
                  strokeWidth="2"
                  className="stroke-control-line"
                />
              ))}
          {/* 明るい線を後に描き、薄い線の上に重ねる */}
          {layout.edges
            .toSorted((a, b) => Number(isLit(a)) - Number(isLit(b)))
            .map((edge) => (
              <path
                key={edge.key}
                d={edge.d}
                data-tone={edge.tone}
                strokeWidth={isLit(edge) ? 2 : 1.25}
                className={cn(
                  "stroke-tone transition-opacity duration-(--duration-fast)",
                  isLit(edge) ? "opacity-100" : hasFocus ? "opacity-25" : "opacity-50",
                )}
              />
            ))}
        </svg>
        {column("in", inputs)}
        {layout.stages.map(
          (stage) =>
            stage.kind !== "single" && (
              <div
                key={stage.steps[0].id}
                className="absolute rounded-lg border"
                style={{ left: layout.stepX, width: layout.middle, top: stage.top, height: stage.height }}
              >
                <p className="px-2 pt-1 text-muted-foreground text-xs">{names[stage.kind]}</p>
              </div>
            ),
        )}
        {layout.boxes.map(({ step: item, top, inset }) => (
          <StepBox
            key={item.id}
            step={item}
            labels={labels}
            selected={step === item.id}
            dimmed={hasFocus && step !== item.id && !lit.some((edge) => edge.step === item.id)}
            onClick={onStep && (() => onStep(item.id))}
            style={{ position: "absolute", left: layout.stepX + inset, width: layout.middle - inset * 2, top }}
          />
        ))}
        {column("out", outputs)}
      </div>
    </div>
  );
}
