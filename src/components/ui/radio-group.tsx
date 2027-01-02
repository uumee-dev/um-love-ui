import { Radio as Base } from "@base-ui/react/radio";
import { RadioGroup as BaseGroup } from "@base-ui/react/radio-group";
import { cn } from "cn";
import { useColumns } from "../../lib/use-columns";
import { ChoiceLine, type ChoiceOption, NoOptions } from "./choice-parts";
import { Field, type FieldTexts, type FormProps } from "./field";
import { useFormValue } from "./form-reset";

interface RadioGroupProps<Value extends string> extends FieldTexts, FormProps {
  /** 選択肢 */
  options: readonly ChoiceOption<Value>[];
  /** 選んでいる値。まだ選んでいないときは null */
  value?: Value | null;
  defaultValue?: Value;
  onValueChange?: (value: Value) => void;
  /** <form> の reset で未選択に戻ったときに呼びます。value を null から始めるときに渡します */
  onClear?: () => void;
  /** 枠の付いたカードで並べます。選ぶと何が変わるかを、説明に書くときに使います */
  cards?: boolean;
  /** カードで並べるときの、1 つの最小の幅（rem）。入る数だけ横に並びます。説明の長い選択肢では、20 ほどに広げます */
  cardMin?: number;
  /**
   * 選択肢にポインターを乗せる・フォーカスするとその値、離れると null で呼びます。
   * 決める前の結果を、ほかの場所（Meter の next など）に出すのに使います
   */
  onPreviewChange?: (value: Value | null) => void;
  "aria-label"?: string;
}

/** 並べた中から 1 つを選びます。すべての選択肢と説明を、選ぶ前に読めます */
export function RadioGroup<Value extends string>({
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
  cards = false,
  cardMin = 13,
  onPreviewChange,
  disabled = false,
  name,
  required,
  readOnly,
  "aria-label": ariaLabel,
}: RadioGroupProps<Value>) {
  const [now, setNow, reset] = useFormValue<Value | null>(value, defaultValue, null, (next) => {
    if (next === null) onClear?.();
    else onValueChange?.(next);
  });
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
        value={now}
        onValueChange={(next) => setNow(next as Value)}
        disabled={disabled}
        name={name}
        required={required}
        readOnly={readOnly}
        className={cn(
          cards ? "grid gap-2.5" : "flex flex-col gap-3",
          // どの列数でも 1 つ余るときは、最後の 1 つを 1 段いっぱいにする
          cards && columns && columns > 1 && options.length % columns === 1 && "*:last:col-span-full",
        )}
      >
        {options.length === 0 && <NoOptions />}
        {options.map((option) => (
          <ChoiceLine
            key={option.value}
            {...option}
            card={cards}
            disabled={disabled || option.disabled || option.disabledReason !== undefined}
            onPreviewChange={onPreviewChange && ((on) => onPreviewChange(on ? option.value : null))}
            control={
              <Base.Root
                data-tone="primary"
                value={option.value}
                disabled={option.disabled || option.disabledReason !== undefined}
                className="focus-ring relative inline-flex size-4.5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-field shadow-[inset_0_0_0_1.5px_var(--control-line)] transition-[background-color,box-shadow] duration-(--duration-fast) after:absolute after:-inset-2.5 hover:shadow-[inset_0_0_0_1.5px_var(--primary-ink)] data-checked:bg-primary data-checked:shadow-[0_0_8px_-2px_var(--tone)] data-disabled:cursor-default data-readonly:cursor-default data-invalid:shadow-[inset_0_0_0_1.5px_var(--danger-ink)] in-data-field-error:shadow-[inset_0_0_0_1.5px_var(--danger-ink)]"
              >
                <Base.Indicator className="size-2 rounded-full bg-primary-foreground transition-[scale,opacity] duration-(--duration-base) ease-standard data-starting-style:scale-30 data-starting-style:opacity-0" />
              </Base.Root>
            }
          />
        ))}
      </BaseGroup>
    </Field>
  );
}
