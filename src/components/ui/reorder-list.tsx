import { ArrowDown, ArrowUp, X } from "lucide-react";
import type { ReactNode } from "react";
import { moveItem } from "../../lib/reorder";
import { useFlip } from "../../lib/use-flip";
import { useMessages } from "../../locale/use-messages";
import { IconButton } from "./icon-button";

interface ReorderListProps<Item> {
  /** 何の並びか（読み上げ用） */
  label: string;
  /** 並べる項目（いまの順） */
  items: readonly Item[];
  /** 項目を見分ける文字を返します */
  keyOf: (item: Item) => string;
  /** 項目の名前。操作の読み上げに使います */
  nameOf: (item: Item) => string;
  /** 1 行の中身。省くと、名前を出します */
  render?: (item: Item) => ReactNode;
  /** 並び順が変わったときに呼びます */
  onChange: (items: Item[]) => void;
  /** 渡すと、行を外す操作を出します */
  onRemove?: (item: Item) => void;
  /** 外す操作の呼び方（「削除」「解除」など） */
  removeLabel?: string;
  /** 項目がないときの文 */
  emptyText?: string;
}

/** 順番を、前後に動かして決める一覧です。表示の順・再生の順・優先の順などに使います */
export function ReorderList<Item>({
  label,
  items,
  keyOf,
  nameOf,
  render,
  onChange,
  onRemove,
  removeLabel = useMessages().reorderList.remove,
  emptyText = useMessages().reorderList.empty,
}: ReorderListProps<Item>) {
  const words = useMessages();
  const flip = useFlip(items.map(keyOf).join("\n"));
  if (items.length === 0) return <p className="py-3 text-muted-foreground text-sm">{emptyText}</p>;
  return (
    <ol aria-label={label} className="surface flex w-full flex-col divide-y p-px">
      {items.map((item, index) => {
        const name = nameOf(item);
        return (
          <li
            key={keyOf(item)}
            ref={flip(keyOf(item))}
            className="bg-card first:rounded-t-xl last:rounded-b-xl flex min-h-12 items-center gap-2 py-1 pr-1.5 pl-4"
          >
            <span aria-hidden className="w-6 shrink-0 text-muted-foreground text-xs tabular-nums">
              {index + 1}
            </span>
            <span title={name} className="touch-full min-w-0 flex-1 truncate text-sm">
              {render?.(item) ?? name}
            </span>
            <IconButton
              label={words.reorderList.before(name)}
              icon={<ArrowUp />}
              size="sm"
              disabled={index === 0}
              // 端に着いても、ボタンからフォーカスが外れないようにする
              focusableWhenDisabled
              onClick={() => onChange(moveItem(items, index, index - 1))}
            />
            <IconButton
              label={words.reorderList.after(name)}
              icon={<ArrowDown />}
              size="sm"
              disabled={index === items.length - 1}
              focusableWhenDisabled
              onClick={() => onChange(moveItem(items, index, index + 1))}
            />
            {onRemove && (
              <IconButton
                label={words.reorderList.removeOf(name, removeLabel)}
                icon={<X />}
                size="sm"
                onClick={() => onRemove(item)}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
