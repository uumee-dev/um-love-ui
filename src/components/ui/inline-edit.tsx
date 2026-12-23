import { cn } from "cn";
import { Check, Pencil, X } from "lucide-react";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { isImeComposing } from "../../lib/ime";
import { useMessages } from "../../locale/use-messages";
import { countChars } from "./char-count";
import { IconButton } from "./icon-button";
import { Input } from "./input";
import { Spinner } from "./spinner";

const NAME = { sm: "", md: "font-bold text-base", lg: "font-bold text-xl" };

interface InlineEditProps {
  value: string;
  /**
   * 新しい値に決めたときの動き。前と同じときは呼びません。空は、optional のときだけ呼びます。
   * Promise を返すと、終わるまで保存中にし、失敗したら書いた値を残してその理由を出します
   */
  onSave: (value: string) => unknown;
  /** 何の値か（「部屋の名前」「内線番号」など） */
  label: string;
  /** 値がないときに出す文 */
  placeholder?: string;
  /** 文字数の上限。超えても文字は消さずに、決められないようにします */
  limit?: number;
  /** sm は、DescriptionList の値など、まわりの文と同じ太さと行の高さで出すとき */
  size?: "sm" | "md" | "lg";
  /** 空にできます（備考や内線番号のように、なくてもよい値） */
  optional?: boolean;
  disabled?: boolean;
  /** 書きかけの値があるかが変わったときに呼びます。前と同じ値と、使えない空は、書きかけに数えません */
  onDirtyChange?: (isDirty: boolean) => void;
  /** 渡すと、値をクリックしたときに呼び、変えるのは鉛筆のボタンだけになります。値のクリックで開閉や選択をするときに使います */
  onValueClick?: () => void;
}

/** 1 行の値をその場で変えます。値をクリックすると入力欄に変わり、ほかの所へ移ると決まります */
export function InlineEdit({
  value,
  onSave,
  label,
  placeholder = useMessages().inlineEdit.placeholder,
  limit,
  size = "md",
  optional = false,
  disabled = false,
  onDirtyChange,
  onValueClick,
}: InlineEditProps) {
  const words = useMessages();
  const [draft, setDraft] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [problem, setProblem] = useState<string>();
  const busy = useRef(false);
  const restores = useRef(false);
  const close = () => {
    setDraft(null);
    setProblem(undefined);
  };
  const isBlocked =
    draft === null || (!optional && draft.trim() === "") || (limit !== undefined && countChars(draft.trim()) > limit);
  const isDirty = draft !== null && draft.trim() !== value && (optional || draft.trim() !== "");
  const notify = useRef(onDirtyChange);
  useEffect(() => {
    notify.current = onDirtyChange;
  });
  useEffect(() => {
    if (!isDirty) return;
    notify.current?.(true);
    // 決めた・やめた・外れたときに、書きかけがなくなったことを知らせる
    return () => notify.current?.(false);
  }, [isDirty]);
  const save = async () => {
    const next = draft?.trim();
    if (busy.current || next === undefined) return;
    if (next === value || (next === "" && !optional)) return close();
    if (isBlocked) return;
    busy.current = true;
    setProblem(undefined);
    try {
      const result = onSave(next);
      if (result instanceof Promise) {
        setIsSaving(true);
        await result;
      }
      close();
    } catch (error) {
      setProblem(error instanceof Error && error.message ? error.message : words.notSaved);
    } finally {
      busy.current = false;
      setIsSaving(false);
    }
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (isImeComposing(event.nativeEvent)) return;
    if (event.key === "Enter") {
      // <form> の中に置いても、名前を決めただけでフォームは送らない
      event.preventDefault();
      restores.current = true;
      void save();
    }
    if (event.key === "Escape") {
      event.stopPropagation();
      if (busy.current) return;
      restores.current = true;
      close();
    }
  };
  const name = (
    <span className={cn("min-w-0 truncate", NAME[size], value === "" && "font-normal text-muted-foreground")}>
      {value || placeholder}
    </span>
  );
  /** キーで決めたあとは、名前にフォーカスを戻す */
  const restore = (node: HTMLButtonElement | null) => {
    if (!node || !restores.current) return;
    restores.current = false;
    node.focus();
  };
  if (draft === null && onValueClick)
    return (
      <span className="flex min-w-0 max-w-full items-center gap-1">
        <button
          type="button"
          title={value || undefined}
          onClick={onValueClick}
          className={cn(
            "focus-ring flex min-w-0 cursor-pointer items-center rounded-md",
            size === "sm" ? "h-5" : "h-10",
          )}
        >
          {name}
        </button>
        <IconButton
          ref={restore}
          size="sm"
          label={words.inlineEdit.edit(label, value || placeholder)}
          icon={<Pencil />}
          disabled={disabled}
          onClick={() => setDraft(value)}
        />
      </span>
    );
  if (draft === null)
    return (
      <button
        type="button"
        ref={restore}
        title={value || undefined}
        aria-label={words.inlineEdit.edit(label, value || placeholder)}
        disabled={disabled}
        onClick={() => setDraft(value)}
        className={cn(
          "focus-ring group/edit -mx-1.5 flex min-w-0 max-w-full items-center gap-2 rounded-md px-1.5 text-left enabled:cursor-text enabled:hover:bg-hover-2 disabled:opacity-60",
          size === "sm" ? "h-5" : "h-10",
        )}
      >
        {name}
        {!disabled && (
          <Pencil aria-hidden className="size-3.5 shrink-0 text-muted-foreground group-hover/edit:text-foreground" />
        )}
      </button>
    );
  return (
    <span
      role="group"
      aria-label={words.inlineEdit.editing(label)}
      className="flex w-full min-w-0 max-w-md flex-col gap-1"
      // ボタンのクリックで入力欄から離れたことにしない
      onMouseDown={(event) => (event.target as HTMLElement).closest("button") && event.preventDefault()}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) void save();
      }}
    >
      <span className={cn("flex min-w-0 items-center gap-1", size === "sm" ? "-my-1.5 h-8" : "h-10")}>
        <Input
          size={size === "sm" ? "sm" : "md"}
          autoFocus
          aria-label={label}
          value={draft}
          limit={limit}
          readOnly={isSaving}
          onValueChange={setDraft}
          onKeyDown={onKeyDown}
          onFocus={(event) => event.currentTarget.select()}
        />
        {isSaving ? (
          <span
            role="status"
            className="flex items-center gap-1.5 whitespace-nowrap px-1 text-muted-foreground text-xs"
          >
            <Spinner />
            {words.inlineEdit.saving}
          </span>
        ) : (
          <>
            <IconButton
              label={words.inlineEdit.submit}
              icon={<Check />}
              size={size === "sm" ? "sm" : "md"}
              disabled={isBlocked}
              onClick={() => void save()}
            />
            <IconButton
              label={words.inlineEdit.cancel}
              icon={<X />}
              size={size === "sm" ? "sm" : "md"}
              onClick={close}
            />
          </>
        )}
      </span>
      {problem && (
        <span role="alert" className="text-danger-ink text-xs">
          {problem}
        </span>
      )}
    </span>
  );
}
