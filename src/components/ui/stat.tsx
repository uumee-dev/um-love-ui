import { cn } from "cn";
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { Children, type CSSProperties, type ReactNode } from "react";
import { targetState } from "../../lib/stat";
import type { Tone } from "../../lib/tone";
import { useColumns } from "../../lib/use-columns";
import { useMessages, useNumberFormat } from "../../locale/use-messages";

interface StatProps {
  /** 何の値か */
  label: string;
  /** 値。まだないときは null（「—」になります） */
  value: number | null;
  /** 値の後ろの単位（「枚」「GB」など） */
  unit?: string;
  /** 数の書き方。省くと、桁区切りで出します */
  format?: (value: number) => string;
  /** 比べる相手の値（前回など）。渡すと、差を出します */
  previous?: number;
  /** 比べる相手の名前 */
  previousLabel?: string;
  /** どちらに動くと良いか。渡すと、差を良し悪しの色にします。渡さないと、色を付けません */
  better?: "up" | "down";
  /** 目標。届くと達成になります（better が "down" のときは、以下で達成）。ゲージに印を出します */
  goal?: number;
  /** 目標の呼び方 */
  goalLabel?: string;
  /** 上限の呼び方 */
  limitLabel?: string;
  /** 上限。超えると注意の表示になります。ゲージの端が上限です */
  limit?: number;
  /** 最近の推移（古い順）。小さな線で出します。goal や limit を渡したときは出しません */
  trend?: readonly number[];
  /** 値の下の補足 */
  note?: ReactNode;
  tone?: Tone;
}

/** 推移の小さな線。最後の点（いま）にだけ灯りがともります */
function Spark({ values }: { values: readonly number[] }) {
  const low = Math.min(...values);
  const span = Math.max(...values) - low || 1;
  const x = (index: number) => (index / (values.length - 1)) * 100;
  const y = (value: number) => 22 - ((value - low) / span) * 20;
  return (
    <span aria-hidden className="relative mt-1 block h-6">
      <svg viewBox="0 0 100 24" preserveAspectRatio="none" fill="none" className="size-full overflow-visible">
        <polyline
          points={values.map((value, index) => `${x(index)},${y(value)}`).join(" ")}
          stroke="color-mix(in oklab, var(--tone) 75%, transparent)"
          strokeWidth="2"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {/* 線は横に引き伸ばすので、点は別に置いて丸を保つ */}
      <span
        className="lamp lamp-on absolute right-0 translate-x-1/2 -translate-y-1/2"
        style={{ top: `${(y(values[values.length - 1]) / 24) * 100}%` }}
      />
    </span>
  );
}

/** 数値 1 つを、比べる相手と一緒に見せます */
export function Stat({
  label,
  value,
  unit,
  format = useNumberFormat(),
  previous,
  previousLabel = useMessages().stat.previous,
  better,
  goal,
  goalLabel = useMessages().stat.goal,
  limit,
  limitLabel = useMessages().stat.limit,
  trend,
  note,
  tone = "primary",
}: StatProps) {
  const words = useMessages();
  const withUnit = (amount: number) => `${format(amount)}${unit ? ` ${unit}` : ""}`;
  const change = value !== null && previous !== undefined ? value - previous : undefined;
  const direction = change === undefined || change === 0 ? "flat" : change > 0 ? "up" : "down";
  const Arrow = direction === "up" ? ArrowUpRight : direction === "down" ? ArrowDownRight : ArrowRight;
  const isGood = better === undefined || direction === "flat" ? undefined : direction === better;
  const target = limit ?? goal;
  const state = value === null || target === undefined ? undefined : targetState(value, goal, limit, better);
  const isOver = state?.isOver ?? false;
  const scale = state?.scale ?? 0;
  const ratio = (amount: number) => `${scale > 0 ? Math.min(1, Math.max(0, amount / scale)) * 100 : 0}%`;
  return (
    <div data-tone={isOver ? "danger" : tone} className="flex min-w-0 flex-col gap-1">
      <span className="text-muted-foreground text-xs wrap-anywhere">{label}</span>
      <span className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
        <b className="text-2xl leading-8 tabular-nums wrap-anywhere">{value === null ? "—" : format(value)}</b>
        {unit && value !== null && <span className="text-muted-foreground text-xs">{unit}</span>}
      </span>
      {change !== undefined && previous !== undefined && (
        <span className="flex flex-wrap items-center gap-x-1.5 text-xs tabular-nums">
          <span
            data-tone={isGood === undefined ? "neutral" : isGood ? "success" : "danger"}
            className={cn("inline-flex items-center gap-0.5 font-bold", isGood !== undefined && "text-tone-ink")}
          >
            <Arrow aria-hidden className="size-3.5" />
            {change === 0 ? words.stat.same : `${change > 0 ? "+" : "−"}${withUnit(Math.abs(change))}`}
            {isGood !== undefined && <span className="sr-only">{isGood ? words.stat.better : words.stat.worse}</span>}
          </span>
          <span className="text-muted-foreground">
            {previousLabel} {withUnit(previous)}
          </span>
        </span>
      )}
      {state && target !== undefined && value !== null ? (
        <>
          <span aria-hidden className="gauge mt-1.5 block">
            <span className="gauge-fill" style={{ width: ratio(value) }} />
            {goal !== undefined && goal < scale && (
              <span className="absolute -inset-y-0.5 w-0.5 bg-foreground" style={{ left: ratio(goal) }} />
            )}
          </span>
          <span className="flex flex-wrap justify-between gap-x-2 text-muted-foreground text-xs tabular-nums">
            <span>
              {limit === undefined && better === "down"
                ? words.stat.targetAtMost(goalLabel, withUnit(target))
                : words.stat.target(limit === undefined ? goalLabel : limitLabel, withUnit(target))}
            </span>
            <span className={cn("font-bold", (isOver || state.isReached) && "text-tone-ink")}>
              {state.isReached
                ? words.stat.reached
                : value > target
                  ? words.stat.over(withUnit(state.gap))
                  : words.stat.left(withUnit(state.gap))}
            </span>
          </span>
        </>
      ) : (
        trend && trend.length > 1 && <Spark values={trend} />
      )}
      {note && <span className="text-muted-foreground text-xs wrap-anywhere">{note}</span>}
    </div>
  );
}

interface StatGroupProps {
  /** 並べる Stat */
  children: ReactNode;
  /** 1 つの最小の幅（rem）。入る数だけ横に並びます */
  min?: number;
}

/** いくつかの数値を、1 つの面にまとめて並べます */
export function StatGroup({ children, min = 11 }: StatGroupProps) {
  const count = Children.toArray(children).length;
  const [ref, fit] = useColumns<HTMLDivElement>(count, min);
  // 余った幅を伸びて埋める並びのまま、1 段の数だけを決める。-1px は区切りの線の分
  const basis = fit ? `calc(100% / ${Math.min(fit, count)} - 1px)` : `${min}rem`;
  return (
    <div ref={ref} className="surface w-full overflow-hidden p-px">
      {/* 区切りの線は、すき間から見える下の色。余った幅は、最後の段の項目が受け取る */}
      <div
        className="flex flex-wrap gap-px overflow-hidden rounded-[calc(var(--radius-xl)-1px)] bg-border *:flex-[1_1_var(--min)] *:bg-card *:px-4 *:py-3.5"
        style={{ "--min": basis } as CSSProperties}
      >
        {children}
      </div>
    </div>
  );
}
