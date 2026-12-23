import { Field as BaseField } from "@base-ui/react/field";
import { Popover as Base } from "@base-ui/react/popover";
import { cn } from "cn";
import { CalendarRange, X } from "lucide-react";
import { useRef, useState } from "react";
import { countDays, formatPeriod, hasDateBetween, isRangeDayOff } from "../../lib/date";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { CalendarBase, type CalendarOptions } from "./calendar";
import { CONTROL_SIZES, type ControlSize } from "./choice-parts";
import { Field, type FieldTexts, type FormProps } from "./field";
import { useFormValue } from "./form-reset";
import { FormValue } from "./form-value";
import { IconButton } from "./icon-button";

/** 期間。両端の日を含みます */
export interface DateRange {
  /** 開始日（"2026-12-23" の形） */
  start: string;
  /** 終了日（"2026-12-23" の形） */
  end: string;
}

/** よく使う期間 */
export interface DateRangePreset {
  /** ボタンに出す名前（「直近 7 日」など） */
  label: string;
  /** 選んだときに入れる期間 */
  range: DateRange;
}

interface DateRangeInputProps extends FieldTexts, FormProps, CalendarOptions {
  /** 選んでいる期間。選んでいないときは null */
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  /** 空にできるのは、optional を指定したときだけです */
  onValueChange?: (value: DateRange | null) => void;
  /** カレンダーの上に並べる、よく使う期間 */
  presets?: readonly DateRangePreset[];
  /** 期間の長さの書き方（泊数で書くなら (days) => `${days - 1} 泊` など）。days は両端を含む日数です */
  formatLength?: (days: number) => string;
  /** 選べない日（isUnavailable）をまたぐ期間を選べないようにします（予約のように、続けて空いている必要があるとき） */
  contiguous?: boolean;
  /**
   * 泊で数えます（宿泊・貸し出し）。終了日はチェックアウトの日で、予約済みの日も選べます。
   * 同じ日だけの期間は選べず、予約済みの日はまたげません
   */
  nights?: boolean;
  /** 何も入力していないときに出す文 */
  placeholder?: string;
  size?: ControlSize;
  "aria-label"?: string;
}

/** 日数の書き方の既定。nights では「2 泊」、ほかは「3 日間」 */
function useLengthFormat(nights: boolean) {
  const { dateRangeInput } = useMessages();
  return (count: number) => (nights ? dateRangeInput.nights(count - 1) : dateRangeInput.length(count));
}

/**
 * 期間を選びます。開始と終了を 1 つのカレンダーで選び、決める前に範囲と日数を見せます。
 * <form> では、同じ name で開始と終了の順に入ります
 */
export function DateRangeInput({
  label,
  description,
  error,
  optional,
  help,
  action,
  name,
  required,
  disabled,
  readOnly,
  value,
  defaultValue,
  onValueChange,
  presets = [],
  nights = false,
  formatLength = useLengthFormat(nights),
  placeholder = useMessages().dateRangeInput.placeholder,
  contiguous = false,
  size = "md",
  "aria-label": ariaLabel,
  ...calendar
}: DateRangeInputProps) {
  const words = useMessages();
  const [now, setNow, reset] = useFormValue<DateRange | null>(value, defaultValue, null, onValueChange);
  const [isOpen, setIsOpen] = useState(false);
  // 1 日目だけを選んだ状態と、そのあとで指している日
  const [anchor, setAnchor] = useState<string | null>(null);
  const [pointed, setPointed] = useState<string | null>(null);
  // 泊で数えるときは、開始日だけを指している間の「0 泊」を出さない
  const days = (from: string, to: string) =>
    nights && from === to ? "" : words.dateRangeInput.inParens(formatLength(countDays(from, to)));
  const period = (from: string, to: string) => formatPeriod(from, to, calendar.locale ?? words.tag, words.range);
  const { isUnavailable } = calendar;
  const isContiguous = contiguous || nights;
  const canPreset = ({ start: from, end: to }: DateRange) =>
    !(nights && (from === to || isUnavailable?.(from))) &&
    !(isContiguous && isUnavailable !== undefined && hasDateBetween(from, to, isUnavailable));
  const control = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const other = anchor ? (pointed ?? anchor) : null;
  const [start, end] = anchor && other ? [anchor, other].sort() : [now?.start ?? null, now?.end ?? null];
  const open = (next: boolean) => {
    setIsOpen(next);
    setAnchor(null);
    setPointed(null);
  };
  const decide = (range: DateRange | null) => {
    setNow(range);
    open(false);
  };
  const pick = (date: string) => {
    if (!anchor) {
      setAnchor(date);
      setPointed(null);
      return;
    }
    if (nights && date === anchor) return;
    const [from, to] = [anchor, date].sort();
    decide({ start: from, end: to });
  };
  return (
    <Field label={label} description={description} error={error} optional={optional} help={help} action={action}>
      <div
        ref={control}
        data-readonly={readOnly || undefined}
        data-disabled={disabled || undefined}
        className={cn("control control-well relative flex w-full min-w-44 items-center", CONTROL_SIZES[size])}
      >
        <Base.Root open={isOpen} onOpenChange={(next) => open(next && !readOnly)}>
          <Base.Trigger
            // Field.Control にすると、名前（label や PanelRow の行の名前）がボタンに付く
            render={<BaseField.Control render={<button type="button" />} />}
            aria-label={ariaLabel}
            data-control-main=""
            disabled={disabled}
            className="flex h-full min-w-0 flex-1 cursor-pointer select-none items-center gap-2 px-3 text-left tabular-nums outline-none [&_svg]:size-4 [&_svg]:shrink-0"
          >
            <CalendarRange className="text-muted-foreground" />
            <span className={cn("@container flex min-w-0 flex-1", !now && "text-muted-foreground")}>
              <span className="truncate">{now ? period(now.start, now.end) : placeholder}</span>
              {/* 狭い欄では、日付を切らないように日数を省く（開いた面で読める） */}
              {now && (
                <span className="hidden shrink-0 whitespace-pre @[17rem]:inline">{days(now.start, now.end)}</span>
              )}
            </span>
          </Base.Trigger>
          <Base.Portal>
            <Base.Positioner
              anchor={control}
              sideOffset={6}
              align="start"
              collisionPadding={8}
              // 上下に入りきらないときは、欄に重ねてでも画面の中に収める
              collisionAvoidance={{ side: "shift", align: "shift" }}
              className="z-60"
            >
              <Base.Popup
                ref={panel}
                initialFocus={() => panel.current?.querySelector<HTMLElement>("[data-day][tabindex='0']") ?? true}
                className="surface-float float-motion flex max-h-[min(var(--available-height),calc(100dvh-1rem))] max-w-(--available-width) flex-col gap-2 p-3 outline-none"
              >
                {presets.length > 0 && (
                  <div className="grid w-70 max-w-full shrink-0 grid-cols-2 gap-1.5 max-sm:flex max-sm:overflow-x-auto max-sm:p-0.5 max-sm:[scrollbar-width:none] pointer-coarse:w-77">
                    {presets.map((preset) => (
                      <Button
                        key={preset.label}
                        size="sm"
                        disabled={!canPreset(preset.range)}
                        aria-pressed={preset.range.start === now?.start && preset.range.end === now.end}
                        onClick={() => decide(preset.range)}
                      >
                        {preset.label}
                      </Button>
                    ))}
                  </div>
                )}
                {/* 高さが足りないときは、カレンダーだけがスクロールする。下の範囲と日数は、いつも見える */}
                <div className="min-h-0 overflow-y-auto">
                  <CalendarBase
                    {...calendar}
                    // 開始日を選んだら、またげない日より先は選べなくする
                    isUnavailable={
                      isUnavailable && ((date) => isRangeDayOff(date, anchor, isUnavailable, { nights, contiguous }))
                    }
                    start={start}
                    end={end}
                    onPick={pick}
                    onPoint={setPointed}
                  />
                </div>
                <p
                  aria-live="polite"
                  className="w-70 max-w-full shrink-0 border-t pt-2 text-muted-foreground text-xs tabular-nums pointer-coarse:w-77"
                >
                  {start && end ? period(start, end) + days(start, end) : words.dateRangeInput.pickStart}
                  <span className="block">
                    {anchor
                      ? isContiguous && isUnavailable
                        ? words.dateRangeInput.pickEndContiguous
                        : words.dateRangeInput.pickEnd
                      : now && words.dateRangeInput.pickAgain}
                  </span>
                </p>
              </Base.Popup>
            </Base.Positioner>
          </Base.Portal>
        </Base.Root>
        {optional && now && !disabled && !readOnly && (
          <IconButton size="sm" label={words.dateRangeInput.clear} icon={<X />} onClick={() => setNow(null)} />
        )}
        {reset}
        <FormValue name={name} values={now ? [now.start, now.end] : []} required={required} disabled={disabled} />
      </div>
    </Field>
  );
}
