import { cn } from "cn";
import { createContext, type ReactNode, useCallback, useContext, useRef, useState } from "react";
import { readShares, resizePair, type SizeLimit } from "../../lib/panel-size";
import { useStored } from "../../lib/use-stored";
import { useMessages } from "../../locale/use-messages";
import { ResizeHandle } from "./resize-handle";

export interface SplitterPanel {
  /** 欄を見分ける値 */
  id: string;
  /** 欄の名前。境界線の読み上げに使います */
  label: string;
  /** 欄の中身。Splitter を入れると、入れ子に分けられます */
  content: ReactNode;
  /** 初めの割合（%）。省いた欄は、残りを等分します */
  size?: number;
  /** 下限（rem） */
  min?: number;
  /** 上限（rem） */
  max?: number;
  /** 欄を出しているか。false の間は、隣の欄が場所を使います */
  open?: boolean;
  /** 渡すと、下限より寄せて畳めるようになります。画面の側にも、同じ欄を出し入れする Toggle を置きます */
  onOpenChange?: (open: boolean) => void;
}

/** 外側の Splitter が縦に並べ直したら、中の Splitter も中身の高さで並べる（高さを分けると、下が隠れる） */
const StackedContext = createContext(false);

interface SplitterProps {
  /** 分ける欄。2 つ以上渡します */
  panels: readonly SplitterPanel[];
  /** 欄を横に並べる（horizontal）か、縦に積む（vertical）か。縦のときは、高さのある場所に置きます */
  direction?: "horizontal" | "vertical";
  /** この幅（rem）より狭い場所では、境界線をやめて縦に並べます（horizontal のとき） */
  stackBelow?: number;
  /** 割合を覚える名前。省くと覚えません */
  storageKey?: string;
  /** 欄の間の余白をなくし、線だけで分けます。中身が自分で余白を持つ、1 枚の面の中を分けるときに使います */
  flush?: boolean;
}

const rem = (value: number) => value * Number.parseFloat(getComputedStyle(document.documentElement).fontSize);

function defaults(panels: readonly SplitterPanel[]) {
  const given = panels.reduce((sum, panel) => sum + (panel.size ?? 0), 0);
  const rest = panels.filter((panel) => panel.size === undefined).length;
  return panels.map((panel) => panel.size ?? (100 - given) / rest);
}

/** 欄を境界線で分け、大きさを変えられるようにします。境界線をダブルクリックすると、初めの割合に戻ります */
export function Splitter({
  panels,
  direction = "horizontal",
  stackBelow = 0,
  storageKey,
  flush = false,
}: SplitterProps) {
  const words = useMessages();
  const [saved, save] = useStored(storageKey ?? null, (value) => readShares(value, panels.length));
  const [drag, setDrag] = useState<number[]>();
  const [box, setBox] = useState({ width: 0, height: 0 });
  const start = useRef<readonly number[]>([]);
  const moved = useRef<number[]>(undefined);
  const ref = useCallback((element: HTMLDivElement | null) => {
    if (!element) return;
    const measure = () => setBox({ width: element.clientWidth, height: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const isRow = direction === "horizontal";
  const length = isRow ? box.width : box.height;
  const isParentStacked = useContext(StackedContext);
  const isStacked = isParentStacked || (isRow && box.width > 0 && box.width < rem(stackBelow));
  // 覚えるのは、すべての欄を出したときの割合。畳んだ欄の分は、描くときに隣へ渡す
  const base = saved?.length === panels.length && !saved.includes(0) ? saved : defaults(panels);
  const isClosed = (index: number) => panels[index].open === false;
  const neighbor = (index: number) => (index < panels.length - 1 ? index + 1 : index - 1);
  const folded = [...base];
  for (const index of panels.keys()) {
    if (!isClosed(index)) continue;
    folded[neighbor(index)] += folded[index];
    folded[index] = 0;
  }
  const shares = drag ?? folded;
  const limits: SizeLimit[] = panels.map((panel) => ({
    min: rem(panel.min ?? 8),
    max: panel.max === undefined ? Number.POSITIVE_INFINITY : rem(panel.max),
    collapsible: panel.onOpenChange !== undefined,
  }));
  const toPx = (list: readonly number[]) => list.map((share) => (share * length) / 100);
  const resize = (from: readonly number[], index: number, delta: number) =>
    resizePair(toPx(from), index, delta, limits).map((size) => (length > 0 ? (size / length) * 100 : 0));
  /** 引き終えたときの割合を覚え、畳んだ・開いた欄を知らせる */
  const finish = (now: readonly number[]) => {
    const next = [...now];
    for (const index of [...panels.keys()].reverse()) {
      if (now[index] > 0) continue;
      // 畳んだ欄は、畳む前の割合を隣から戻して覚える（開き直すと、元の大きさになる）
      next[index] = base[index];
      next[neighbor(index)] -= base[index];
    }
    if (next.every((share) => share > 0)) save(next);
    for (const [index, panel] of panels.entries())
      if (panel.onOpenChange && now[index] > 0 === isClosed(index)) panel.onOpenChange(now[index] > 0);
  };

  const px = toPx(shares);
  // 縦に並べ直すときも欄の要素は作り直さず、並べ方だけを替える（入力中の内容や位置が残る）
  return (
    <div
      ref={ref}
      className={cn(
        "flex min-w-0",
        isStacked
          ? cn("max-h-full w-full flex-col overflow-y-auto", !flush && "gap-6")
          : "size-full min-h-0 items-stretch",
        !isRow && !isStacked && "flex-col",
      )}
      // 高さの決まらない場所（縦に並べ直した欄の中など）でも、欄が潰れないようにする
      style={isRow || isStacked ? undefined : { minHeight: `${panels.length * 8}rem` }}
    >
      {panels.map((panel, index) => {
        return [
          <div
            key={panel.id}
            role="group"
            aria-label={panel.label}
            inert={!isStacked && shares[index] === 0}
            style={isStacked ? undefined : { flex: `${shares[index]} 1 0px` }}
            className={cn(
              "min-w-0",
              !isStacked && "min-h-0 overflow-auto",
              !isStacked && shares[index] === 0 && "invisible",
              isStacked && isClosed(index) && "hidden",
              // 出し入れでは幅を動かし、引いている間は指に付いてくる
              !isStacked && !drag && "transition-[flex-grow,visibility] duration-(--duration-base) ease-standard",
            )}
          >
            <StackedContext value={isStacked}>{panel.content}</StackedContext>
          </div>,
          !isStacked && index < panels.length - 1 && (
            <ResizeHandle
              key={`${panel.id}-handle`}
              axis={isRow ? "x" : "y"}
              label={words.splitter.size(panel.label)}
              value={px[index]}
              min={panel.onOpenChange ? 0 : limits[index].min}
              max={px[index] + px[index + 1] - (panels[index + 1].onOpenChange ? 0 : limits[index + 1].min)}
              className={flush ? undefined : isRow ? "mx-3" : "my-3"}
              // 畳んだ欄の端に、線だけを残さない
              line={shares[index] > 0 && shares[index + 1] > 0}
              onStart={() => {
                start.current = shares;
              }}
              onMove={(delta) => {
                moved.current = resize(start.current, index, delta);
                setDrag(moved.current);
              }}
              onEnd={() => {
                if (moved.current) finish(moved.current);
                moved.current = undefined;
                setDrag(undefined);
              }}
              onReset={() => save(null)}
            />
          ),
        ];
      })}
    </div>
  );
}
