import { Input as Base } from "@base-ui/react/input";
import { cn } from "cn";
import { Eye, EyeOff } from "lucide-react";
import { type ComponentProps, type ReactNode, type Ref, useState } from "react";
import { useMessages } from "../../locale/use-messages";
import { useCharLimit } from "./char-count";
import { CONTROL_SIZES, type ControlSize } from "./choice-parts";
import { commitKeys } from "./commit-keys";
import { Field, type FieldTexts } from "./field";
import { useFormValue } from "./form-reset";
import { IconButton } from "./icon-button";

interface InputProps
  extends FieldTexts, Omit<ComponentProps<typeof Base>, "size" | "className" | "onValueChange" | "onCancel"> {
  onValueChange?: (value: string) => void;
  /** 欄の中の左に置くもの（アイコン・単位） */
  start?: ReactNode;
  /** 欄の中の右に置くもの（単位・IconButton） */
  end?: ReactNode;
  size?: ControlSize;
  /** 文字数の上限。欄の中に数を出し、超えても文字は消さずに、送れないようにします */
  limit?: number;
  /** 等幅の字にします（ID・パス・コードなど） */
  mono?: boolean;
  /** Ctrl（⌘）+Enter で呼びます。書いた内容を送るときに使います */
  onCommit?: () => void;
  /** Esc で呼びます。書くのをやめるときに使います。渡すと、外側のダイアログは閉じません */
  onCancel?: () => void;
}

/** 1 行の文字を入力します。type="password" には、表示を切り替えるボタンが付きます */
export function Input({
  label,
  description,
  error,
  optional,
  help,
  action,
  start,
  end,
  size = "md",
  onValueChange,
  type,
  limit,
  mono = false,
  onCommit,
  onCancel,
  onKeyDown,
  ref,
  ...props
}: InputProps) {
  const words = useMessages();
  // 文字はブラウザが戻す。値を持つアプリには、戻る値を知らせる
  const [first] = useState(() => String(props.defaultValue ?? props.value ?? ""));
  const [text, setText, reset] = useFormValue(
    props.value === undefined ? undefined : String(props.value),
    first,
    "",
    onValueChange,
  );
  const chars = useCharLimit<HTMLInputElement>(text, limit, ref as Ref<HTMLInputElement> | undefined);
  const [isRevealed, setIsRevealed] = useState(false);
  const isPassword = type === "password";
  // メール・URL・パスワードは、先頭を大文字にしたり、綴りを直したりしない
  const isLiteral = isPassword || type === "email" || type === "url";
  return (
    <Field label={label} description={description} error={error} optional={optional} help={help} action={action}>
      <span
        data-slot="control-line"
        className={cn("control control-well flex w-full min-w-0 items-center gap-2 px-3", CONTROL_SIZES[size])}
      >
        {reset}
        {start && <span className="flex shrink-0 text-muted-foreground [&_svg]:size-4">{start}</span>}
        <Base
          className={cn(
            "h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden",
            mono && "font-mono",
          )}
          ref={chars.ref}
          {...(chars.isOver && { "aria-invalid": true })}
          onValueChange={setText}
          onKeyDown={commitKeys({ onKeyDown, onCommit, onCancel })}
          type={isPassword && isRevealed ? "text" : type}
          {...(isLiteral && { autoCapitalize: "none", spellCheck: false })}
          {...props}
        />
        {chars.counter && <span className="shrink-0 text-muted-foreground text-xs">{chars.counter}</span>}
        {end && (
          <span className="-mr-1.5 flex shrink-0 items-center pr-1.5 text-muted-foreground has-[button]:pr-0">
            {end}
          </span>
        )}
        {isPassword && (
          <IconButton
            label={isRevealed ? words.input.hidePassword : words.input.showPassword}
            icon={isRevealed ? <EyeOff /> : <Eye />}
            size="sm"
            disabled={props.disabled}
            onClick={() => setIsRevealed(!isRevealed)}
          />
        )}
      </span>
    </Field>
  );
}
