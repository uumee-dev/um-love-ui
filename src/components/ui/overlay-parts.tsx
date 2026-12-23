import { Dialog as Base } from "@base-ui/react/dialog";
import type { ReactNode, RefObject } from "react";
import { isImeComposing } from "../../lib/ime";
import { useMessages } from "../../locale/use-messages";
import { ScrollArea } from "./scroll-area";

/** 開く操作と閉じる操作を、中身と一緒に受け取る形。Dialog・Sheet・Popover で同じにします */
export type OverlayContent = ReactNode | ((close: () => void) => ReactNode);

export const fill = (content: OverlayContent, close: () => void) =>
  typeof content === "function" ? content(close) : content;

interface CloseDetails {
  reason: string;
  event: Event;
  cancel: () => void;
}

/** 日本語入力の変換を取り消す Esc では、閉じません。Dialog・Sheet・Popover で同じにします */
export const keepOnIme = (setIsOpen: (open: boolean) => void) => (open: boolean, details: CloseDetails) => {
  if (!open && details.reason === "escape-key" && isImeComposing(details.event as KeyboardEvent)) details.cancel();
  else setIsOpen(open);
};

/** 文字を打つ入力欄。チェックや数のつまみ、読み取り専用は、最初の行き先にしない */
const FIELDS =
  'input:not([type=hidden],[type=checkbox],[type=radio],[type=file],[type=range],[tabindex="-1"],[aria-hidden=true],:disabled,[readonly]), textarea:not(:disabled,[readonly]), [contenteditable=true]';

/**
 * 開いたときのフォーカスを、中身の最初の入力欄に置きます。入力欄がなければ、既定のままです。
 * autoFocus などで中に置いた後は動かしません。指で操作する端末は、開いた瞬間にキーボードが中身を隠すので既定のままです
 */
export const focusField = (popup: RefObject<HTMLElement | null>) => (openType: string) => {
  const root = popup.current;
  if (!root) return true;
  const focused = document.activeElement;
  if (focused instanceof HTMLElement && root.contains(focused) && focused !== root) return focused;
  if (openType === "touch" || matchMedia("(pointer: coarse)").matches) return true;
  return root.querySelector<HTMLElement>(`[data-overlay-body] :is(${FIELDS})`) ?? true;
};

/** 画面には出さない、読み上げのための閉じるボタン。画面の外側を押せない人が使う */
export function HiddenClose({ onClick }: { onClick: () => void }) {
  const words = useMessages();
  return (
    <button type="button" tabIndex={-1} onClick={onClick} className="sr-only">
      {words.close}
    </button>
  );
}

/** フォーカスを置く先。関数で false を返すと動かしません */
export type FocusTarget = RefObject<HTMLElement | null> | (() => HTMLElement | false | null);

/** Dialog と Sheet で同じ、見出しと中身の置き方 */
export interface OverlayLayout {
  /** 見出しの左に出すアイコン */
  icon?: ReactNode;
  /** 見出しの右に置く操作や印（前後に送るボタン・状態の Badge など） */
  tools?: ReactNode;
  /**
   * 中身の置き方。scroll は、余白を付けて、長い中身だけをスクロールします。fill は、余白を付けずに高さいっぱいに広げ、
   * スクロールは中身に任せます（自分でスクロールする一覧など）。bare は、さらに見出しも出しません（中身が見出しを持つとき。title は読み上げに使います）
   */
  layout?: "scroll" | "fill" | "bare";
}

interface OverlayBodyProps extends OverlayLayout {
  title: ReactNode;
  description?: ReactNode;
  children?: OverlayContent;
  actions?: OverlayContent;
  onClose: () => void;
}

/**
 * Dialog と Sheet の中身。見出しと操作は動かさず、間だけをスクロールします。
 * 閉じるだけのボタンは、見出しにも下の段にも置かない。見るだけの中身（actions なし）に限り、外側を押すと閉じる。読み上げで使う人のために、見えないボタンだけを残す
 */
export function OverlayBody({
  title,
  description,
  children,
  actions,
  onClose,
  icon,
  tools,
  layout = "scroll",
}: OverlayBodyProps) {
  const body = fill(children, onClose);
  return (
    <>
      <header className={layout === "bare" ? "sr-only" : "flex items-start gap-3 px-6 pt-5 pb-3"}>
        {icon && <span className="flex h-6.5 shrink-0 items-center text-primary-ink [&_svg]:size-5">{icon}</span>}
        <div className="min-w-0 flex-1 wrap-anywhere">
          <Base.Title className="font-bold text-lg leading-snug">{title}</Base.Title>
          {description && (
            // 改行はそのまま出す。長い説明は、操作の段を押し出さないように、この中で送る
            <Base.Description className="max-h-[40dvh] overflow-y-auto whitespace-pre-line pt-1 text-muted-foreground text-sm leading-relaxed">
              {description}
            </Base.Description>
          )}
        </div>
        {tools && <span className="-my-1 flex min-h-8 shrink-0 items-center gap-1">{tools}</span>}
      </header>
      {/* 続きがある端は薄れる。見出しと操作の段は、外に残る */}
      {body && (
        <div className="flex min-h-0 flex-1 flex-col">
          {layout === "scroll" ? (
            <ScrollArea>
              <div data-overlay-body="" className="px-6 pt-1 pb-[calc(1.5rem+var(--toast-space,0px))]">
                {body}
              </div>
            </ScrollArea>
          ) : (
            <div data-overlay-body="" className="flex min-h-0 flex-1 flex-col">
              {body}
            </div>
          )}
        </div>
      )}
      {actions && (
        <footer data-toast-avoid="" className="mt-auto flex flex-wrap justify-end gap-2 border-t px-6 py-3.5">
          {fill(actions, onClose)}
        </footer>
      )}
      <HiddenClose onClick={onClose} />
    </>
  );
}
