import { cn } from "cn";
import { Square } from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { isImeComposing } from "../../lib/ime";
import type { Option } from "../../lib/option";
import type { StatusTone, Tone } from "../../lib/tone";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { OptionBody } from "./choice-parts";
import { type TextMark, TextMarks } from "./text-marks";

/** 書いている途中に、入力欄の上へ開く候補 */
export interface ComposerMenu {
  /** 何の候補か（読み上げに使います） */
  label: string;
  /** 候補。書いた文字での絞り込みは、呼び出し側で行います */
  options: readonly Option[];
  /** 候補を選んだときに、その value を渡して呼びます。文への差し込みは、呼び出し側で行います */
  onSelect: (value: string) => void;
  /** 選ばずに閉じる操作をしたときに呼びます */
  onClose: () => void;
  /** 当てはまる候補がないときの文 */
  empty?: ReactNode;
}

interface ComposerProps {
  value: string;
  onValueChange: (value: string) => void;
  /** 送る操作をしたときに呼びます。空白だけのときは呼びません（allowEmpty を除く） */
  onSubmit: (value: string) => void;
  /** 入力欄の名前（読み上げ用） */
  label?: string;
  /** 何も書いていないときに出す文 */
  placeholder?: string;
  /** 送るボタンの名前（「コメントする」「返信する」など） */
  submitLabel?: string;
  /** Enter で送るか、Ctrl（⌘）+ Enter で送るか */
  submitKey?: "enter" | "mod-enter";
  /** 送った内容を処理している間か。onStop を渡すと、送るボタンの場所に中止の操作を出します */
  pending?: boolean;
  /** 処理を途中でやめる操作 */
  onStop?: () => void;
  /** 中止の操作の名前 */
  stopLabel?: string;
  /** 送れない理由。渡すと送るボタンが無効になり、理由を出します */
  disabledReason?: string;
  /** 本文が空でも送れるようにします（添付だけを送るとき） */
  allowEmpty?: boolean;
  /** 入力欄の上に置くもの。宛先や公開範囲の切り替えに使います */
  header?: ReactNode;
  /** 本文の下に並べる、添付するもの（ListItem など） */
  attachments?: ReactNode;
  /** 送るボタンの左に置く操作（添付・定型文） */
  tools?: ReactNode;
  /** 入力欄に敷く色。社内だけのメモなど、送り先の違いを取り違えないようにします */
  tone?: Tone | StatusTone;
  /**
   * stacked は、操作を本文の下の段に置きます。inline は、送るボタンと tools を本文の右に置き、1 行の高さから始めます。
   * 幅が足りないときは、操作が下の段に移ります
   */
  layout?: "stacked" | "inline";
  /** 何行分の高さから始めるか。省くと、stacked は 2 行、inline は 1 行です */
  rows?: number;
  /** 伸びる高さの上限（行数）。超えた分は、中でスクロールします */
  maxRows?: number;
  /** 目立たせる範囲。文字の位置（value の何文字目から何文字目の前まで）で渡します */
  marks?: readonly TextMark[];
  /** 書いている途中に開く候補（宛名・定型文など）。渡している間、入力欄の上に出します。入力欄のフォーカスは動きません */
  menu?: ComposerMenu;
  /** 入力欄の要素を受け取ります */
  inputRef?: Ref<HTMLTextAreaElement>;
}

/** 入力欄の上に開く候補。フォーカスは入力欄に残し、選んでいる行だけを動かす */
function Suggestions({
  id,
  menu,
  active,
  onActive,
}: {
  id: string;
  menu: ComposerMenu;
  active: number;
  onActive: (index: number) => void;
}) {
  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);
  return (
    <div className="surface-float absolute inset-x-0 bottom-full z-10 mb-1.5 animate-[fade-up_var(--duration-base)_var(--ease-out-strong)_both]">
      {menu.options.length === 0 ? (
        <p role="status" className="px-4 py-3 text-muted-foreground text-sm">
          {menu.empty}
        </p>
      ) : (
        <div ref={list} id={id} role="listbox" aria-label={menu.label} className="max-h-72 overflow-y-auto p-1.5">
          {menu.options.map((option, index) => (
            // oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- フォーカスは入力欄にあり、キーは入力欄で受ける
            <div
              key={option.value}
              id={`${id}-${index}`}
              role="option"
              tabIndex={-1}
              aria-selected={index === active}
              data-highlighted={index === active ? "" : undefined}
              className="row"
              // クリックしても、書いている位置を失わない
              onMouseDown={(event) => event.preventDefault()}
              onPointerMove={() => onActive(index)}
              onClick={() => menu.onSelect(option.value)}
            >
              <OptionBody option={option} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** 文を書いて送る欄です。書いた量に合わせて伸び、日本語の変換を確定する Enter では送りません */
export function Composer({
  value,
  onValueChange,
  onSubmit,
  label = useMessages().composer.label,
  placeholder = useMessages().composer.placeholder,
  submitLabel = useMessages().composer.submit,
  submitKey = "mod-enter",
  pending = false,
  onStop,
  stopLabel = useMessages().composer.stop,
  disabledReason,
  allowEmpty = false,
  header,
  attachments,
  tools,
  tone,
  layout = "stacked",
  rows = layout === "inline" ? 1 : 2,
  maxRows = 10,
  marks,
  menu,
  inputRef,
}: ComposerProps) {
  const area = useRef<HTMLTextAreaElement>(null);
  useImperativeHandle(inputRef, () => area.current as HTMLTextAreaElement, []);
  const menuId = useId();
  // 候補の中身が変わったら、先頭から選び直す
  const menuKey = menu?.options.map((option) => option.value).join("\n");
  const [picked, setPicked] = useState({ key: menuKey, index: 0 });
  const active = picked.key === menuKey ? picked.index : 0;
  const setActive = (index: number) => setPicked({ key: menuKey, index });
  const canSubmit = (allowEmpty || value.trim() !== "") && !pending && disabledReason === undefined;
  const submit = () => canSubmit && onSubmit(value);
  /** 候補を開いている間の操作。使ったら true */
  const onMenuKey = (event: KeyboardEvent) => {
    if (!menu || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return false;
    const count = menu.options.length;
    if (event.key === "Escape") menu.onClose();
    else if (count === 0) return false;
    else if (event.key === "ArrowDown") setActive((active + 1) % count);
    else if (event.key === "ArrowUp") setActive((active - 1 + count) % count);
    else if (event.key === "Enter" || event.key === "Tab") menu.onSelect(menu.options[active].value);
    else return false;
    return true;
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (isImeComposing(event.nativeEvent)) return;
    if (onMenuKey(event)) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (event.key !== "Enter") return;
    const isModified = event.ctrlKey || event.metaKey;
    if (submitKey === "enter" ? event.shiftKey : !isModified) return;
    event.preventDefault();
    submit();
  };
  const isInline = layout === "inline";
  const textStyle = cn(
    "block w-full break-words px-3 text-sm leading-relaxed pointer-coarse:text-base",
    // 1 行のとき、右のボタンと高さの中央がそろう余白にする
    isInline ? "py-3" : "pt-2.5 pb-1",
    marks && "[scrollbar-gutter:stable]",
  );
  const padding = isInline ? "1.5rem" : "0.875rem";
  const hasOptions = menu !== undefined && menu.options.length > 0;
  return (
    <div
      data-toast-avoid=""
      data-tone={tone}
      className={cn(
        "control control-well relative w-full min-w-0",
        tone && "bg-[color-mix(in_oklab,var(--tone)_10%,var(--card))]!",
      )}
    >
      {menu && <Suggestions id={menuId} menu={menu} active={active} onActive={setActive} />}
      {header && <div className="flex flex-wrap items-center gap-2 px-2 pt-2">{header}</div>}
      <div className={isInline ? "flex flex-wrap items-end" : "contents"}>
        {/* 1 段に収まる間は、本文が余りの幅をほとんど取る。収まらなければ、操作だけが次の段に移る */}
        <span className={cn("relative block overflow-hidden", isInline && "min-w-0 grow-999 basis-48")}>
          {marks && <TextMarks area={area} text={value} marks={marks} className={textStyle} />}
          <textarea
            ref={area}
            aria-label={label}
            aria-autocomplete={menu && "list"}
            aria-controls={hasOptions ? menuId : undefined}
            aria-activedescendant={hasOptions ? `${menuId}-${active}` : undefined}
            rows={rows}
            value={value}
            placeholder={placeholder}
            onChange={(event) => onValueChange(event.target.value)}
            onKeyDown={onKeyDown}
            className={cn(
              "field-sizing-content relative resize-none bg-transparent outline-none placeholder:text-muted-foreground",
              textStyle,
            )}
            // 中身に合わせて伸びる欄には rows が効かないので、高さを行数から出す
            style={{ minHeight: `calc(${rows} * 1lh + ${padding})`, maxHeight: `calc(${maxRows} * 1lh + ${padding})` }}
          />
        </span>
        {attachments && (
          <div className={cn("flex flex-col gap-1 px-2 pb-1", isInline && "order-first w-full pt-2")}>
            {attachments}
          </div>
        )}
        <div className={cn("flex items-end gap-1 px-2 pb-2", isInline && "max-w-full grow pointer-coarse:pb-1.25")}>
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
            {tools}
            {disabledReason && <span className="px-1 text-muted-foreground text-xs">{disabledReason}</span>}
          </div>
          {pending && onStop ? (
            <Button size="sm" icon={<Square className="fill-current" />} onClick={onStop}>
              {stopLabel}
            </Button>
          ) : (
            // 送れない間は塗らない（塗りのまま薄くすると、濁った色に見える）。枠と地は残す（字だけにすると、文に見える）
            <Button
              size="sm"
              variant={canSubmit ? "solid" : "outline"}
              disabled={!canSubmit}
              loading={pending}
              onClick={submit}
            >
              {submitLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
