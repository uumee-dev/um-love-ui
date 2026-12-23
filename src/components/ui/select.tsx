import { Select as Base } from "@base-ui/react/select";
import { cn } from "cn";
import { ChevronDown, X } from "lucide-react";
import { type ReactNode, useRef } from "react";
import { groupOptions, type Option } from "../../lib/option";
import { useMessages } from "../../locale/use-messages";
import {
  Chosen,
  CONTROL_SIZES,
  type ControlSize,
  GROUP_LABEL,
  LIST_POPUP,
  NoOptions,
  OptionBody,
} from "./choice-parts";
import { Field, type FieldTexts, type FormProps } from "./field";
import { useFormValue } from "./form-reset";

interface SelectProps<Value extends string> extends FieldTexts, FormProps {
  /** 選択肢 */
  options: readonly Option<Value>[];
  /** 選んでいる値。まだ選んでいないときは null */
  value?: Value | null;
  defaultValue?: Value;
  onValueChange?: (value: Value) => void;
  /**
   * 未選択に戻ったときに呼びます（optional で「選択を外す」をクリックしたときと、<form> の reset）。
   * value を渡していて optional のときは、これを渡すと外せるようになります
   */
  onClear?: () => void;
  /** 選ぶ前に出す文 */
  placeholder?: string;
  /** 欄の中の左に置くもの（アイコンや「並び順」のような短い名前） */
  start?: ReactNode;
  size?: ControlSize;
  "aria-label"?: string;
}

/** 一覧から 1 つを選びます。候補が 10 件を超えるときは、文字で絞り込める Combobox を使います */
export function Select<Value extends string>({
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
  placeholder = useMessages().select.placeholder,
  start,
  size = "md",
  disabled,
  name,
  required,
  readOnly,
  "aria-label": ariaLabel,
}: SelectProps<Value>) {
  const words = useMessages();
  const [now, setNow, reset] = useFormValue<Value | null>(value, defaultValue, null, (next) =>
    next === null ? onClear?.() : onValueChange?.(next),
  );
  const chosen = options.find((option) => option.value === now);
  const trigger = useRef<HTMLButtonElement>(null);
  // 値を持つ側が外れたことを受け取れないときは、押しても変わらないボタンを出さない
  const canClear = optional && !readOnly && !disabled && chosen && (value === undefined || onClear !== undefined);
  return (
    <Field label={label} description={description} error={error} optional={optional} help={help} action={action}>
      {reset}
      <Base.Root
        items={options}
        value={now}
        // 値が "" の選択肢（「すべて」など）も選べるように、null かどうかで見る
        onValueChange={(next) => next !== null && setNow(next)}
        disabled={disabled}
        name={name}
        required={required}
        readOnly={readOnly}
        modal={false}
      >
        <span data-slot="control-line" className="relative flex w-full min-w-0">
          <Base.Trigger
            ref={trigger}
            aria-label={ariaLabel}
            className={cn(
              "control group/select flex w-full min-w-0 cursor-pointer select-none items-center gap-2 px-3 text-left [&_svg]:size-4 [&_svg]:shrink-0",
              CONTROL_SIZES[size],
            )}
          >
            {start && <span className="flex shrink-0 text-muted-foreground">{start}</span>}
            {chosen?.icon}
            {/* すべての名前を同じ場所に重ねて、いちばん長い名前の幅を取る。選び直しても幅が変わらない */}
            <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] *:col-start-1 *:row-start-1 *:truncate">
              <Base.Value className={cn(!chosen && "text-muted-foreground")}>{chosen?.label ?? placeholder}</Base.Value>
              {[placeholder, ...options.map((option) => option.label)].map((text) => (
                <span key={text} aria-hidden className="invisible font-bold">
                  {text}
                </span>
              ))}
            </span>
            {/* 「選択を外す」を重ねる場所。選ぶ前後で幅が変わらないように、いつも空ける */}
            {optional && <span aria-hidden className="w-6 shrink-0" />}
            <ChevronDown className="text-muted-foreground transition-[rotate] duration-(--duration-base) group-data-popup-open/select:rotate-180" />
          </Base.Trigger>
          {canClear && (
            <button
              type="button"
              aria-label={words.select.clear}
              onClick={() => {
                setNow(null);
                trigger.current?.focus();
              }}
              className="focus-ring -outline-offset-2! absolute inset-y-0 right-8 flex w-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:text-foreground [&_svg]:size-4"
            >
              <X aria-hidden />
            </button>
          )}
        </span>
        <Base.Portal>
          <Base.Positioner sideOffset={6} alignItemWithTrigger={false} collisionPadding={8} className="z-60">
            <Base.Popup className={LIST_POPUP}>
              {options.length === 0 && <NoOptions />}
              {groupOptions(options).map((group) => (
                <Base.Group key={group.value}>
                  {group.value && <Base.GroupLabel className={GROUP_LABEL}>{group.value}</Base.GroupLabel>}
                  {group.items.map((option) => (
                    <Base.Item
                      key={option.value}
                      value={option.value}
                      label={option.label}
                      disabled={option.disabled}
                      className="row data-selected:font-bold"
                    >
                      <OptionBody
                        option={option}
                        indicator={
                          <Base.ItemIndicator>
                            <Chosen />
                          </Base.ItemIndicator>
                        }
                      />
                    </Base.Item>
                  ))}
                </Base.Group>
              ))}
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
    </Field>
  );
}
