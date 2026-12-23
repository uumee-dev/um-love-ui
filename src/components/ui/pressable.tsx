import { cn } from "cn";
import type { ComponentProps, ReactNode } from "react";
import type { Tone } from "../../lib/tone";
import { type LinkRender, PressFace } from "./press-face";

/** 縁は中身（画像）の上に描く。下に描くと、画像に隠れる */
const FRAMES = {
  none: "",
  line: "bg-field after:shadow-[inset_0_0_0_1px_var(--control-line)]",
  dashed:
    "flex flex-col items-center justify-center gap-1 border border-muted-foreground/60 border-dashed text-center text-muted-foreground text-xs hover:bg-hover-2 hover:text-foreground",
};
const CORNERS = { none: "", sm: "rounded-sm", md: "rounded-md", lg: "rounded-lg", xl: "rounded-xl" };

interface PressableProps extends Omit<ComponentProps<"button">, "type" | "aria-pressed"> {
  /** 中身（画像・図・いくつかの文など）。中に、ほかのボタンは置けません */
  children: ReactNode;
  /** 枠。none は外側の要素が枠を持つとき、dashed はまだ何もない所に足すときに使います */
  frame?: keyof typeof FRAMES;
  /** 角の丸み。外側の要素が角を丸めるときは none にします */
  corner?: keyof typeof CORNERS;
  /** 選んでいる状態。渡すと、選んでいる間は縁が光り、読み上げでも分かります。選ぶ並びでないときは省きます */
  pressed?: boolean;
  /** ポインターを乗せたときと、選んでいるときの色 */
  tone?: Tone;
  /** リンクにするときの要素（<a href="…" /> やルーターのリンク） */
  render?: LinkRender;
  /** 大きさと、中身の並べ方だけに使います */
  className?: string;
}

/** 画像やカードなど、好きな中身をまるごとクリックできるようにする面です。Popover の trigger にもできます */
export function Pressable({
  children,
  frame = "none",
  corner = "lg",
  pressed,
  tone = "primary",
  className,
  ...props
}: PressableProps) {
  return (
    <PressFace
      data-tone={tone}
      aria-pressed={pressed}
      className={cn(
        "focus-ring group/press relative block min-w-0 cursor-pointer overflow-hidden text-left -outline-offset-2! transition-[background-color,color] duration-(--duration-fast) after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:transition-[box-shadow] after:duration-(--duration-fast) disabled:pointer-events-none disabled:opacity-45",
        FRAMES[frame],
        CORNERS[corner],
        pressed
          ? "after:shadow-[inset_0_0_0_2px_var(--tone)]"
          : "hover:after:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--tone)_80%,transparent)]",
        className,
      )}
      {...props}
    >
      {children}
    </PressFace>
  );
}
