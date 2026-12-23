import { Toggle as Base } from "@base-ui/react/toggle";
import { cn } from "cn";
import type { ReactNode } from "react";
import { Tooltip } from "./tooltip";

interface ToggleProps {
  /** 何のオンとオフか */
  children: ReactNode;
  /** 文字の左に出すアイコン */
  icon?: ReactNode;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  size?: "sm" | "md";
  /** 名前だけでは分からないことの補足。ポインターを乗せるか、フォーカスすると出ます */
  hint?: ReactNode;
  disabled?: boolean;
}

/** オンとオフを切り替えるボタンです。オンの間は、左の印が灯ります。設定の画面では Switch を使います */
export function Toggle({ children, icon, size = "md", hint, onPressedChange, ...props }: ToggleProps) {
  const toggle = (
    <Base
      data-tone="primary"
      onPressedChange={(pressed) => onPressedChange?.(pressed)}
      className={cn(
        "control focus-ring group/toggle inline-flex max-w-full shrink-0 select-none items-center gap-2 px-3.5 font-bold text-muted-foreground text-sm transition-[background-color,box-shadow,color] duration-(--duration-base) data-pressed:text-foreground [&_svg]:size-4",
        size === "sm" ? "h-8 pointer-coarse:h-10" : "h-10 pointer-coarse:h-11",
      )}
      {...props}
    >
      <span aria-hidden className="lamp group-data-pressed/toggle:lamp-on" />
      {icon}
      <span className="truncate">{children}</span>
    </Base>
  );
  return hint ? <Tooltip text={hint}>{toggle}</Tooltip> : toggle;
}
