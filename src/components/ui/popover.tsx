import { Popover as Base } from "@base-ui/react/popover";
import { cn } from "cn";
import type { ReactElement, ReactNode, RefObject } from "react";
import { useValue } from "../../lib/use-value";
import { fill, keepOnIme, type OverlayContent } from "./overlay-parts";

const SIZES = { sm: "w-64", md: "w-80", lg: "w-96", trigger: "w-(--anchor-width) min-w-64" };

interface PopoverProps {
  /** 開くボタン（Button・IconButton） */
  trigger: ReactElement<Record<string, unknown>>;
  /** 中の見出し */
  title?: ReactNode;
  /** 見出しの右に置く操作（開いたままにするボタンなど） */
  tools?: ReactNode;
  /** 中身。関数で渡すと、閉じる操作を受け取れます */
  children: OverlayContent;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 開く側 */
  side?: "top" | "bottom" | "left" | "right";
  /** 開くボタンとそろえる位置 */
  align?: "start" | "center" | "end";
  /** 幅。trigger は、開くボタンと同じ幅にします（狭いボタンでは sm の幅） */
  size?: keyof typeof SIZES;
  /** 余白を付けません。中身が端まで使うとき（一覧・区切り線のある中身など）に指定します */
  flush?: boolean;
  /** ポインターを乗せても開きます。クリックとキーでも開けます */
  openOnHover?: boolean;
  /** 位置の基準にする要素。省くと、開くボタンです */
  anchor?: RefObject<Element | null> | (() => Element | null);
  /** 開いても、フォーカスを中に移しません。開いたまま、ほかの所に入力するときに指定します */
  keepFocus?: boolean;
}

/** ボタンのそばに出す、補足や小さな入力です。後ろの画面は、そのまま操作できます */
export function Popover({
  trigger,
  title,
  tools,
  children,
  open,
  onOpenChange,
  side = "bottom",
  align = "center",
  size = "md",
  flush = false,
  openOnHover = false,
  anchor,
  keepFocus = false,
}: PopoverProps) {
  const [isOpen, setIsOpen] = useValue(open, false, onOpenChange);
  return (
    <Base.Root open={isOpen} onOpenChange={keepOnIme(setIsOpen)}>
      <Base.Trigger render={trigger} openOnHover={openOnHover} delay={150} />
      <Base.Portal>
        <Base.Positioner anchor={anchor} side={side} align={align} sideOffset={8} collisionPadding={8} className="z-60">
          <Base.Popup
            initialFocus={keepFocus ? false : undefined}
            className={cn(
              "surface-float float-motion flex max-h-(--available-height) max-w-(--available-width) flex-col gap-2 overflow-y-auto text-sm outline-none wrap-anywhere",
              SIZES[size],
              !flush && "p-4",
            )}
          >
            {(title || tools) && (
              <div className="flex items-center gap-2">
                {title && <Base.Title className="min-w-0 flex-1 font-bold">{title}</Base.Title>}
                {tools && <span className="-my-1 ml-auto flex shrink-0">{tools}</span>}
              </div>
            )}
            {fill(children, () => setIsOpen(false))}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}
