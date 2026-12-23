import { cn } from "cn";
import { type KeyboardEvent, type PointerEvent, type ReactNode, useRef, useState } from "react";
import { Tooltip } from "./tooltip";

interface ResizeHandleProps {
  /** x は左右に動く縦の線、y は上下に動く横の線 */
  axis?: "x" | "y";
  /** 何の幅を変えるか（読み上げ用） */
  label: string;
  /** いまの大きさ・下限・上限（読み上げ用と、Home・End のキー） */
  value: number;
  min: number;
  max: number;
  onStart?: () => void;
  /** 動かし始めからの距離（右と下が正） */
  onMove?: (delta: number) => void;
  onEnd?: () => void;
  /** ダブルクリックで元の大きさに戻す */
  onReset?: () => void;
  /** Enter で畳む・開く */
  onToggle?: () => void;
  /** 境界線の上のボタン。左のナビを細くする・元の幅に戻す操作だけに使い、閉じる操作には使わない */
  button?: { label: string; icon: ReactNode; onClick: () => void };
  /** false にすると、線は動かせません */
  resizable?: boolean;
  /** 両側の欄に線がない場所では、ここで薄い線をいつも引く */
  line?: boolean;
  className?: string;
}

const STEP = 16;
/** 押しただけの小さな揺れは、ドラッグにしない */
const SLOP = 4;

/** 欄の境界線。AppFrame・ListDetail・SidePanel・Splitter で同じ手ごたえにする。公開しません */
export function ResizeHandle({
  axis = "x",
  label,
  value,
  min,
  max,
  onStart,
  onMove,
  onEnd,
  onReset,
  onToggle,
  button,
  resizable = true,
  line = false,
  className,
}: ResizeHandleProps) {
  const [isDragging, setIsDragging] = useState(false);
  const press = useRef<{ at: number; moved: boolean } | null>(null);
  const point = (event: PointerEvent) => (axis === "x" ? event.clientX : event.clientY);
  const finish = () => {
    const moved = press.current?.moved;
    press.current = null;
    setIsDragging(false);
    if (moved) onEnd?.();
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!press.current) return;
    const delta = point(event) - press.current.at;
    if (!press.current.moved) {
      if (Math.abs(delta) < SLOP) return;
      press.current.moved = true;
      setIsDragging(true);
      onStart?.();
    }
    onMove?.(delta);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const [back, forward] = axis === "x" ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
    const by = { [back]: -STEP, [forward]: STEP, Home: min - value, End: max - value }[event.key];
    if (event.key === "Enter" && onToggle) onToggle();
    else if (by === undefined) return;
    else {
      onStart?.();
      onMove?.(by);
      onEnd?.();
    }
    event.preventDefault();
  };
  return (
    <div className={cn("relative z-20 shrink-0 self-stretch", axis === "x" ? "w-0" : "h-0", className)}>
      {line && (
        <span aria-hidden className={cn("absolute bg-border", axis === "x" ? "inset-y-0 w-px" : "inset-x-0 h-px")} />
      )}
      {resizable && (
        <div
          role="separator"
          tabIndex={0}
          aria-label={label}
          aria-orientation={axis === "x" ? "vertical" : "horizontal"}
          aria-valuenow={Math.round(value)}
          aria-valuemin={Math.round(min)}
          aria-valuemax={Math.round(max)}
          data-dragging={isDragging || undefined}
          data-tone="primary"
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            press.current = { at: point(event), moved: false };
          }}
          onPointerMove={onPointerMove}
          onPointerUp={finish}
          onPointerCancel={finish}
          onDoubleClick={onReset}
          onKeyDown={onKeyDown}
          className={cn(
            "group/handle absolute flex touch-none items-center justify-center outline-none",
            axis === "x"
              ? "inset-y-0 -left-1.5 w-3 cursor-col-resize pointer-coarse:-left-3 pointer-coarse:w-6"
              : "inset-x-0 -top-1.5 h-3 cursor-row-resize pointer-coarse:-top-3 pointer-coarse:h-6",
          )}
        >
          {/* 乗せると線が色づき、つかむかキーで選ぶと灯る */}
          <span
            className={cn(
              "absolute rounded-full transition-[background-color,box-shadow] duration-(--duration-fast) group-hover/handle:bg-tone/60 group-focus-visible/handle:bg-tone group-focus-visible/handle:shadow-[0_0_10px_1px_var(--tone)] group-data-dragging/handle:bg-tone group-data-dragging/handle:shadow-[0_0_10px_1px_var(--tone)]",
              axis === "x" ? "inset-y-0 w-0.5" : "inset-x-0 h-0.5",
            )}
          />
          {/* 指で使う画面は、乗せて色が変わらないので、つかむ所をいつも出す */}
          <span
            className={cn(
              "relative hidden rounded-full bg-[color-mix(in_oklab,var(--foreground)_35%,var(--background))] pointer-coarse:block",
              axis === "x" ? "h-10 w-1" : "h-1 w-10",
            )}
          />
        </div>
      )}
      {button && (
        <div className="absolute top-3 left-0 flex -translate-x-1/2">
          <Tooltip text={button.label} side="right">
            <button
              type="button"
              aria-label={button.label}
              onClick={button.onClick}
              // 札の幅は 1rem。線の両側 0.75rem の中に収め、隣の字や選択の印に重ねない（置く側が、その余白を空ける）
              className="group/edge flex h-11 w-6 cursor-pointer items-center justify-center outline-none pointer-coarse:h-14"
            >
              <span className="flex h-8 w-4 items-center justify-center rounded-md border bg-card text-muted-foreground shadow-sm transition-[border-color,color] duration-(--duration-fast) group-hover/edge:border-muted-foreground group-hover/edge:text-foreground group-focus-visible/edge:outline-2 group-focus-visible/edge:outline-ring [&_svg]:size-3.5">
                {button.icon}
              </span>
            </button>
          </Tooltip>
        </div>
      )}
    </div>
  );
}
