import { cn } from "cn";
import { RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { useMessages } from "../../locale/use-messages";
import { IconButton } from "./icon-button";
import { Skeleton } from "./skeleton";

/** 候補 1 件。名前と入る文が同じなら、文字だけでも渡せます */
export interface Suggestion {
  /** ボタンに出す名前 */
  label: string;
  /** 選んだときに渡す文。省くと label です */
  value?: string;
  /** 名前の左に出すアイコン */
  icon?: ReactNode;
}

interface SuggestionListProps {
  /** 並べる候補 */
  items: readonly (string | Suggestion)[];
  /** 候補を選んだときに呼びます。すぐには実行せず、入力欄に入れると、直してから使えます */
  onSelect: (value: string) => void;
  /** 候補の左に出す見出し（「よく使う検索」など） */
  heading?: ReactNode;
  /** 候補の一覧の名前（読み上げ用） */
  label?: string;
  /** 入りきらない候補を、横に送らず折り返します */
  wrap?: boolean;
  /** 違う候補に入れ替える操作 */
  onRefresh?: () => void;
  /** 入れ替えの操作の名前 */
  refreshLabel?: string;
  /** 候補を用意している間か */
  loading?: boolean;
}

/** 入力欄に入れる候補（定型文・よく使う検索語・絞り込みの条件）を並べます */
export function SuggestionList({
  items,
  onSelect,
  heading,
  label = useMessages().suggestionList.label,
  wrap = false,
  onRefresh,
  refreshLabel = useMessages().suggestionList.refresh,
  loading = false,
}: SuggestionListProps) {
  return (
    <div className="flex w-full min-w-0 items-center gap-2">
      {heading && <span className="shrink-0 text-muted-foreground text-xs">{heading}</span>}
      <ul
        aria-label={label}
        aria-busy={loading}
        className={cn(
          "flex min-h-9 min-w-0 flex-1 gap-2",
          wrap ? "flex-wrap" : "overflow-x-auto [scrollbar-width:none]",
        )}
      >
        {loading
          ? [0, 1, 2].map((index) => <Skeleton key={index} shape="circle" width="9rem" height="2.25rem" />)
          : items.map((entry) => {
              const item: Suggestion = typeof entry === "string" ? { label: entry } : entry;
              return (
                <li key={item.value ?? item.label} className="min-w-0 max-w-80 shrink-0">
                  <button
                    type="button"
                    title={item.value ?? item.label}
                    onClick={() => onSelect(item.value ?? item.label)}
                    className="surface focus-ring flex h-9 w-full items-center gap-2 rounded-full! px-4 text-sm transition-[background-color] duration-(--duration-fast) -outline-offset-2! hover:bg-field [&_svg]:size-4 [&_svg]:shrink-0"
                  >
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </button>
                </li>
              );
            })}
      </ul>
      {onRefresh && <IconButton label={refreshLabel} icon={<RefreshCw />} disabled={loading} onClick={onRefresh} />}
    </div>
  );
}
