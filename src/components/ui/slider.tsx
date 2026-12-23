import { Slider as Base } from "@base-ui/react/slider";
import { RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { useMessages } from "../../locale/use-messages";
import { Field, type FieldTexts, type FormProps, InField } from "./field";
import { useFormValue } from "./form-reset";
import { IconButton } from "./icon-button";
import { NumberInput } from "./number-input";

interface SliderCommonProps extends FieldTexts, Omit<FormProps, "required"> {
  /** いちばん小さい値 */
  min?: number;
  /** いちばん大きい値 */
  max?: number;
  /** 1 回に変わる量 */
  step?: number;
  /** 右に出す値の書き方。「60%」のように、単位を付けて返します */
  format?: (value: number) => string;
  /** 右の値を出しません。値が画面のほかの場所で分かるときに使います */
  hideValue?: boolean;
  "aria-label"?: string;
}

interface SliderProps extends SliderCommonProps {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** つまみを離したときに、決まった値を呼びます。重い処理は、こちらで行います */
  onValueCommit?: (value: number) => void;
  /** 右の値の代わりに数の入力欄を置き、直に書けるようにします */
  input?: boolean;
  /** 数の入力欄の右に出す単位 */
  unit?: string;
  /** 既定の値。違う値にしている間だけ、戻すボタンを出します */
  resetValue?: number;
}

/** 範囲の中で、だいたいの量を決めます。いまの値は、右に出します */
export function Slider({
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  input = false,
  unit,
  resetValue,
  min = 0,
  ...props
}: SliderProps) {
  const words = useMessages();
  const [now, setNow, reset] = useFormValue(value, defaultValue, min, onValueChange);
  const isLocked = props.disabled || props.readOnly;
  /** ドラッグ以外で決めた値は、決まった値としても知らせる */
  const decide = (next: number) => {
    setNow(next);
    onValueCommit?.(next);
  };
  return (
    <SliderBase
      {...props}
      min={min}
      values={[now]}
      onChange={([next = min]) => setNow(next)}
      onCommit={([next = min]) => onValueCommit?.(next)}
      reset={reset}
      end={
        (input || resetValue !== undefined) && (
          // 数の欄と戻すボタンは、狭いときに一緒に次の段へ回す
          <div className="ml-auto flex items-center gap-1">
            {resetValue !== undefined && (
              <span className={now === resetValue || isLocked ? "invisible" : undefined}>
                <IconButton
                  size="sm"
                  label={words.slider.reset((props.format ?? String)(resetValue))}
                  icon={<RotateCcw />}
                  onClick={() => decide(resetValue)}
                />
              </span>
            )}
            {input && (
              // 外の名前が数の欄に付かないように、欄は自分の Field を持つ
              <InField value={false}>
                <NumberInput
                  size="sm"
                  aria-label={words.slider.value(
                    props["aria-label"] ?? (typeof props.label === "string" ? props.label : ""),
                  )}
                  value={now}
                  min={min}
                  max={props.max ?? 100}
                  step={props.step}
                  unit={unit}
                  disabled={props.disabled}
                  readOnly={props.readOnly}
                  onValueChange={(next) => next !== null && decide(next)}
                />
              </InField>
            )}
          </div>
        )
      }
      hideValue={props.hideValue || input}
    />
  );
}

interface RangeSliderProps extends SliderCommonProps {
  /** [下の端, 上の端] */
  value?: readonly [number, number];
  defaultValue?: readonly [number, number];
  onValueChange?: (value: [number, number]) => void;
  /** つまみを離したときに、決まった範囲を呼びます */
  onValueCommit?: (value: [number, number]) => void;
}

/** 2 つのつまみで、下の端と上の端を決めます。name を渡すと、同じ名前で 2 つ送ります */
export function RangeSlider({
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 100,
  ...props
}: RangeSliderProps) {
  const [now, setNow, reset] = useFormValue<readonly [number, number]>(value, defaultValue, [min, max], (next) =>
    onValueChange?.([next[0], next[1]]),
  );
  return (
    <SliderBase
      {...props}
      min={min}
      max={max}
      values={now}
      onChange={([low = min, high = max]) => setNow([low, high])}
      onCommit={([low = min, high = max]) => onValueCommit?.([low, high])}
      reset={reset}
    />
  );
}

interface SliderBaseProps extends SliderCommonProps {
  values: readonly number[];
  onChange: (values: readonly number[]) => void;
  onCommit: (values: readonly number[]) => void;
  reset: ReactNode;
  end?: ReactNode;
}

function SliderBase({
  label,
  description,
  error,
  optional,
  help,
  action,
  values,
  onChange,
  onCommit,
  reset,
  end,
  min = 0,
  max = 100,
  format = String,
  hideValue = false,
  readOnly = false,
  "aria-label": ariaLabel,
  ...props
}: SliderBaseProps) {
  const words = useMessages();
  const isRange = values.length > 1;
  const name = ariaLabel ?? (typeof label === "string" ? label : "");
  const textOf = (low: number, high: number) => (isRange ? words.range(format(low), format(high)) : format(low));
  return (
    <Field label={label} description={description} error={error} optional={optional} help={help} action={action}>
      {reset}
      <div className="flex w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
        <Base.Root
          data-tone="primary"
          value={isRange ? values : values[0]}
          // Base UI の Slider に readOnly はないので、変更を受け取らない
          onValueChange={(next) => !readOnly && onChange(typeof next === "number" ? [next] : next)}
          onValueCommitted={(next) => !readOnly && onCommit(typeof next === "number" ? [next] : next)}
          min={min}
          max={max}
          {...props}
          className="flex min-w-40 flex-1 items-center data-disabled:opacity-45"
        >
          <Base.Control
            className={`flex h-8 flex-1 touch-none select-none items-center pointer-coarse:h-11 ${readOnly ? "pointer-events-none" : "cursor-pointer"}`}
          >
            <Base.Track className="gauge w-full">
              <Base.Indicator className="gauge-fill transition-none!" />
              {values.map((_, index) => (
                <Base.Thumb
                  key={index === 0 ? "low" : "high"}
                  index={index}
                  aria-label={isRange ? (index === 0 ? words.slider.low : words.slider.high)(name) : ariaLabel}
                  aria-readonly={readOnly || undefined}
                  getAriaValueText={(_, current) => format(current)}
                  className="size-5 rounded-full border-2 border-tone bg-white shadow-[0_1px_4px_oklch(0_0_0/35%)] transition-[box-shadow] duration-(--duration-fast) hover:shadow-[0_1px_4px_oklch(0_0_0/35%),0_0_8px_-1px_var(--tone)] has-focus-visible:outline-2 has-focus-visible:outline-ring has-focus-visible:outline-offset-2 data-dragging:shadow-[0_1px_4px_oklch(0_0_0/35%),0_0_12px_-1px_var(--tone)] data-invalid:border-danger-ink has-[[aria-readonly]]:size-3.5 has-[[aria-readonly]]:border-muted-foreground has-[[aria-readonly]]:shadow-none"
                />
              ))}
            </Base.Track>
          </Base.Control>
        </Base.Root>
        {end}
        {!hideValue && (
          // 両端の値の幅を先に取る。値の長さが変わるたびに、動かしている溝が伸び縮みしないように
          <span
            className={`ml-auto grid min-w-10 text-right font-bold text-sm tabular-nums *:col-start-1 *:row-start-1 ${props.disabled ? "opacity-45" : ""}`}
          >
            {[min, max].map((edge) => (
              <span key={edge} aria-hidden className="invisible">
                {textOf(edge, edge)}
              </span>
            ))}
            <span>{textOf(values[0], values[1])}</span>
          </span>
        )}
      </div>
    </Field>
  );
}
