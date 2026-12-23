import { Button as Base } from "@base-ui/react/button";
import { cn } from "cn";
import type { ComponentProps, ReactNode } from "react";
import { type LinkRender, PressFace } from "./press-face";

const COLORS = {
  default: "hover:underline",
  muted: "text-muted-foreground hover:text-foreground",
  primary: "text-primary-ink hover:underline",
};
const LINES = { 1: "block truncate", 2: "line-clamp-2", 3: "line-clamp-3" };

interface TextButtonProps extends Omit<ComponentProps<"button">, "type" | "color" | "aria-pressed"> {
  /** 押せるようにする名前や文 */
  children: ReactNode;
  /** 文字の色。default は、まわりの文と同じ色です */
  color?: keyof typeof COLORS;
  /** 出す行数。入りきらない分は省略します。省くと、全文を折り返します */
  lines?: keyof typeof LINES;
  /** 太字にします */
  bold?: boolean;
  /** 選んでいる状態。渡すと、読み上げで分かります。選ぶ並びでないときは省きます */
  pressed?: boolean;
  /** 文の途中に置き、文と一緒に行をまたいで折り返します */
  inline?: boolean;
  /** リンクにするときの要素（<a href="…" /> やルーターのリンク） */
  render?: LinkRender;
  /** 幅と、文の飾りだけに使います */
  className?: string;
}

/**
 * 名前や文を、見た目を変えずにクリックできるようにします。文字の大きさと行の高さは、まわりから受け継ぎます。
 * 表の行の名前や、続きを読む要約に使います
 */
export function TextButton({
  children,
  color = "default",
  lines,
  bold = false,
  pressed,
  inline = false,
  render,
  className,
  ...props
}: TextButtonProps) {
  const look = cn(
    "focus-ring cursor-pointer rounded-sm text-left underline-offset-4 transition-[color] duration-(--duration-fast)",
    COLORS[color],
    bold && "font-bold",
  );
  // button は 1 つの箱になり、文の途中で折り返せないので、span をボタンにする
  if (inline)
    return (
      <Base nativeButton={false} render={<span />} aria-pressed={pressed} className={cn(look, className)} {...props}>
        {children}
      </Base>
    );
  return (
    <PressFace
      render={render}
      aria-pressed={pressed}
      className={cn(
        look,
        // タッチで押せる範囲を、文字の上下に広げる
        "relative inline-block min-w-0 max-w-full align-top wrap-anywhere disabled:pointer-events-none pointer-coarse:after:absolute pointer-coarse:after:-inset-y-1.5 pointer-coarse:after:inset-x-0",
        className,
      )}
      {...props}
    >
      {lines === undefined ? children : <span className={cn(LINES[lines], "touch-full")}>{children}</span>}
    </PressFace>
  );
}
