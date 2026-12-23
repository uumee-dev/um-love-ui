import { cn } from "cn";
import { Check, Plus } from "lucide-react";
import type { ReactNode } from "react";
import type { Tone } from "../../lib/tone";
import { type LinkRender, PressFace } from "./press-face";

interface TileButtonProps {
  /** 中身（画像・図・名前など） */
  children: ReactNode;
  /** 選んでいる状態。渡すと、選んでいる間は枠が灯り、右上に印が付きます */
  selected?: boolean;
  /** 「追加」の枠にします。点線の枠に、＋の印と中身を出します */
  add?: boolean;
  /** 読み上げの名前。中身が画像だけのときに渡します */
  "aria-label"?: string;
  /** クリックしたときに呼びます */
  onClick?: () => void;
  /** 枠をリンクにするときの要素（<a href="…" /> やルーターのリンク） */
  render?: LinkRender;
  disabled?: boolean;
  /** 選んでいるときの色 */
  tone?: Tone;
  /** 補足。ポインターを乗せたときに出ます */
  hint?: string;
  /** 置いた場所の幅いっぱいに広げます。grid の列に並べるときに使います */
  block?: boolean;
}

/** 任意の中身をまるごとクリックできる、幅のそろった枠です。画像やひな形を選ぶ並びと、その末尾の「追加」に使います */
export function TileButton({
  children,
  selected,
  add = false,
  "aria-label": ariaLabel,
  onClick,
  render,
  disabled,
  tone = "primary",
  hint,
  block = false,
}: TileButtonProps) {
  return (
    <PressFace
      render={render}
      data-tone={tone}
      title={hint}
      aria-label={ariaLabel}
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "focus-ring relative flex min-h-24 max-w-full shrink-0 cursor-pointer self-stretch flex-col items-center justify-center gap-1.5 overflow-hidden rounded-lg p-2 text-center text-sm transition-[background-color,box-shadow] duration-(--duration-fast) wrap-anywhere [word-break:auto-phrase] disabled:cursor-default disabled:opacity-45 [&_img]:max-w-full [&_img]:rounded-md [&_svg]:shrink-0",
        block ? "w-full min-w-0" : "w-28",
        add
          ? "border border-muted-foreground/60 border-dashed text-muted-foreground hover:bg-hover-2 hover:text-foreground"
          : // 塗りと影の指定は tone-picked より後に効くので、選んでいるときは付けない
            selected
            ? "tone-picked font-bold"
            : "bg-field shadow-[inset_0_0_0_1px_var(--control-line)] hover:bg-hover-2",
      )}
    >
      {add && <Plus aria-hidden className="size-5" />}
      {children}
      {selected && (
        <span className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-tone text-veil">
          <Check aria-hidden className="size-3.5" />
        </span>
      )}
    </PressFace>
  );
}
