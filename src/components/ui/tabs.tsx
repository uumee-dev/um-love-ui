import { Tabs as Base } from "@base-ui/react/tabs";
import { cn } from "cn";
import { ChevronDown } from "lucide-react";
import { type ReactNode, useCallback, useState } from "react";
import { useElementWidth } from "../../lib/use-element-width";
import { useValue } from "../../lib/use-value";
import { unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { Menu } from "./menu";

interface TabItem {
  /** 項目を見分ける値 */
  value: string;
  /** タブの名前 */
  label: string;
  /** 名前の左に出すアイコン */
  icon?: ReactNode;
  /** 名前に添える件数 */
  count?: number;
  /** 名前の後ろに添える印（未入力の警告・Badge など）。読み上げにも名前を付けます */
  mark?: ReactNode;
  /** 選んだときに出す中身。省くと、下の中身は利用側が value で出し分けます（一覧の状態の切り替えなど） */
  content?: ReactNode;
  /** この中身だけ、ほかのタブを選んでいる間も残すかを決めます。省くと、Tabs の keepMounted に従います */
  keepMounted?: boolean;
  disabled?: boolean;
}

interface TabsProps {
  /** タブの一覧 */
  items: readonly TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 何の中身を切り替えるか（読み上げ用） */
  label?: string;
  /** タブの並びの右に置く操作（追加・翻訳など）。入りきらないときは、下に回ります */
  actions?: ReactNode;
  /** ほかのタブを選んでいる間も、中身を残します。書きかけの入力や、スクロールの位置を保つときに使います */
  keepMounted?: boolean;
  /** 置いた場所の高さいっぱいに広げ、中身の中だけでスクロールさせます。中身は ScrollArea などで包みます */
  fill?: boolean;
  /** vertical は、数が少なくても、名前を左に縦に並べます。置いた場所が狭いときは、横の並びにします */
  orientation?: "horizontal" | "vertical";
}

/** これより狭い場所では、左に並べると中身の幅が足りない */
const SIDE_FROM = 560;

/** 名前がすべて 1 行に入るか。見えない所に同じ並びを置いて測る（並べ方を変えた後も、元に戻せるように） */
function useNaturalWidth() {
  const [width, setWidth] = useState(0);
  const ref = useCallback((element: HTMLElement | null) => {
    if (!element) return;
    // 書体が届くか名前が変わると、幅が変わる
    const observer = new ResizeObserver(() => setWidth(element.offsetWidth));
    setWidth(element.offsetWidth);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/**
 * 同じ対象の中身を切り替えます。名前が 1 行に入るときは横に並べます。入りきらないときは、横に送らせずに、
 * 左に縦に並べるか（中身を渡したとき）、いまの名前のボタンから一覧を開く形に変わります
 */
export function Tabs({
  items,
  value,
  defaultValue,
  onValueChange,
  label,
  actions,
  keepMounted = false,
  fill = false,
  orientation = "horizontal",
}: TabsProps) {
  const words = useMessages();
  const [rootRef, width] = useElementWidth<HTMLDivElement>();
  const [naturalRef, natural] = useNaturalWidth();
  const [now, setNow] = useValue(value, defaultValue ?? items[0]?.value ?? "", onValueChange);
  // fill のときは、並びの左右に 0.75rem ずつの空きがある
  const fits = width === 0 || natural + (fill ? 24 : 0) <= width;
  const hasSide = !fill && !actions && width >= SIDE_FROM && items.some((item) => item.content !== undefined);
  const isSide = hasSide && (orientation === "vertical" || !fits);
  const current = items.find((item) => item.value === now);
  const body = (item: TabItem) => (
    <>
      {item.icon}
      <span title={item.label} className={cn("whitespace-nowrap", isSide && "touch-full min-w-0 flex-1 truncate")}>
        {item.label}
      </span>
      {item.count !== undefined && <span className="count-chip">{item.count}</span>}
      {item.mark}
    </>
  );
  /** 操作を添えるときは、並びと操作の下に 1 本の線を引く */
  const withActions = (list: ReactNode) =>
    actions ? (
      <div className="flex shrink-0 flex-wrap items-center gap-x-4 border-b">
        {list}
        <div className="ml-auto flex min-w-0 max-w-full flex-wrap items-center gap-2 py-1">{actions}</div>
      </div>
    ) : (
      list
    );
  return (
    <Base.Root
      ref={rootRef}
      orientation={isSide ? "vertical" : "horizontal"}
      value={now}
      onValueChange={(next: string) => setNow(next)}
      className={cn(
        "relative flex w-full min-w-0",
        isSide ? "items-start gap-6" : "flex-col",
        fill && "h-full min-h-0",
      )}
    >
      <span aria-hidden className="pointer-events-none invisible absolute h-0 max-w-full overflow-hidden">
        <span ref={naturalRef} className="flex w-max gap-6 font-bold text-sm [&_svg]:size-4">
          {items.map((item) => (
            <span key={item.value} className="flex shrink-0 gap-2">
              {body(item)}
            </span>
          ))}
        </span>
      </span>
      {withActions(
        isSide || fits ? (
          <Base.List
            aria-label={label}
            data-tone="primary"
            className={cn(
              isSide
                ? "sticky top-4 flex max-h-[calc(100dvh-var(--app-header-height)-2rem)] w-48 shrink-0 flex-col gap-0.5 overflow-y-auto"
                : cn("flex shrink-0 gap-6", !actions && "border-b", fill && "px-3"),
            )}
          >
            {items.map((item) => (
              <Base.Tab
                key={item.value}
                value={item.value}
                disabled={item.disabled}
                className={cn(
                  "focus-ring inline-flex shrink-0 cursor-pointer select-none items-center gap-2 text-muted-foreground text-sm transition-[background-color,color] duration-(--duration-fast) hover:text-foreground data-active:font-bold data-disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0",
                  isSide
                    ? "data-active:tone-beam -outline-offset-2! min-h-10 rounded-lg px-3 text-left hover:bg-hover data-active:text-foreground"
                    : "h-11 rounded-md data-active:text-primary-ink",
                )}
              >
                {body(item)}
              </Base.Tab>
            ))}
          </Base.List>
        ) : (
          <div className={cn("flex shrink-0", actions ? "py-1.5" : "border-b pb-2.5", fill && "px-3 pt-2")}>
            <Menu
              items={[
                {
                  options: items.map((item) => ({
                    value: item.value,
                    label: item.label,
                    icon: item.icon,
                    meta:
                      item.mark ??
                      (item.count === undefined ? undefined : words.count(item.count, unitFor(words.unit, item.count))),
                    disabled: item.disabled,
                  })),
                  value: now,
                  onValueChange: setNow,
                },
              ]}
              trigger={
                <Button aria-label={label && current ? `${label}: ${current.label}` : undefined}>
                  {current?.icon}
                  <span className="truncate text-primary-ink">{current?.label}</span>
                  {current?.count !== undefined && <span className="count-chip">{current.count}</span>}
                  {current?.mark}
                  <ChevronDown aria-hidden className="text-muted-foreground" />
                </Button>
              }
            />
          </div>
        ),
      )}
      {items.map(
        (item) =>
          item.content !== undefined && (
            <Base.Panel
              key={item.value}
              value={item.value}
              keepMounted={item.keepMounted ?? keepMounted}
              className={cn(
                "focus-ring min-w-0 rounded-md transition-[opacity,translate] duration-(--duration-slow) ease-out-strong data-starting-style:translate-y-2 data-starting-style:opacity-0",
                isSide ? "flex-1" : fill ? "min-h-0 flex-1" : "pt-5",
              )}
            >
              {item.content}
            </Base.Panel>
          ),
      )}
    </Base.Root>
  );
}
