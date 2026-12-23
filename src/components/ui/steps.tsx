import { cn } from "cn";
import { Check, X } from "lucide-react";
import { useState } from "react";
import { useElementWidth } from "../../lib/use-element-width";
import { useMessages } from "../../locale/use-messages";

export interface Step {
  /** 手順を見分ける id */
  id: string;
  /** 手順の名前 */
  label: string;
  /** 名前の下の補足（日時・担当など） */
  description?: string;
}

interface StepsProps {
  /** 何の手順か（読み上げ用） */
  label: string;
  /** 手順の一覧（順番どおり） */
  steps: readonly Step[];
  /** いまの手順の番号（0 から）。steps の数を渡すと、すべて終わりになります */
  current: number;
  /** 終わった手順の数（先頭から）。戻って直すときに、先の済んだ手順を残します。省くと current と同じ */
  completed?: number;
  /** いまの手順が失敗したか */
  failed?: boolean;
  /** 状態の呼び方（{ failed: "差し戻し", done: "承認" } など） */
  statusLabels?: Partial<Record<keyof typeof STATES, string>>;
  /** 渡すと、終わった手順をクリックして移れます */
  onSelect?: (index: number) => void;
}

const STATES = {
  done: "primary",
  current: "primary",
  upcoming: "neutral",
  failed: "danger",
};
/** 横に並べるときの、1 つの最小の幅（px） */
const STEP_WIDTH = 112;

/** 手順と、いまいる所です。進むと、線を光が走って次の手順に灯りがともります。置いた場所が狭いと、縦に並びます */
export function Steps({
  label,
  steps,
  current,
  completed = current,
  failed = false,
  statusLabels,
  onSelect,
}: StepsProps) {
  const words = useMessages();
  const [ref, width] = useElementWidth<HTMLOListElement>();
  const isRow = width >= steps.length * STEP_WIDTH;
  const lit = Math.max(current, completed - 1);
  // いくつも進んだときに、線を順にともすため、動く前の位置を覚える
  const [move, setMove] = useState({ from: lit, to: lit, current, count: 0 });
  if (move.to !== lit || move.current !== current) setMove({ from: move.to, to: lit, current, count: move.count + 1 });
  /** この線が、動き始めるまでに待つ数 */
  const waitOf = (index: number) =>
    index < move.to ? Math.max(0, index - move.from) : Math.max(0, move.from - 1 - index);
  const nodeWait = Math.max(0, move.to - move.from);
  return (
    <ol ref={ref} aria-label={label} className={cn("flex w-full min-w-0", isRow ? "items-start" : "flex-col")}>
      {steps.map((step, index) => {
        const state = index === current ? (failed ? "failed" : "current") : index < completed ? "done" : "upcoming";
        const text = statusLabels?.[state] ?? words.steps[state];
        const canSelect = state === "done" && onSelect !== undefined;
        const Body = canSelect ? "button" : "div";
        const isLast = index === steps.length - 1;
        const isLit = index < lit;
        const isNow = index === current;
        return (
          <li
            key={step.id}
            data-tone={STATES[state]}
            aria-current={isNow ? "step" : undefined}
            className={cn("relative min-w-0", isRow ? "flex-1" : "pb-5 last:pb-0")}
          >
            {!isLast && (
              // 次の手順までの線。終わった区間は、光が端まで走ってともる
              <span
                aria-hidden
                data-tone="primary"
                className={cn(
                  "absolute rounded-full bg-[color-mix(in_oklab,var(--foreground)_18%,transparent)]",
                  isRow
                    ? "top-[1.0625rem] right-[calc(-50%+1.375rem)] left-[calc(50%+1.375rem)] h-0.75"
                    : "top-10 bottom-1 left-[1.0625rem] w-0.75",
                )}
              >
                <span
                  style={{ transitionDelay: `calc(var(--duration-slow) * ${waitOf(index)})` }}
                  className={cn(
                    "absolute inset-0 rounded-full bg-tone shadow-[0_0_8px_-2px_var(--tone)] transition-[scale] duration-(--duration-slow) ease-standard",
                    isRow ? "origin-left" : "origin-top",
                    !isLit && (isRow ? "scale-x-0" : "scale-y-0"),
                  )}
                />
              </span>
            )}
            <Body
              {...(canSelect && { type: "button" as const, onClick: () => onSelect(index) })}
              className={cn(
                "flex w-full min-w-0 gap-2.5",
                isRow ? "flex-col items-center px-1 text-center" : "items-start text-left",
                canSelect && "focus-ring group/step cursor-pointer rounded-md",
              )}
            >
              <span
                aria-hidden
                // 線の光が着いてから、いまの手順がともる
                style={isNow ? { transitionDelay: `calc(var(--duration-slow) * ${nodeWait})` } : undefined}
                className={cn(
                  "relative flex size-9 shrink-0 items-center justify-center rounded-full font-bold text-sm tabular-nums transition-[background-color,box-shadow,color] duration-(--duration-base) [&_svg]:size-4.5",
                  state === "upcoming" && "bg-hover text-muted-foreground shadow-[inset_0_0_0_1px_var(--control-line)]",
                  state === "done" && "tone-tile group-hover/step:shadow-[inset_0_0_0_1.5px_var(--tone)]",
                  (state === "current" || state === "failed") && "tone-lit [--glow:35%]",
                )}
              >
                {isNow && move.count > 0 && (
                  // 着いた瞬間に、輪が 1 度だけ広がる
                  <span
                    key={move.count}
                    style={{ animationDelay: `calc(var(--duration-slow) * ${nodeWait})` }}
                    className="absolute inset-0 animate-[light-ring_calc(var(--duration-slow)*2)_var(--ease-out-strong)_forwards] rounded-full"
                  />
                )}
                <span
                  className={cn(
                    "absolute transition-[scale,opacity] duration-(--duration-base) ease-standard",
                    state !== "done" && "scale-0 opacity-0",
                  )}
                >
                  <Check strokeWidth={3} />
                </span>
                <span
                  className={cn(
                    "transition-[scale,opacity] duration-(--duration-base) ease-standard",
                    state === "done" && "scale-0 opacity-0",
                  )}
                >
                  {state === "failed" ? <X strokeWidth={3} /> : index + 1}
                </span>
              </span>
              <span className={cn("min-w-0 max-w-full wrap-anywhere", !isRow && "pt-2")}>
                <span
                  className={cn(
                    "block text-sm leading-5 transition-[color] duration-(--duration-base)",
                    isNow && "font-bold",
                    state === "upcoming" && "text-muted-foreground",
                  )}
                >
                  {step.label}
                </span>
                {state === "failed" && <span className="block font-bold text-tone-ink text-xs">{text}</span>}
                <span className="sr-only">{state === "failed" ? "" : text}</span>
                {step.description && <span className="block text-muted-foreground text-xs">{step.description}</span>}
              </span>
            </Body>
          </li>
        );
      })}
    </ol>
  );
}
