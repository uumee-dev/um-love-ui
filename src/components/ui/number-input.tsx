import { NumberField as Base } from "@base-ui/react/number-field";
import { cn } from "cn";
import { Minus, Plus } from "lucide-react";
import { isImeComposing } from "../../lib/ime";
import { useMessages } from "../../locale/use-messages";
import { CONTROL_SIZES, type ControlSize } from "./choice-parts";
import { Field, type FieldTexts, type FormProps } from "./field";
import { useFormValue } from "./form-reset";

interface NumberInputProps extends FieldTexts, FormProps {
  value?: number | null;
  defaultValue?: number;
  onValueChange?: (value: number | null) => void;
  /** 値が決まったときに呼びます（欄を離れた・Enter・増減のボタンを離した）。保存や送信に使います */
  onValueCommit?: (value: number | null) => void;
  /** 入力できるいちばん小さい値 */
  min?: number;
  /** 入力できるいちばん大きい値 */
  max?: number;
  /** 増減のボタンで 1 回に変わる量 */
  step?: number;
  /** 数の右に出す単位（「枚」「字」など） */
  unit?: string;
  /** 数の書き方。年や番号のように桁を区切らないときは { useGrouping: false } を渡します */
  format?: Intl.NumberFormatOptions;
  /** 何も入力していないときに出す文 */
  placeholder?: string;
  size?: ControlSize;
  "aria-label"?: string;
}

/** 数を入力します。増減のボタンでも、直に書いても変えられます */
export function NumberInput({
  label,
  description,
  error,
  optional,
  help,
  action,
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  unit,
  format,
  placeholder,
  size = "md",
  "aria-label": ariaLabel,
  ...props
}: NumberInputProps) {
  const words = useMessages();
  const [now, setNow, reset] = useFormValue<number | null>(value, defaultValue, null, onValueChange);
  // 桁の多い値（金額など）が切れないように、値と範囲の端のうち長いものに合わせる
  const text = new Intl.NumberFormat(words.tag, format);
  const digits = Math.max(...[now, props.min, props.max].map((n) => (n == null ? 0 : text.format(n).length)));
  // 全角の字は 2 字分の幅にする
  const hint = [...(placeholder ?? "")].reduce((sum, char) => sum + (char.charCodeAt(0) > 0xff ? 2 : 1), 0);
  const stepper =
    "focus-ring -outline-offset-2! flex aspect-square h-full items-center justify-center rounded-md text-muted-foreground transition-[background-color,color] duration-(--duration-fast) hover:bg-hover-2 hover:text-foreground data-disabled:opacity-40 [&_svg]:size-4";
  return (
    <Field label={label} description={description} error={error} optional={optional} help={help} action={action}>
      {reset}
      <Base.Root
        value={now}
        onValueChange={(next) => setNow(next)}
        onValueCommitted={(next) => onValueCommit?.(next)}
        locale={words.tag}
        format={format}
        {...props}
      >
        <Base.Group className={cn("control control-well inline-flex w-fit items-center", CONTROL_SIZES[size])}>
          <Base.Decrement aria-label={words.numberInput.decrease} className={stepper}>
            <Minus />
          </Base.Decrement>
          <Base.Input
            aria-label={ariaLabel}
            // Enter でも決められるように、欄を離れて確定させる
            onKeyDown={(event) => {
              if (onValueCommit && event.key === "Enter" && !isImeComposing(event.nativeEvent))
                event.currentTarget.blur();
            }}
            placeholder={placeholder}
            style={{ width: `max(3.5rem, ${Math.max(digits, hint) + 2}ch)` }}
            className="h-full max-w-full bg-transparent text-center font-bold tabular-nums outline-none placeholder:font-normal placeholder:text-muted-foreground"
          />
          {unit && <span className="-ml-2 pr-2 text-muted-foreground text-xs">{unit}</span>}
          <Base.Increment aria-label={words.numberInput.increase} className={stepper}>
            <Plus />
          </Base.Increment>
        </Base.Group>
      </Base.Root>
    </Field>
  );
}
