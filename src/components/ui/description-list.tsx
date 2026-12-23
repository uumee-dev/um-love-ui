import { cn } from "cn";
import type { ReactNode } from "react";
import { useMessages } from "../../locale/use-messages";
import { CopyButton } from "./copy-button";

export interface DescriptionItem {
  /** 項目の名前。並びの中で重ねません */
  label: string;
  /** 値。ないときは、emptyText を出します */
  value?: ReactNode;
  /** 渡すと、値の横にこの文をコピーするボタンを出します */
  copy?: string;
  /** 値の横の操作（編集の IconButton など） */
  action?: ReactNode;
  /** 複数列のときに、1 行すべてを使います（長い値の項目） */
  wide?: boolean;
}

interface DescriptionListProps {
  /** 並べる項目 */
  items: readonly DescriptionItem[];
  /** 列の数の上限。置いた場所が狭いと、自動で減ります */
  columns?: 1 | 2 | 3 | 4;
  /** 値がない項目に出す文 */
  emptyText?: string;
}

/** 項目名と値の並びです。詳細の画面で、1 件の内容を読むときに使います */
export function DescriptionList({
  items,
  columns = 1,
  emptyText = useMessages().descriptionList.empty,
}: DescriptionListProps) {
  const words = useMessages();
  const isSingle = columns === 1;
  return (
    <div className="@container w-full min-w-0">
      <dl
        className={cn("w-full", !isSingle && "grid gap-x-6")}
        style={
          isSingle
            ? undefined
            : {
                // 1 列の幅を「13rem か、上限の列数で割った幅」の大きい方にすると、列は上限を超えない
                gridTemplateColumns: `repeat(auto-fill, minmax(max(min(100%, 13rem), calc((100% - ${(columns - 1) * 1.5}rem) / ${columns})), 1fr))`,
              }
        }
      >
        {items.map((item) => {
          const isEmpty = item.value === undefined || item.value === null || item.value === "";
          return (
            <div
              key={item.label}
              className={cn(
                "min-w-0 border-b py-2.5",
                isSingle && "@md:flex @md:items-start @md:gap-4 last:border-b-0",
                !isSingle && item.wide && "col-span-full",
              )}
            >
              <dt
                className={cn(
                  "text-muted-foreground text-xs leading-5 wrap-anywhere",
                  isSingle && "@md:w-40 @md:shrink-0 @md:py-1",
                )}
              >
                {item.label}
              </dt>
              <dd className="flex min-w-0 flex-1 items-start gap-2 text-sm">
                <span className={cn("min-w-0 flex-1 py-1 leading-5 wrap-anywhere", isEmpty && "text-muted-foreground")}>
                  {isEmpty ? emptyText : item.value}
                </span>
                {(item.copy !== undefined || item.action) && (
                  <span className="-my-0.5 flex shrink-0 items-center">
                    {item.copy !== undefined && (
                      <CopyButton text={item.copy} label={words.descriptionList.copy(item.label)} />
                    )}
                    {item.action}
                  </span>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
