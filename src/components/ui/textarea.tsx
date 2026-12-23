import { Field as Base } from "@base-ui/react/field";
import { cn } from "cn";
import { type ComponentProps, type ReactNode, useState } from "react";
import { useCharLimit } from "./char-count";
import { commitKeys } from "./commit-keys";
import { Field, type FieldTexts } from "./field";
import { useFormValue } from "./form-reset";
import { type TextMark, TextMarks } from "./text-marks";

interface TextareaProps
  extends
    FieldTexts,
    Omit<ComponentProps<"textarea">, "className" | "onChange" | "value" | "defaultValue" | "onCancel"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 等幅の字にします（コードや設定など） */
  mono?: boolean;
  /** 置いた場所の高さいっぱいに広げ、超えた分は中でスクロールします。高さの決まった場所に置きます */
  fill?: boolean;
  /** 欄の中の上に置くもの（添付した物・書き先の切り替え） */
  header?: ReactNode;
  /** 欄の中の下に置くもの（文字数・操作） */
  footer?: ReactNode;
  /** 目立たせる範囲。文字の位置（value の何文字目から何文字目の前まで）で渡します。宛名や参照の印に使います */
  marks?: readonly TextMark[];
  /** 文字数の上限。欄の中の下に数を出し、超えても文字は消さずに、送れないようにします */
  limit?: number;
  /** Ctrl（⌘）+Enter で呼びます。書いた内容を送るときに使います */
  onCommit?: () => void;
  /** Esc で呼びます。書くのをやめるときに使います。渡すと、外側のダイアログは閉じません */
  onCancel?: () => void;
}

/** 長い文を入力します。書いた量に合わせて伸び、画面の半分で止まって中がスクロールします。fill では場所の高さに合わせます */
export function Textarea({
  label,
  description,
  error,
  optional,
  help,
  action,
  onValueChange,
  mono = false,
  fill = false,
  header,
  footer,
  marks,
  rows = 3,
  limit,
  onCommit,
  onCancel,
  onKeyDown,
  ref,
  ...props
}: TextareaProps) {
  // 文字はブラウザが戻す。値を持つアプリには、戻る値を知らせる
  const [first] = useState(() => props.defaultValue ?? props.value ?? "");
  const [text, setText, reset] = useFormValue(props.value, first, "", onValueChange);
  const chars = useCharLimit<HTMLTextAreaElement>(text, limit, ref);
  const textStyle = cn(
    "w-full break-words px-3 py-2.5 leading-relaxed",
    mono ? "font-mono text-[0.8125rem]" : "text-sm",
    "pointer-coarse:text-base",
    // スクロールバーが出ても、2 つの層の折り返しをそろえる
    marks && "[scrollbar-gutter:stable]",
  );
  return (
    <Field
      label={label}
      description={description}
      error={error}
      optional={optional}
      help={help}
      action={action}
      fill={fill}
    >
      <span className={cn("control control-well flex w-full min-w-0 flex-col", fill && "h-full min-h-0 flex-1")}>
        {reset}
        {header && (
          <span className="flex flex-wrap items-center gap-1.5 px-3 pt-2.5 text-muted-foreground text-xs">
            {header}
          </span>
        )}
        <span className={cn("relative flex w-full min-w-0 flex-col overflow-hidden", fill && "min-h-0 flex-1")}>
          {marks && <TextMarks area={chars.ref} text={text} marks={marks} className={textStyle} />}
          <Base.Control
            render={<textarea ref={chars.ref} rows={rows} onKeyDown={commitKeys({ onKeyDown, onCommit, onCancel })} />}
            {...(chars.isOver && { "aria-invalid": true })}
            onValueChange={setText}
            className={cn(
              "relative resize-none bg-transparent outline-none placeholder:text-muted-foreground",
              textStyle,
              fill ? "min-h-0 flex-1" : "field-sizing-content max-h-[50dvh]",
            )}
            // 中身に合わせて伸びる欄には rows が効かないので、最初の高さを行数から出す
            style={fill ? undefined : { minHeight: `calc(${rows} * 1lh + 1.25rem)` }}
            {...(props as ComponentProps<typeof Base.Control>)}
          />
        </span>
        {(footer || chars.counter) && (
          <span className="flex min-h-9 items-center gap-2 px-3 pb-1.5 text-muted-foreground text-xs">
            {footer}
            {chars.counter && <span className="ml-auto">{chars.counter}</span>}
          </span>
        )}
      </span>
    </Field>
  );
}
