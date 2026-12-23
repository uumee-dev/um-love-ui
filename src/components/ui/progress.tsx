import { Meter as BaseMeter } from "@base-ui/react/meter";
import { Progress as Base } from "@base-ui/react/progress";
import type { ReactNode } from "react";
import { type MeterGood, meterState } from "../../lib/meter";
import type { StatusTone, Tone } from "../../lib/tone";
import { useMessages } from "../../locale/use-messages";

// 値が長いときは、名前を省かずに値を次の行へ送る
const HEAD = "flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 pb-1.5 text-sm";
const NOTE = "ml-auto text-muted-foreground text-xs tabular-nums";

interface ProgressProps {
  /** 何をしているか */
  label: string;
  /** 進んだ量。分からないときは null を渡すと、光が流れます */
  value: number | null;
  /** 処理がすべて終わったときの値 */
  max?: number;
  /** 棒の色。機能の色にそろえるときに渡します */
  tone?: Tone;
  /** 棒だけを出します。名前と量は、読み上げと、ポインターを乗せたときの補足に使います */
  barOnly?: boolean;
  /** 右に出す補足（「4 / 6 枚」「あと 40 秒」など）。省くと、割合を出します */
  note?: ReactNode;
}

/** 終わりのある処理の進み具合です */
export function Progress({ label, value, max = 100, tone = "primary", barOnly = false, note }: ProgressProps) {
  return (
    // 0 件中 0 件のように max が 0 のときは、割り算が壊れるので、空の棒にする
    <Base.Root
      value={max > 0 ? value : value === null ? null : 0}
      max={max > 0 ? max : 100}
      data-tone={tone}
      aria-label={barOnly ? label : undefined}
      title={barOnly ? (typeof note === "string" ? note : label) : undefined}
      className="w-full"
    >
      {!barOnly && (
        <span className={HEAD}>
          <Base.Label className="min-w-0 max-w-full truncate">{label}</Base.Label>
          {note ? <span className={NOTE}>{note}</span> : <Base.Value className={NOTE} />}
        </span>
      )}
      <Base.Track className="gauge block overflow-hidden">
        {value === null ? (
          <span className="gauge-fill w-2/5! animate-[gauge-run_var(--duration-loop)_var(--ease-loop)_infinite]" />
        ) : (
          <Base.Indicator className="gauge-fill" />
        )}
      </Base.Track>
    </Base.Root>
  );
}

interface MeterProps {
  /** 何の量か */
  label: string;
  value: number;
  /** 量の上限 */
  max: number;
  /** 操作を決めた後の量。渡すと、いまとの差を薄く重ねます */
  next?: number;
  /** 少ないほど良い量（使った容量・回数）は low、多いほど良い量（電池・在庫・提出の数）は high */
  good?: MeterGood;
  /** この量以上になったら、注意の色にします */
  warnAt?: number;
  /** この量以下になったら、注意の色にします。0 は赤にします */
  warnBelow?: number;
  /** 注意の色のときに添える語 */
  warnLabel?: string;
  /** 量の書き方。「31 / 50 枚」のように、上限と単位を付けて返します */
  format?: (value: number, max: number) => string;
  /** 注意や上限でないときの色。状態の色（success など）も渡せます */
  tone?: Tone | StatusTone;
  /** 量 1 つの書き方。上限を超えるときの「超過」の前に使います */
  formatAmount?: (amount: number) => string;
  /** warnBelow を渡した量が 0 のときに添える語 */
  emptyLabel?: string;
  /** 上限を超えた量の後ろに付ける語（「超過」） */
  overLabel?: string;
  /** 上限ちょうどのときに出す文（「満席です」など）。good が high のときは、渡したときだけ出します */
  fullLabel?: string;
}

/** 上限のある量です（保存の容量・電池・在庫・提出の数など）。進み具合には Progress を使います */
export function Meter({
  label,
  value,
  max,
  next,
  good = "low",
  warnAt,
  warnBelow,
  warnLabel = useMessages().meter.warn,
  emptyLabel = useMessages().meter.empty,
  format = (now, limit) => `${now} / ${limit}`,
  tone = "primary",
  formatAmount = String,
  overLabel = useMessages().meter.over,
  fullLabel = good === "low" ? useMessages().meter.full : undefined,
}: MeterProps) {
  const after = next ?? value;
  const state = meterState(after, { max, good, warnAt, warnBelow });
  const isFull = state === "full" || state === "over";
  const color: Tone | StatusTone =
    state === "warn"
      ? "warning"
      : state === "empty" || (isFull && good === "low")
        ? "danger"
        : isFull
          ? "success"
          : tone;
  const width = (amount: number) => `${max > 0 ? Math.min(1, Math.max(0, amount / max)) * 100 : 0}%`;
  return (
    <BaseMeter.Root
      value={value}
      max={max}
      getAriaValueText={() => format(value, max)}
      data-tone={color}
      className="w-full"
    >
      <span className={HEAD}>
        <BaseMeter.Label className="min-w-0 max-w-full truncate">{label}</BaseMeter.Label>
        <span className={NOTE}>
          {format(value, max)}
          {next !== undefined && next !== value && (
            <span className="pl-2 font-bold text-tone-ink">→ {format(next, max)}</span>
          )}
          {state === "over" && (
            <span className="pl-2 font-bold text-tone-ink">{`${formatAmount(after - max)} ${overLabel}`}</span>
          )}
          {state === "full" && fullLabel && <span className="pl-2 font-bold text-tone-ink">{fullLabel}</span>}
          {state === "empty" && <span className="pl-2 font-bold text-tone-ink">{emptyLabel}</span>}
          {state === "warn" && <span className="pl-2 font-bold text-tone-ink">{warnLabel}</span>}
        </span>
      </span>
      <BaseMeter.Track className="gauge block overflow-hidden">
        {next !== undefined && (
          <span
            className="absolute inset-y-0 left-0 bg-tone opacity-40 transition-[width] duration-(--duration-base)"
            style={{ width: width(Math.max(next, value)) }}
          />
        )}
        <span className="gauge-fill" style={{ width: width(Math.min(next ?? value, value)) }} />
      </BaseMeter.Track>
    </BaseMeter.Root>
  );
}
