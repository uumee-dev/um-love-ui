import { Checkbox as Base } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseGroup } from "@base-ui/react/checkbox-group";
import { cn } from "cn";
import { Check, Minus } from "lucide-react";
import type { ReactNode } from "react";
import { useColumns } from "../../lib/use-columns";
import { ChoiceLine, type ChoiceOption, NoOptions } from "./choice-parts";
import { Field, type FieldTexts, type FormProps } from "./field";
import { useFormValue } from "./form-reset";

interface CheckboxProps {
  /** 右に出す名前。表の中など、名前がほかにあるときは省き、aria-label を渡します */
  label?: ReactNode;
  /** 名前の下に出す説明 */
  description?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** 一部だけを選んでいる状態（すべてを選ぶ印） */
  indeterminate?: boolean;
  /** 直し方を書いたエラーの文。渡すと、印が赤くなります */
  error?: ReactNode;
  /** <form> で送るときの名前。オンのときだけ、value が入ります */
  name?: string;
  /** 送る値（省くと "on"） */
  value?: string;
  /** オンにしないと <form> を送れません */
  required?: boolean;
  disabled?: boolean;
  /** 値を見せるだけで、変えられません */
  readOnly?: boolean;
  "aria-label"?: string;
}

/** 名前もフォームの値も持たない、印だけ。何十行も並ぶ表で使います。公開しません */
export function CheckMark({ onCheckedChange, ...props }: Omit<CheckboxProps, "label" | "description" | "error">) {
  return (
    <Base.Root
      data-tone="primary"
      onCheckedChange={(checked) => onCheckedChange?.(checked)}
      className="focus-ring relative inline-flex size-4.5 shrink-0 cursor-pointer items-center justify-center rounded-[5px] bg-field shadow-[inset_0_0_0_1.5px_var(--control-line)] transition-[background-color,box-shadow] duration-(--duration-fast) after:absolute after:-inset-2.5 hover:shadow-[inset_0_0_0_1.5px_var(--primary-ink)] data-checked:bg-primary data-indeterminate:bg-primary data-checked:shadow-[0_0_8px_-2px_var(--tone)] data-indeterminate:shadow-[0_0_10px_-1px_var(--tone)] data-disabled:cursor-default data-readonly:cursor-default data-invalid:shadow-[inset_0_0_0_1.5px_var(--danger-ink)] in-data-field-error:shadow-[inset_0_0_0_1.5px_var(--danger-ink)]"
      {...props}
    >
      <Base.Indicator className="text-primary-foreground transition-[scale,opacity] duration-(--duration-base) ease-standard data-starting-style:scale-30 data-starting-style:opacity-0 [&_svg]:size-3.5">
        {props.indeterminate ? <Minus strokeWidth={3} /> : <Check strokeWidth={3} />}
      </Base.Indicator>
    </Base.Root>
  );
}

/** 1 つのことを、するかしないか選びます */
export function Checkbox({
  label,
  description,
  error,
  checked,
  defaultChecked,
  onCheckedChange,
  ...props
}: CheckboxProps) {
  const [isOn, setIsOn, reset] = useFormValue(checked, defaultChecked, false, onCheckedChange);
  return (
    <ChoiceLine
      label={label}
      description={description}
      error={error}
      disabled={props.disabled}
      control={
        <>
          <CheckMark {...props} checked={isOn} onCheckedChange={setIsOn} />
          {reset}
        </>
      }
    />
  );
}

interface CheckboxGroupProps extends FieldTexts, FormProps {
  /** 選択肢 */
  options: readonly ChoiceOption[];
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: string[]) => void;
  /** 枠の付いたカードで並べます */
  cards?: boolean;
  /** カードで並べるときの、1 つの最小の幅（rem）。入る数だけ横に並びます。説明の長い選択肢では、20 ほどに広げます */
  cardMin?: number;
  "aria-label"?: string;
}

/** 並べた中から、いくつでも選びます */
export function CheckboxGroup({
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
  cards = false,
  cardMin = 13,
  disabled = false,
  name,
  required = false,
  readOnly,
  "aria-label": ariaLabel,
}: CheckboxGroupProps) {
  const [picked, setPicked, reset] = useFormValue<readonly string[]>(value, defaultValue, [], (next) =>
    onValueChange?.([...next]),
  );
  const [ref, columns] = useColumns<HTMLDivElement>(options.length, cardMin, 0.625);
  return (
    <Field label={label} description={description} error={error} optional={optional} help={help} action={action}>
      {reset}
      <BaseGroup
        ref={cards ? ref : undefined}
        // 4 つが 3 + 1 にならないように、列の数を選ぶ
        style={
          cards
            ? {
                // 幅を測るまでは、入る数だけ並べておく
                gridTemplateColumns: columns
                  ? `repeat(${columns}, minmax(0, 1fr))`
                  : `repeat(auto-fill, minmax(min(100%, ${cardMin}rem), 1fr))`,
              }
            : undefined
        }
        aria-label={ariaLabel}
        value={[...picked]}
        onValueChange={setPicked}
        disabled={disabled}
        // 1 つ選ぶと中の required が外れるので、必須の並びであることをここに残す（FormSection が見る）
        data-required={required || undefined}
        className={cn(
          cards ? "grid gap-2.5" : "flex flex-col gap-3",
          // どの列数でも 1 つ余るときは、最後の 1 つを 1 段いっぱいにする
          cards && columns && columns > 1 && options.length % columns === 1 && "*:last:col-span-full",
        )}
      >
        {options.length === 0 && <NoOptions />}
        {options.map((option, index) => (
          <ChoiceLine
            key={option.value}
            {...option}
            card={cards}
            disabled={disabled || option.disabled || option.disabledReason !== undefined}
            control={
              <CheckMark
                value={option.value}
                disabled={option.disabled || option.disabledReason !== undefined}
                readOnly={readOnly}
                name={name}
                // 1 つ以上を選ばせるには、何も選んでいない間だけ、先頭の 1 件を必須にする
                required={required && picked.length === 0 && index === 0}
              />
            }
          />
        ))}
      </BaseGroup>
    </Field>
  );
}
