import { cn } from "cn";
import type { ReactNode } from "react";
import type { Tone } from "../../lib/tone";

interface IconTileProps {
  /** アイコン（lucide-react など） */
  children: ReactNode;
  tone?: Tone;
  size?: "md" | "lg";
  /** いま開いている機能か。縁が光ります */
  active?: boolean;
}

/** 機能の色を敷いた、アイコンのタイルです。同じ機能には、どの画面でも同じ色を使います */
export function IconTile({ children, tone = "neutral", size = "md", active = false }: IconTileProps) {
  return (
    <span
      aria-hidden
      data-tone={tone}
      className={cn(
        "tone-tile inline-flex shrink-0 items-center justify-center transition-[background-color,box-shadow] duration-(--duration-base) group-hover/nav:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--tone)_75%,transparent)]",
        size === "md" ? "size-8 rounded-lg [&_svg]:size-4.5" : "size-11 rounded-xl [&_svg]:size-6",
        active && "tone-lit",
      )}
    >
      {children}
    </span>
  );
}
