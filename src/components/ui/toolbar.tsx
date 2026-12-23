import { cn } from "cn";
import type { KeyboardEvent, ReactNode } from "react";

interface ToolbarProps {
  /** 何の操作の並びか（読み上げに使います） */
  label: string;
  /** Button・IconButton・Toggle などを並べます。区切りは Divider を縦にして挟みます */
  children: ReactNode;
}

const ITEMS = "button:not(:disabled), a[href]";

/** 左右の矢印で、並びの中の操作を移る */
function move(event: KeyboardEvent<HTMLDivElement>) {
  const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
  if (!step || !(event.target instanceof HTMLElement) || !event.target.matches(ITEMS)) return;
  const items = [...event.currentTarget.querySelectorAll<HTMLElement>(ITEMS)];
  const index = items.indexOf(event.target);
  if (index < 0) return;
  event.preventDefault();
  items[(index + step + items.length) % items.length]?.focus();
}

/** いくつかの操作を 1 列にまとめます。入りきらない分は、次の段に回ります */
export function Toolbar({ label, children }: ToolbarProps) {
  return (
    <div
      role="toolbar"
      tabIndex={-1}
      aria-label={label}
      onKeyDown={move}
      className={cn("flex flex-wrap items-center gap-1")}
    >
      {children}
    </div>
  );
}
