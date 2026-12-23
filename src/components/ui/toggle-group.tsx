import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup as Base } from "@base-ui/react/toggle-group";
import { cn } from "cn";
import type { Option } from "../../lib/option";
import { NoOptions } from "./choice-parts";
import { Field, type FieldTexts, type FormProps } from "./field";
import { useFormValue } from "./form-reset";
import { FormValue } from "./form-value";

interface ToggleGroupProps<Value extends string> extends FieldTexts, FormProps {
  /** 選択肢 */
  options: readonly Option<Value>[];
  /** 選んでいる値。まだ選んでいないときは null */
  value?: Value | null;
  /** null を渡すと、何も選んでいない状態から始めます。省くと、最初の選べる選択肢です */
  defaultValue?: Value | null;
  onValueChange?: (value: Value) => void;
  /** <form> の reset で未選択に戻ったときに呼びます。value を null から始めるときに渡します */
  onClear?: () => void;
  size?: "sm" | "md";
  /** アイコンだけを出します。名前は、読み上げとツールチップに使います */
  iconOnly?: boolean;
  "aria-label"?: string;
}

/** 数個の短い選択肢から 1 つを選びます。選ぶと、すぐ画面に反映されるものに使います。入りきらない分は次の段に回ります */
export function ToggleGroup<Value extends string>({
  label,
  description,
  error,
  optional,
  help,
  action,
  options,
  value,
  defaultValue,
  onValueChange,
  onClear,
  size = "md",
  iconOnly = false,
  name,
  required,
  disabled,
  readOnly,
  "aria-label": ariaLabel,
}: ToggleGroupProps<Value>) {
  const first = options.find((option) => !option.disabled)?.value ?? null;
  const [now, setNow, reset] = useFormValue<Value | null>(value, defaultValue, first, (next) => {
    if (next === null) onClear?.();
    else onValueChange?.(next);
  });
  return (
    <Field label={label} description={description} error={error} optional={optional} help={help} action={action}>
      {reset}
      <RadioGroup
        aria-label={ariaLabel}
        value={now}
        onValueChange={(next) => setNow(next as Value)}
        name={name}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        data-tone="primary"
        className="group/options flex w-fit max-w-full flex-wrap gap-1.5 data-disabled:opacity-50"
      >
        {options.length === 0 && <NoOptions />}
        {options.map((option) => (
          <Radio.Root
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            aria-label={option.label}
            title={option.label}
            className={cn(
              "focus-ring group/option inline-flex max-w-60 shrink-0 cursor-pointer select-none items-center justify-center gap-2 rounded-md bg-field px-3 text-muted-foreground text-sm shadow-[inset_0_0_0_1px_var(--control-line)] transition-[background-color,box-shadow,color] duration-(--duration-fast) hover:bg-hover-2 hover:text-foreground data-checked:tone-picked data-checked:font-bold data-checked:text-foreground data-disabled:opacity-40 data-readonly:cursor-default group-data-invalid/options:shadow-[inset_0_0_0_1.5px_var(--danger-ink)] [&_svg]:size-4 data-checked:[&_svg]:text-tone-ink",
              size === "sm" ? "h-8 pointer-coarse:h-10" : "h-10 pointer-coarse:h-11",
              iconOnly && "aspect-square px-0",
            )}
          >
            {!option.icon && <span aria-hidden className="lamp group-data-checked/option:lamp-on" />}
            {option.icon}
            {!iconOnly && <span className="truncate">{option.label}</span>}
            {option.meta && <span className="count-chip">{option.meta}</span>}
          </Radio.Root>
        ))}
      </RadioGroup>
    </Field>
  );
}

interface ChipGroupProps extends FieldTexts, FormProps {
  /** 選択肢 */
  options: readonly Option[];
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: string[]) => void;
  "aria-label"?: string;
}

/** いくつでもオンにできるチップの並びです。一覧の絞り込みのように、1 つも選ばなくてよいときに使います */
export function ChipGroup({
  label,
  description,
  error,
  optional,
  help,
  action,
  options,
  value,
  defaultValue,
  onValueChange,
  name,
  required,
  disabled,
  readOnly,
  "aria-label": ariaLabel,
}: ChipGroupProps) {
  const [picked, setPicked, reset] = useFormValue<readonly string[]>(value, defaultValue, [], (next) =>
    onValueChange?.([...next]),
  );
  return (
    <Field label={label} description={description} error={error} optional={optional} help={help} action={action}>
      {reset}
      <Base
        multiple
        aria-label={ariaLabel ?? (typeof label === "string" ? label : undefined)}
        value={picked}
        onValueChange={(next) => !readOnly && setPicked(next)}
        disabled={disabled}
        className="relative flex min-w-0 flex-wrap gap-2"
      >
        {options.length === 0 && <NoOptions />}
        {options.map((option) => (
          <Toggle
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            data-tone="primary"
            className={cn(
              "focus-ring group/toggle inline-flex h-8 max-w-full select-none items-center gap-2 rounded-full bg-field px-3.5 text-muted-foreground text-sm shadow-[inset_0_0_0_1px_var(--control-line)] transition-[background-color,box-shadow,color] duration-(--duration-base) hover:bg-hover-2 data-disabled:opacity-40 data-pressed:text-foreground data-pressed:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--tone)_65%,transparent),0_0_18px_-6px_var(--tone)] pointer-coarse:h-10 [&_svg]:size-4",
              Boolean(error) && "shadow-[inset_0_0_0_1.5px_var(--danger-ink)]",
              readOnly && "cursor-default! hover:bg-field",
            )}
          >
            <span aria-hidden className="lamp group-data-pressed/toggle:lamp-on" />
            {option.icon}
            <span className="truncate">{option.label}</span>
            {option.meta && <span className="count-chip">{option.meta}</span>}
          </Toggle>
        ))}
        <FormValue name={name} values={picked} required={required} disabled={disabled} />
      </Base>
    </Field>
  );
}
