import type { ReactNode } from "react";
import type { Messages } from "../../locale/ja";
import { type Unit, unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";

interface SelectionBarProps {
  /** 選んでいる件数。0 のときは出しません */
  count: number;
  /** 件数の単位（「枚」「人」など） */
  unit?: Unit;
  /** 選んでいるもののうち、絞り込みやページの切り替えで表示の外にある件数 */
  hidden?: number;
  /** 表示中の件数。onSelectAll と一緒に渡すと、まだ選んでいないものがある間、すべてを選ぶ操作を出します */
  total?: number;
  /** 表示中のものをすべて選ぶ操作 */
  onSelectAll?: () => void;
  /** 選択を解除する操作 */
  onClear: () => void;
  /** 選んでいるものにまとめて行う操作（Button） */
  children?: ReactNode;
  /** 文（clear・selectAll はボタン、selected・hidden は件数の後ろ） */
  labels?: Partial<Messages["selectionBar"]["labels"]>;
}

/**
 * 複数を選んでいる間だけ、画面の下に浮くバーです。件数・まとめて行う操作・選択の解除を並べます。
 * 一覧のすぐ後ろに置くと、長い一覧の途中では下の端に残り、最後まで送ると一覧の下に収まります
 */
export function SelectionBar({
  count,
  unit = useMessages().unit,
  hidden = 0,
  total,
  onSelectAll,
  onClear,
  children,
  labels,
}: SelectionBarProps) {
  const words = useMessages();
  const text = { ...words.selectionBar.labels, ...labels };
  if (count === 0) return null;
  const hasMore = total !== undefined && count - hidden < total;
  return (
    <div
      role="region"
      aria-label={words.selectionBar.label}
      data-toast-avoid=""
      className="surface-float sticky bottom-4 z-20 my-2 ml-[calc((100%-var(--covered,0px)-min(42rem,100%-1rem-var(--covered,0px)))/2)] flex w-[min(42rem,100%-1rem-var(--covered,0px))] animate-[fade-up_var(--duration-base)_var(--ease-out-strong)_both] flex-wrap items-center gap-2 py-2.5 pr-2.5 pl-5"
    >
      <span aria-live="polite" className="mr-auto text-sm tabular-nums">
        <b>{count}</b> {unitFor(unit, count)}
        {text.selected}
        {hidden > 0 && (
          <span className="pl-2 text-muted-foreground text-xs">
            {words.selectionBar.hidden(hidden, unitFor(unit, hidden), text.hidden)}
          </span>
        )}
      </span>
      {hasMore && onSelectAll && (
        <Button variant="ghost" size="sm" onClick={onSelectAll}>
          {words.selectionBar.selectAll(total, unitFor(unit, total), text.selectAll)}
        </Button>
      )}
      <Button variant="ghost" size="sm" onClick={onClear}>
        {text.clear}
      </Button>
      {children}
    </div>
  );
}
