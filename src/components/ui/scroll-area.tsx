import { ScrollArea as Base } from "@base-ui/react/scroll-area";
import { cn } from "cn";
import { type ReactNode, type Ref, type UIEventHandler, useCallback, useEffect, useState } from "react";

interface ScrollAreaProps {
  children: ReactNode;
  /** 高さの上限（"16rem" など）。渡さないと、置いた場所の高さいっぱいに広がります */
  maxHeight?: string;
  /** 読み上げ用の名前 */
  label?: string;
  /** horizontal は、横に並べた中身を横に送ります。マウスの縦のホイールでも送れます。both は、折り返さない中身を縦と横に送ります */
  orientation?: "vertical" | "horizontal" | "both";
  /** 中身が短いときも、置いた場所の高さいっぱいに広げます。中身の側で、下にそろえるものがあるときに使います */
  fill?: boolean;
  /** スクロールする要素。位置を読み書きするとき（見えている行だけを描く一覧など）に使います */
  viewportRef?: Ref<HTMLDivElement>;
  /** スクロールしたときに呼びます */
  onScroll?: UIEventHandler<HTMLDivElement>;
}

/** 決まった高さの中でスクロールします。続きのある端は、中身が薄れます */
export function ScrollArea({
  children,
  maxHeight,
  label,
  orientation = "vertical",
  fill = false,
  viewportRef,
  onScroll,
}: ScrollAreaProps) {
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const isWide = orientation === "horizontal";
  const attach = useCallback(
    (element: HTMLDivElement | null) => {
      setViewport(element);
      if (typeof viewportRef !== "function") {
        if (viewportRef) viewportRef.current = element;
        return () => {
          setViewport(null);
          if (viewportRef) viewportRef.current = null;
        };
      }
      const clean = viewportRef(element);
      return () => {
        setViewport(null);
        if (clean) clean();
        else viewportRef(null);
      };
    },
    [viewportRef],
  );
  useEffect(() => {
    if (!viewport || !isWide) return;
    const turn = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const max = viewport.scrollWidth - viewport.clientWidth;
      // 端まで来たら、ページのスクロールに戻す
      if (event.deltaY < 0 ? viewport.scrollLeft <= 0 : viewport.scrollLeft >= max - 1) return;
      event.preventDefault();
      viewport.scrollLeft += event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
    };
    viewport.addEventListener("wheel", turn, { passive: false });
    return () => viewport.removeEventListener("wheel", turn);
  }, [viewport, isWide]);
  return (
    <Base.Root
      data-slot="scroll-area"
      // 高さの上限を決めたときは、中身の高さにする（縦に並ぶ場所で、いっぱいに広がらないように）
      className={cn("relative flex min-h-0 w-full flex-col", !maxHeight && "h-full")}
    >
      <Base.Viewport
        ref={attach}
        onScroll={onScroll}
        aria-label={label}
        role={label ? "region" : undefined}
        style={{ maxHeight }}
        className={cn(
          "focus-ring min-h-0 flex-1 overscroll-contain rounded-md",
          orientation === "both"
            ? undefined
            : isWide
              ? "[--end:min(1.5rem,var(--scroll-area-overflow-x-end,0px))] [--start:min(1.5rem,var(--scroll-area-overflow-x-start,0px))] [mask-image:linear-gradient(to_right,transparent,black_var(--start),black_calc(100%-var(--end)),transparent)]"
              : "[--end:min(1.5rem,var(--scroll-area-overflow-y-end,0px))] [--start:min(1.5rem,var(--scroll-area-overflow-y-start,0px))] [mask-image:linear-gradient(to_bottom,transparent,black_var(--start),black_calc(100%-var(--end)),transparent)]",
        )}
      >
        {/* Base UI は中身に min-width: fit-content を付ける。縦に送るときは外さないと、狭い画面で中身が横に切れる */}
        <Base.Content
          className={cn(
            isWide && "flex w-max gap-2 pb-2",
            // バーは中身の上に出る。はみ出す向きにだけ、バーの分を空ける
            orientation === "both" && "data-has-overflow-x:pb-2 data-has-overflow-y:pr-2",
            fill && "min-h-full *:min-h-full",
          )}
          style={orientation === "vertical" ? { minWidth: 0 } : undefined}
        >
          {children}
        </Base.Content>
      </Base.Viewport>
      {(orientation === "both" ? (["vertical", "horizontal"] as const) : [orientation]).map((axis) => (
        <Base.Scrollbar
          key={axis}
          orientation={axis}
          className={cn(
            "m-0.5 flex justify-center rounded-full opacity-0 transition-opacity duration-(--duration-base) data-hovering:opacity-100 data-scrolling:opacity-100",
            axis === "horizontal" ? "h-1.5" : "w-1.5",
          )}
        >
          <Base.Thumb className="size-full rounded-full bg-[color-mix(in_oklab,var(--foreground)_35%,transparent)]" />
        </Base.Scrollbar>
      ))}
    </Base.Root>
  );
}
