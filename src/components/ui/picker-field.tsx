import { Input as BaseInput } from "@base-ui/react/input";
import { Popover as Base } from "@base-ui/react/popover";
import { cn } from "cn";
import { X } from "lucide-react";
import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { isImeComposing } from "../../lib/ime";
import { useMessages } from "../../locale/use-messages";
import { CONTROL_SIZES, type ControlSize } from "./choice-parts";
import { Field, type FieldTexts, type FormProps } from "./field";
import { FormValue } from "./form-value";
import { IconButton } from "./icon-button";

interface PickerFieldProps extends FieldTexts, FormProps {
  value: string | null;
  onValueChange: (value: string | null) => void;
  /** 値を欄に出す文字にする */
  format: (value: string) => string;
  /** 書いた文字を値にする。読めなければ null */
  parse: (text: string) => string | null;
  /** 読めなかったときの直し方 */
  formatError: string;
  /** 選べない値なら、その理由を返す */
  check: (value: string) => string | null;
  /** 欄で上下のキーを押したときの、次の値 */
  move?: (value: string | null, by: 1 | -1) => string;
  openLabel: string;
  icon: ReactNode;
  /** 値の後ろに添える字（曜日など） */
  suffix?: ReactNode;
  /** 開いた面の中身 */
  popup: (close: () => void) => ReactNode;
  placeholder?: string;
  inputMode?: "numeric" | "text";
  size?: ControlSize;
  "aria-label"?: string;
  /** useFormValue の reset */
  reset: ReactNode;
}

/** 文字で書くか、開いた面から選ぶ欄。DateInput と TimeInput の共通の形。公開しません */
export function PickerField({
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
  onValueChange,
  format,
  parse,
  formatError,
  check,
  move,
  openLabel,
  icon,
  suffix,
  popup,
  placeholder,
  inputMode,
  size = "md",
  "aria-label": ariaLabel,
  reset,
}: PickerFieldProps) {
  const words = useMessages();
  // 書いている途中の文字。読めなかったものは、直せるように残す
  const [draft, setDraft] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const control = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => input.current?.setCustomValidity(problem ?? ""), [problem]);
  // reset では、書きかけの文字も捨てる
  useEffect(() => {
    const form = input.current?.form;
    const clear = () => {
      setDraft(null);
      setProblem(null);
    };
    form?.addEventListener("reset", clear);
    return () => form?.removeEventListener("reset", clear);
  }, []);

  const decide = (next: string | null) => {
    setDraft(null);
    setProblem(null);
    if (next !== value) onValueChange(next);
  };
  const commit = () => {
    if (draft === null) return;
    // 任意でない欄は、文字を消しても前の値に戻す
    if (draft.trim() === "") return decide(optional ? null : value);
    const next = parse(draft);
    const reason = next === null ? formatError : check(next);
    if (reason) setProblem(reason);
    else decide(next);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (isImeComposing(event.nativeEvent) || disabled || readOnly) return;
    // 1 回目の Enter は値を決め、2 回目で送る（決める前の値を送らないように）
    if (event.key === "Enter" && draft !== null) {
      event.preventDefault();
      commit();
    }
    if (event.key === "Escape" && draft !== null) {
      event.stopPropagation();
      setDraft(null);
      setProblem(null);
    }
    if (move && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      decide(move(value, event.key === "ArrowUp" ? 1 : -1));
    }
  };

  return (
    <Field
      label={label}
      description={description}
      error={error || problem}
      optional={optional}
      help={help}
      action={action}
    >
      <div
        ref={control}
        className={cn("control control-well relative flex w-full min-w-44 items-center pl-3", CONTROL_SIZES[size])}
      >
        <BaseInput
          ref={input}
          // input の既定の幅（20 字）で、PanelRow の中の欄が広がらないように
          size={10}
          aria-label={ariaLabel}
          aria-invalid={error || problem ? true : undefined}
          value={draft ?? (value ? format(value) : "")}
          placeholder={placeholder}
          inputMode={inputMode}
          autoComplete="off"
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          onValueChange={(text) => {
            setDraft(text);
            setProblem(null);
          }}
          onBlur={commit}
          onKeyDown={onKeyDown}
          className="h-full min-w-0 flex-1 bg-transparent tabular-nums outline-none placeholder:text-muted-foreground"
        />
        {suffix && draft === null && <span className="shrink-0 px-1 text-muted-foreground text-xs">{suffix}</span>}
        {optional && (value || draft) && !disabled && !readOnly && (
          <IconButton size="sm" label={words.pickerField.clear} icon={<X />} onClick={() => decide(null)} />
        )}
        <Base.Root open={isOpen} onOpenChange={setIsOpen}>
          <Base.Trigger
            aria-label={openLabel}
            data-control-open=""
            disabled={disabled || readOnly}
            className="focus-ring -outline-offset-2! flex aspect-square h-full shrink-0 items-center justify-center rounded-md text-muted-foreground hover:text-foreground disabled:opacity-40 [&_svg]:size-4"
          >
            {icon}
          </Base.Trigger>
          <Base.Portal>
            <Base.Positioner
              anchor={control}
              sideOffset={6}
              align="start"
              collisionPadding={8}
              collisionAvoidance={{ side: "shift", align: "shift" }}
              className="z-60"
            >
              <Base.Popup
                ref={panel}
                initialFocus={() =>
                  panel.current?.querySelector<HTMLElement>(
                    "[data-day][tabindex='0'], [role='option'][tabindex='0']",
                  ) ?? true
                }
                aria-label={openLabel}
                className="surface-float float-motion max-h-[min(var(--available-height),calc(100dvh-1rem))] max-w-(--available-width) overflow-y-auto p-3 outline-none"
              >
                {popup(() => {
                  setDraft(null);
                  setProblem(null);
                  setIsOpen(false);
                })}
              </Base.Popup>
            </Base.Positioner>
          </Base.Portal>
        </Base.Root>
        {reset}
        <FormValue name={name} values={[value ?? ""]} disabled={disabled} />
      </div>
    </Field>
  );
}
