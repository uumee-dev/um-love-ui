import { Dialog as Base } from "@base-ui/react/dialog";
import { cn } from "cn";
import { type ReactElement, type ReactNode, useRef } from "react";
import { useValue } from "../../lib/use-value";
import {
  focusField,
  type FocusTarget,
  keepOnIme,
  OverlayBody,
  type OverlayContent,
  type OverlayLayout,
} from "./overlay-parts";

const SIDES = {
  left: "inset-y-0 left-0 w-[calc(100%-3.5rem)] data-starting-style:-translate-x-full data-ending-style:-translate-x-full",
  // 狭い画面でも、押して閉じるための外側を残す
  right:
    "inset-y-0 right-0 w-[calc(100%-3.5rem)] data-starting-style:translate-x-full data-ending-style:translate-x-full",
  bottom:
    "inset-x-0 bottom-0 mx-auto max-h-[85dvh] w-full data-starting-style:translate-y-full data-ending-style:translate-y-full",
};
/** 出す側ごとの幅。省いたときは、左は sm（移動の一覧向け）、ほかは md です */
const WIDTHS = { sm: "max-w-xs", md: "max-w-md", lg: "max-w-3xl", xl: "max-w-5xl" };
const BOTTOM_WIDTHS = { sm: "max-w-md", md: "max-w-2xl", lg: "max-w-4xl", xl: "max-w-6xl" };

interface SheetProps extends OverlayLayout {
  /** シートの見出し */
  title: ReactNode;
  /** 見出しの下に出す説明 */
  description?: ReactNode;
  /** 中身。関数で渡すと、閉じる操作を受け取れます。そのときは、中身に「キャンセル」などの戻る操作を置きます */
  children?: OverlayContent;
  /** 下に並べる操作。関数で渡すと、閉じる操作を受け取れます。入力や決めることがあるときは必ず渡し、「キャンセル」も置きます。省くのは見るだけのときで、そのときに限り、外側を押すと閉じます */
  actions?: OverlayContent;
  /** 開くボタン。open を自分で持つときは省きます */
  trigger?: ReactElement<Record<string, unknown>>;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 出す側 */
  side?: keyof typeof SIDES;
  /** 幅の上限。列の多い明細の表は lg か xl にします。狭い画面では、外側を少し残して広げます */
  size?: keyof typeof WIDTHS;
  /** 後ろの画面をぼかさず、薄く暗くするだけにします。後ろを読みながら使うときに指定します。開いている間、後ろは操作できません */
  seeThrough?: boolean;
  /** 幅を CSS の値で決めます（"min(24rem, 40vw)" など）。境界線のドラッグなどで、幅を自分で持つときに渡します。省くと size に従います。狭い画面では、外側を少し残します */
  width?: string;
  /**
   * false にすると、開いている間も後ろを操作できます。幕を敷かず、外側を押しても閉じません（Esc と、中の操作で閉じます）。
   * 後ろの入力を手伝う欄など、並べて使うものに指定し、閉じるボタンを中身に置きます。AppFrame のヘッダーの下に出します
   */
  modal?: boolean;
  /** 開いたときにフォーカスを置く要素。関数で false を返すと動かしません。省くと、最初の入力欄（なければ、最初に操作できるもの）に置きます */
  initialFocus?: FocusTarget;
  /** 閉じたときにフォーカスを戻す要素。関数で false を返すと動かしません。省くと、開く前にフォーカスのあった要素に戻します */
  finalFocus?: FocusTarget;
}

/** 画面の端から出す、補助の内容です。trigger・title・description・children・actions の渡し方は Dialog と同じです */
export function Sheet({
  trigger,
  open,
  onOpenChange,
  side = "right",
  size = side === "left" ? "sm" : "md",
  title,
  description,
  children,
  actions,
  seeThrough = false,
  width,
  modal = true,
  initialFocus,
  finalFocus,
  icon,
  tools,
  layout,
}: SheetProps) {
  const [isOpen, setIsOpen] = useValue(open, false, onOpenChange);
  const popup = useRef<HTMLDivElement>(null);
  return (
    // 入力や決める操作があるときは、外側を押しても閉じない（途中の内容が消えるため）。見るだけのときに限って閉じる
    <Base.Root
      open={isOpen}
      onOpenChange={keepOnIme(setIsOpen)}
      modal={modal}
      disablePointerDismissal={!modal || actions !== undefined || typeof children === "function"}
    >
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal>
        {modal && (
          <Base.Backdrop forceRender className={cn("scrim", seeThrough && "bg-veil/30! backdrop-blur-none!")} />
        )}
        <Base.Popup
          ref={popup}
          initialFocus={initialFocus ?? focusField(popup)}
          finalFocus={finalFocus}
          style={width === undefined ? undefined : { width: `min(${width}, 100% - 3.5rem)`, maxWidth: "none" }}
          className={cn(
            "surface-float fixed z-50 flex flex-col rounded-none! outline-none transition-[translate] duration-(--duration-slow) ease-standard data-ending-style:duration-(--duration-base)",
            side === "bottom" && "rounded-t-xl!",
            !modal && side !== "bottom" && "z-40! top-(--app-header-height)!",
            SIDES[side],
            (side === "bottom" ? BOTTOM_WIDTHS : WIDTHS)[size],
          )}
        >
          <OverlayBody
            title={title}
            description={description}
            actions={actions}
            icon={icon}
            tools={tools}
            layout={layout}
            onClose={() => setIsOpen(false)}
          >
            {children}
          </OverlayBody>
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  );
}
