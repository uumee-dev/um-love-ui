import { Tooltip as Base } from "@base-ui/react/tooltip";
import type { ReactElement, ReactNode, RefObject } from "react";

interface TooltipProps {
  /** 出す文。1 行に収まる長さにします */
  text: ReactNode;
  /** 開く側 */
  side?: "top" | "bottom" | "left" | "right";
  /** 元になる要素。ポインターを乗せるか、フォーカスすると出ます */
  children: ReactElement<Record<string, unknown>>;
  /** 出しません。名前の文字が見えている間だけ止めるときなどに、要素を作り直さずに切り替えられます */
  disabled?: boolean;
}

/** 短い補足です。タッチでは出ないので、読まないと困ることは書きません */
export function Tooltip({ text, side = "top", children, disabled = false }: TooltipProps) {
  return (
    <Base.Root disabled={disabled}>
      <Base.Trigger render={children} />
      <TooltipPopup text={text} side={side} />
    </Base.Root>
  );
}

/** ツールチップの面。Root の中に置きます。公開しません */
export function TooltipPopup({
  text,
  side = "top",
  anchor,
}: Omit<TooltipProps, "children" | "disabled"> & { anchor?: RefObject<Element | null> }) {
  return (
    <Base.Portal>
      <Base.Positioner anchor={anchor} side={side} sideOffset={6} collisionPadding={8} className="z-60">
        <Base.Popup className="surface-float float-motion pointer-events-none max-w-64 rounded-md! wrap-anywhere px-2.5 py-1.5 text-xs">
          {text}
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}

/** ツールチップの出るまでの時間をそろえます。アプリの根元に 1 つ置きます */
export function TooltipProvider({ children }: { children: ReactNode }) {
  return <Base.Provider delay={400}>{children}</Base.Provider>;
}
