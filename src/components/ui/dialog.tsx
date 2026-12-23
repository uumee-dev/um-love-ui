import { Dialog as Base } from "@base-ui/react/dialog";
import { cn } from "cn";
import { type KeyboardEvent, type ReactElement, type ReactNode, useRef } from "react";
import { useValue } from "../../lib/use-value";
import {
  focusField,
  type FocusTarget,
  keepOnIme,
  OverlayBody,
  type OverlayContent,
  type OverlayLayout,
} from "./overlay-parts";
import { Pager } from "./pager";

const SIZES = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-3xl", xl: "max-w-5xl" };
/** 右の欄を並べるときの幅。中身の幅を保ったまま、欄の分だけ広げる */
const ASIDE_SIZES = {
  sm: "max-w-md lg:max-w-5xl",
  md: "max-w-xl lg:max-w-6xl",
  lg: "max-w-3xl lg:max-w-7xl",
  xl: "max-w-5xl lg:max-w-[90rem]",
};
/** 矢印キーを自分で使う所。ここにいる間は、前後に送らない */
const USES_ARROWS =
  "input, textarea, select, [contenteditable], [role=slider], [role=tab], [role=radio], [role=combobox], [role=listbox], [role=menu], [role=grid], [role=application]";

interface DialogProps extends OverlayLayout {
  /** ダイアログの見出し */
  title: ReactNode;
  /** 見出しの下に出す説明 */
  description?: ReactNode;
  /** 中身。関数で渡すと、閉じる操作を受け取れます。そのときは、中身に「キャンセル」などの戻る操作を置きます */
  children?: OverlayContent;
  /** 下に並べる操作。右端に、決める操作を置きます。関数で渡すと、閉じる操作を受け取れます。入力や決めることがあるときは必ず渡し、「キャンセル」も置きます。省くのは見るだけのときで、そのときに限り、外側を押すと閉じます */
  actions?: OverlayContent;
  /** 開くボタン。open を自分で持つときは省きます */
  trigger?: ReactElement<Record<string, unknown>>;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  size?: keyof typeof SIZES;
  /**
   * 一覧の中の 1 件を見せるときに渡すと、開いたまま前後に送れます。中身の量が変わってもボタンが動かないように、
   * 高さも固定します。label は 1 件の呼び方（「写真」「注文」など）です
   */
  sequence?: { index: number; total: number; onIndexChange: (index: number) => void; label?: string };
  /** 開いたときにフォーカスを置く要素。関数で false を返すと動かしません。省くと、最初の入力欄（なければ、最初に操作できるもの）に置きます */
  initialFocus?: FocusTarget;
  /** 閉じたときにフォーカスを戻す要素。関数で false を返すと動かしません。省くと、開く前にフォーカスのあった要素に戻します */
  finalFocus?: FocusTarget;
  /** 高さを、画面いっぱいに固定します。中身が入れ替わっても、枠とボタンを動かしたくないときに指定します */
  tall?: boolean;
  /**
   * 外側を押したときに閉じるか。省くと、actions がなく、children が関数でないときだけ閉じます。
   * 見るだけの中身に、次へ進む操作（「編集」など）を添えるときは true、読み落とすと困る確認では false にします
   */
  dismissible?: boolean;
  /** 答えるまで先へ進めない確認のときに alertdialog にします。読み上げが、確認だと伝えます */
  role?: "dialog" | "alertdialog";
  /** 右に並べる欄（中身を直すのを手伝うパネルなど）。広い画面では、ダイアログを広げて並べます。狭い画面では、見出しの下を覆います（開いたボタンを tools に置くと、同じボタンで閉じられます） */
  aside?: ReactNode;
}

/** 中断して、入力や答えを求めるダイアログです。見出しと操作は動かず、長い中身だけがスクロールします */
export function Dialog({
  trigger,
  open,
  onOpenChange,
  size = "md",
  title,
  description,
  children,
  actions,
  initialFocus,
  finalFocus,
  sequence,
  icon,
  tools,
  layout,
  tall = false,
  dismissible,
  role = "dialog",
  aside,
}: DialogProps) {
  const [isOpen, setIsOpen] = useValue(open, false, onOpenChange);
  const popup = useRef<HTMLDivElement>(null);
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!sequence || !step || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target instanceof Element && event.target.closest(USES_ARROWS)) return;
    const next = sequence.index + step;
    if (next >= 0 && next < sequence.total) sequence.onIndexChange(next);
  };
  return (
    // 入力や決める操作があるときは、外側を押しても閉じない（途中の内容が消えるため）。見るだけのときに限って閉じる
    <Base.Root
      open={isOpen}
      onOpenChange={keepOnIme(setIsOpen)}
      disablePointerDismissal={!(dismissible ?? (actions === undefined && typeof children !== "function"))}
    >
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal>
        <Base.Backdrop forceRender className="scrim" />
        <Base.Viewport className="fixed inset-0 z-50 flex items-end justify-center p-3 pt-14 sm:items-center sm:p-6">
          <Base.Popup
            ref={popup}
            role={role}
            initialFocus={initialFocus ?? focusField(popup)}
            finalFocus={finalFocus}
            // 端で無効になったボタンは keydown を止めるので、先に受ける
            onKeyDownCapture={onKeyDown}
            className={cn(
              "surface-float relative flex max-h-full w-full rounded-xl! outline-none transition-[opacity,scale] duration-(--duration-base) ease-out-strong data-ending-style:scale-98 data-starting-style:scale-96 data-ending-style:opacity-0 data-starting-style:opacity-0",
              aside
                ? cn(
                    "min-h-[min(40rem,100%)] max-lg:grid max-lg:grid-cols-[minmax(0,1fr)] max-lg:grid-rows-[auto_minmax(0,1fr)_auto]",
                    ASIDE_SIZES[size],
                  )
                : SIZES[size],
              sequence && "h-[min(42rem,100%)]",
              tall && "h-full",
            )}
          >
            <div
              className={cn(
                "flex min-h-0 min-w-0 flex-1 flex-col",
                aside && "max-lg:col-start-1 max-lg:row-span-3 max-lg:row-start-1 max-lg:grid max-lg:grid-rows-subgrid",
              )}
            >
              <OverlayBody
                title={title}
                description={description}
                actions={actions}
                icon={icon}
                layout={layout}
                tools={
                  (tools || sequence) && (
                    <>
                      {tools}
                      {sequence && (
                        <Pager
                          compact
                          label={sequence.label}
                          total={sequence.total}
                          page={sequence.index}
                          onChange={sequence.onIndexChange}
                        />
                      )}
                    </>
                  )
                }
                onClose={() => setIsOpen(false)}
              >
                {children}
              </OverlayBody>
            </div>
            {aside && (
              <div className="flex min-h-0 overflow-hidden bg-popover max-lg:z-10 max-lg:col-start-1 max-lg:row-span-2 max-lg:row-start-2 max-lg:rounded-b-xl max-lg:border-t lg:shrink-0 lg:rounded-r-xl lg:border-l">
                {aside}
              </div>
            )}
          </Base.Popup>
        </Base.Viewport>
      </Base.Portal>
    </Base.Root>
  );
}
