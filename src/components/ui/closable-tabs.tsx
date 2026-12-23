import { Tabs as Base } from "@base-ui/react/tabs";
import { cn } from "cn";
import { ChevronDown, Plus, X } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { fitItems } from "../../lib/fit-items";
import { nextSelected } from "../../lib/next-selected";
import { useElementWidth } from "../../lib/use-element-width";
import { useValue } from "../../lib/use-value";
import { unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import { Menu } from "./menu";

export interface ClosableTab {
  /** タブを見分ける id */
  id: string;
  /** タブの名前 */
  label: string;
  /** 保存していない変更があるか */
  dirty?: boolean;
  /** 中のエラーの数 */
  errors?: number;
  /** 閉じられないタブ（概要など、いつも出しておくもの） */
  fixed?: boolean;
  /** このタブの中身。切り替えても残るので、書きかけやスクロールの位置は消えません */
  content: ReactNode;
}

interface ClosableTabsProps {
  /** 開いているもの */
  items: readonly ClosableTab[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 渡すと、閉じるボタンを出します。保存していない変更の確認は、アプリで出します */
  onClose?: (id: string) => void;
  /** 渡すと、末尾に追加のボタンを出します */
  onAdd?: () => void;
  /** 入りきらないタブを開くボタンの名前。数の前に出します */
  moreLabel?: string;
  /** 追加の操作の名前 */
  addLabel?: string;
  /** 何のタブの一覧か（読み上げ用） */
  label?: string;
  /** 保存していない印の呼び方（読み上げ用） */
  dirtyLabel?: string;
  /** エラーの数の呼び方（読み上げ用） */
  errorLabel?: string;
  /** タブが 1 つもないときに出すもの */
  empty?: ReactNode;
  /** 置いた場所の高さいっぱいに広げ、中身だけをスクロールします */
  fill?: boolean;
}

/** 残りを開くボタンと、追加のボタンの幅（px）。タブの間は gap-1.5 */
const MORE = 104;
const ADD = 40;
const GAP = 6;

/**
 * 開いたものを行き来し、閉じられるタブです。保存していない変更とエラーを、開かなくても見分けられます。
 * 入りきらない分は横に送らせず、「ほか」のボタンから一覧で選びます
 */
export function ClosableTabs({
  items,
  value,
  defaultValue,
  onValueChange,
  onClose,
  onAdd,
  moreLabel = useMessages().closableTabs.more,
  addLabel = useMessages().closableTabs.add,
  label = useMessages().closableTabs.label,
  dirtyLabel = useMessages().closableTabs.dirty,
  errorLabel = useMessages().closableTabs.error,
  empty,
  fill = false,
}: ClosableTabsProps) {
  const words = useMessages();
  const [now, setNow] = useValue(value, defaultValue ?? items[0]?.id ?? "", onValueChange);
  const ids = items.map((item) => item.id);
  const before = useRef(ids);
  const [rowRef, room] = useElementWidth<HTMLDivElement>();
  // 1 つずつの幅。見えない所に全部を並べて測るので、隠したタブの幅も分かる
  const [widths, setWidths] = useState<readonly number[]>([]);
  const measureRef = useCallback((element: HTMLElement | null) => {
    if (!element) return;
    const measure = () => {
      const next = [...element.children].map((child) => (child as HTMLElement).offsetWidth);
      setWidths((old) => (old.join() === next.join() ? old : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const current = items.findIndex((item) => item.id === now);
  const shown =
    room === 0 || widths.length !== items.length
      ? items.map((_, index) => index)
      : fitItems(widths, room - (onAdd ? ADD : 0), GAP, MORE, current);
  const rest = items.filter((_, index) => !shown.includes(index));
  // 閉じるのはアプリが決める（確認してやめることもある）ので、並びから消えたのを見てから隣を選ぶ
  useEffect(() => {
    const next = nextSelected(before.current, now, ids);
    before.current = ids;
    if (next !== undefined && next !== now) setNow(next);
  });
  const name = (item: ClosableTab) => (
    <>
      <span className="truncate" title={item.label}>
        {item.label}
      </span>
      {item.dirty && (
        <span data-tone="warning" role="img" aria-label={dirtyLabel} className="size-2 shrink-0 rounded-full bg-tone" />
      )}
      {!!item.errors && (
        <span data-tone="danger" className="tone-tile shrink-0 rounded-sm px-1 text-xs tabular-nums">
          <span className="sr-only">{errorLabel} </span>
          {item.errors}
          <span className="sr-only"> {unitFor(words.closableTabs.unit, item.errors)}</span>
        </span>
      )}
    </>
  );
  return (
    <Base.Root
      value={now}
      onValueChange={(next: string) => setNow(next)}
      className={cn("flex w-full min-w-0 flex-col", fill && "h-full min-h-0")}
    >
      <div ref={rowRef} className="relative flex items-center gap-1.5 border-b pb-2">
        <span aria-hidden className="pointer-events-none invisible absolute h-0 max-w-full overflow-hidden">
          <span ref={measureRef} className="flex w-max">
            {items.map((item) => (
              <span
                key={item.id}
                className={cn(
                  "flex max-w-60 shrink-0 items-center gap-2 pl-3 font-bold text-sm",
                  onClose && !item.fixed ? "pr-10.5" : "pr-3",
                )}
              >
                {name(item)}
              </span>
            ))}
          </span>
        </span>
        <Base.List aria-label={label} className="flex min-w-0 gap-1.5">
          {shown.map((index) => {
            const item = items[index];
            return (
              <span
                key={item.id}
                data-tone="primary"
                className={cn(
                  "flex min-w-0 max-w-60 items-center rounded-md transition-[background-color,box-shadow] duration-(--duration-fast)",
                  item.id === now ? "tone-picked" : "bg-field shadow-[inset_0_0_0_1px_var(--border)] hover:bg-hover-2",
                )}
              >
                <Base.Tab
                  value={item.id}
                  onKeyDown={(event) => {
                    if (event.key === "Delete" && !item.fixed) onClose?.(item.id);
                  }}
                  className={cn(
                    "focus-ring -outline-offset-2! flex h-9 min-w-0 cursor-pointer select-none items-center gap-2 rounded-md pl-3 text-muted-foreground text-sm data-active:font-bold data-active:text-foreground pointer-coarse:h-11",
                    (!onClose || item.fixed) && "pr-3",
                  )}
                >
                  {name(item)}
                </Base.Tab>
                {onClose && !item.fixed && (
                  <span className="flex px-0.5">
                    {/* キーでは、タブの上の Delete で閉じる */}
                    <IconButton
                      label={words.closableTabs.close(item.label)}
                      icon={<X />}
                      size="sm"
                      tabIndex={-1}
                      onClick={() => onClose(item.id)}
                    />
                  </span>
                )}
              </span>
            );
          })}
        </Base.List>
        {rest.length > 0 && (
          <Menu
            align="end"
            items={rest.map((item) => ({
              label: item.label,
              meta: item.errors
                ? words.closableTabs.errors(errorLabel, item.errors, unitFor(words.closableTabs.unit, item.errors))
                : item.dirty
                  ? dirtyLabel
                  : undefined,
              onSelect: () => setNow(item.id),
            }))}
            trigger={
              <Button variant="ghost" size="sm">
                {moreLabel}
                <span className="count-chip">{rest.length}</span>
                {/* 開かなくても、直す所が隠れていると分かるようにする */}
                {rest.some((item) => item.errors) && (
                  <span data-tone="danger" role="img" aria-label={errorLabel} className="size-2 rounded-full bg-tone" />
                )}
                <ChevronDown aria-hidden />
              </Button>
            }
          />
        )}
        {onAdd && <IconButton label={addLabel} icon={<Plus />} size="sm" onClick={onAdd} />}
      </div>
      {items.map((item) => (
        <Base.Panel
          key={item.id}
          value={item.id}
          keepMounted
          className={cn(
            "focus-ring min-w-0 rounded-md pt-4 data-hidden:hidden",
            fill && "min-h-0 flex-1 overflow-auto",
          )}
        >
          {item.content}
        </Base.Panel>
      ))}
      {items.length === 0 && empty}
    </Base.Root>
  );
}
