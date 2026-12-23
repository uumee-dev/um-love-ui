import { cn } from "cn";
import { Pipette } from "lucide-react";
import { type CSSProperties, useState } from "react";
import { parseHex } from "../../lib/color";
import { isImeComposing } from "../../lib/ime";
import { useMessages } from "../../locale/use-messages";
import { Field, type FieldTexts, type FormProps } from "./field";
import { useFormValue } from "./form-reset";
import { FormValue } from "./form-value";

/** すぐ選べる色。tone の 6 色と同じ並びにします */
const PRESETS = ["#e0457b", "#e5732f", "#d99a1c", "#1fa971", "#2f8fdc", "#8b5cf6"];

interface ColorInputProps extends FieldTexts, FormProps {
  /** 色（"#7c3aed" の形）。色を付けないときは null */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** すぐ選べる色。色の名前があるときは { value, label } で渡すと、読み上げとポインターを乗せたときに出ます */
  presets?: readonly (string | { value: string; label: string })[];
  /** false にすると、presets の色だけから選びます（商品の色のように、ある色が決まっているとき） */
  allowCustom?: boolean;
  /** 「色なし」の呼び方。色なしは、optional のときだけ選べます */
  noneLabel?: string;
  /** 好きな色を作る操作の呼び方 */
  customLabel?: string;
  "aria-label"?: string;
}

/** 色を "#7c3aed" の形で書く欄。書いている途中の文字は、色として読めるまで残す */
function HexField({
  color,
  onPick,
  disabled,
  readOnly,
  placeholder,
}: {
  placeholder: string;
  color: string | null;
  onPick: (color: string) => void;
  disabled: boolean;
  readOnly: boolean;
}) {
  const words = useMessages();
  // 色が外で変わったら、書きかけを捨てて新しい色を出す
  const [draft, setDraft] = useState<{ text: string; from: string | null } | null>(null);
  const [isLeft, setIsLeft] = useState(false);
  const text = draft && draft.from === color ? draft.text : (color ?? "");
  const isWrong = isLeft && text.trim() !== "" && parseHex(text) === null;
  return (
    <span className="flex flex-col gap-0.5">
      <span className="control control-well flex h-8 w-28 items-center px-2.5 pointer-coarse:h-10">
        <input
          aria-label={words.colorInput.code}
          aria-invalid={isWrong || undefined}
          value={text}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly}
          maxLength={9}
          spellCheck={false}
          autoCapitalize="none"
          onChange={(event) => {
            const next = event.target.value;
            setIsLeft(false);
            // 6 桁がそろったら、すぐに色にする（3 桁は、6 桁の途中と見分けられないので、離れたときに）
            const hex = next.replace("#", "").length === 6 ? parseHex(next) : null;
            if (hex) onPick(hex);
            setDraft({ text: next, from: hex ?? color });
          }}
          onBlur={() => {
            const hex = parseHex(text);
            if (!hex) return setIsLeft(true);
            onPick(hex);
            setDraft(null);
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || isImeComposing(event.nativeEvent)) return;
            event.preventDefault();
            event.currentTarget.blur();
          }}
          className="h-full min-w-0 flex-1 bg-transparent font-mono text-xs outline-none placeholder:text-muted-foreground pointer-coarse:text-base"
        />
      </span>
      {isWrong && (
        <span role="alert" className="text-danger-ink text-xs">
          {words.colorInput.wrong}
        </span>
      )}
    </span>
  );
}

/** 色を選びます。すぐ選べる色のほかに、好きな色も作れます */
export function ColorInput({
  label,
  description,
  error,
  optional,
  help,
  action,
  value,
  defaultValue,
  onValueChange,
  presets = PRESETS,
  allowCustom = true,
  noneLabel = useMessages().colorInput.none,
  customLabel = useMessages().colorInput.custom,
  name: formName,
  required,
  disabled = false,
  readOnly = false,
  "aria-label": ariaLabel,
}: ColorInputProps) {
  const words = useMessages();
  const [color, setColorValue, reset] = useFormValue<string | null>(value, defaultValue, null, onValueChange);
  const isLocked = disabled || readOnly;
  const setColor = (next: string | null) => !isLocked && setColorValue(next);
  const swatches = presets.map((preset) => (typeof preset === "string" ? { value: preset, label: preset } : preset));
  // "#1F2A44" と "#1f2a44" は同じ色
  const isSame = (other: string) => color?.toLowerCase() === other.toLowerCase();
  const isCustom = color !== null && !swatches.some((swatch) => isSame(swatch.value));
  const ring = (isOn: boolean) =>
    cn(
      "focus-ring relative flex size-8 items-center justify-center rounded-full transition-[box-shadow] duration-(--duration-fast) pointer-coarse:size-10",
      isLocked ? "cursor-default" : "cursor-pointer",
      isOn
        ? "shadow-[0_0_0_2px_var(--card),0_0_0_4px_var(--swatch)]"
        : "shadow-[inset_0_0_0_1px_var(--control-line)] hover:shadow-[0_0_0_2px_var(--card),0_0_0_3px_var(--muted-foreground)]",
    );
  const name = ariaLabel ?? (typeof label === "string" ? label : words.colorInput.label);
  return (
    <Field label={label} description={description} error={error} optional={optional} help={help} action={action}>
      <div
        role="radiogroup"
        aria-label={name}
        aria-disabled={disabled || undefined}
        aria-readonly={readOnly || undefined}
        className={cn(
          "relative flex flex-wrap items-center gap-3 rounded-md py-1",
          disabled && "opacity-50",
          Boolean(error) && "px-2 shadow-[inset_0_0_0_1.5px_var(--danger-ink)]",
        )}
      >
        {optional && (
          <button
            type="button"
            role="radio"
            aria-checked={color === null}
            aria-label={noneLabel}
            onClick={() => setColor(null)}
            style={{ "--swatch": "var(--muted-foreground)" } as CSSProperties}
            className={cn(ring(color === null), "bg-field")}
          >
            <span aria-hidden className="h-px w-5 -rotate-45 bg-muted-foreground" />
          </button>
        )}
        {swatches.map((swatch) => (
          <button
            key={swatch.value}
            type="button"
            role="radio"
            aria-checked={isSame(swatch.value)}
            aria-label={swatch.label}
            title={swatch.label}
            onClick={() => setColor(swatch.value)}
            style={{ "--swatch": swatch.value, background: swatch.value } as CSSProperties}
            className={ring(isSame(swatch.value))}
          />
        ))}
        {allowCustom && (
          <>
            <label
              title={customLabel}
              style={{ "--swatch": color ?? "transparent", background: isCustom ? color : undefined } as CSSProperties}
              className={cn(ring(isCustom), !isCustom && "bg-field text-muted-foreground")}
            >
              {!isCustom && <Pipette aria-hidden className="size-4" />}
              <input
                type="color"
                disabled={isLocked}
                aria-label={customLabel}
                value={parseHex(color ?? "") ?? "#888888"}
                onChange={(event) => setColor(event.target.value)}
                className="absolute inset-0 size-full cursor-[inherit] opacity-0"
              />
            </label>
            <HexField
              color={color}
              onPick={setColor}
              disabled={disabled}
              readOnly={readOnly}
              placeholder={optional ? noneLabel : "#7c3aed"}
            />
          </>
        )}
        {reset}
        <FormValue name={formName} values={[color ?? ""]} required={required} disabled={disabled} />
      </div>
    </Field>
  );
}
