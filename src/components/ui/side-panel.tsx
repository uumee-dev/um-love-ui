import { Popover as Base } from "@base-ui/react/popover";
import { cn } from "cn";
import { ChevronDown, PanelLeft } from "lucide-react";
import { createContext, type ReactNode, useCallback, useContext, useLayoutEffect, useRef, useState } from "react";
import { clamp, readWidth } from "../../lib/panel-size";
import { SideButtonContext } from "../../lib/side-button";
import { useElementWidth } from "../../lib/use-element-width";
import { useStored } from "../../lib/use-stored";
import { useValue } from "../../lib/use-value";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { fill, type OverlayContent } from "./overlay-parts";
import { ResizeHandle } from "./resize-handle";

/** SidePanel の中か。中に置いた ListToolbar と SavedViews は、縦の並びになる */
export const InSidePanel = createContext(false);

interface SidePanelProps {
  /** パネルの名前。広い場所の欄と、狭い場所の開くボタンの名前になります */
  label: string;
  /** 左に置く中身（フォルダの一覧・絞り込み・目次・設定の項目など）。関数で渡すと、狭い場所で、開いたパネルを閉じる操作を受け取れます */
  panel: OverlayContent;
  /** 本体 */
  children: ReactNode;
  /** 狭い場所で出す、開くボタンの文字。省くと label です。いま選んでいる項目の名前を渡すと、開かなくても分かります */
  buttonLabel?: string;
  /** 開くボタンの左に出すアイコン */
  buttonIcon?: ReactNode;
  /** 開くボタンに添える数（当てている絞り込みの数など）。0 のときは出しません */
  badge?: number;
  /** 狭い場所で、開くボタンを出しません（一覧の 1 件を開いている間など） */
  buttonHidden?: boolean;
  /** 置いた場所の高さいっぱいに広げます。本体が自分でスクロールする画面（AppFrame の fill の中など）で指定します */
  fill?: boolean;
  /** 狭い場所で、開いているか */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 幅を覚える名前。渡したときだけ覚えます。画面ごとに違う名前にします */
  storageKey?: string | null;
}

/**
 * 狭い場所で SidePanel を開くボタンです。本体の好きな場所に置くと、そこに出ます（見出しが PageHeader ではない画面で使います）。
 * 広い場所では、パネルがいつも出ているので、何も出しません
 */
export function SidePanelButton() {
  const side = useContext(SideButtonContext);
  const claim = side?.claim;
  useLayoutEffect(() => claim?.(), [claim]);
  return side?.button;
}

/** 幅（px）。WIDE より狭い場所では、ボタンで開閉する */
const PANEL = { default: 248, min: 176, max: 400 };
const WIDE = 704;

/**
 * ページの左の補助（絞り込み・フォルダ・目次など）と本体です。広い場所ではいつも出し、境界線を引くと幅が変わります。
 * ナビと見分けられるように、面は敷かず、本体との間を線 1 本で分けます。
 * 狭い場所では、ボタンで開き、同じボタンで閉じます。開いている間も、後ろの一覧は見えて操作できます。ボタンは、本体の PageHeader の操作に並びます（PageHeader がなければ、本体の上に置きます）
 */
export function SidePanel({
  label,
  panel,
  children,
  buttonLabel,
  buttonIcon = <PanelLeft />,
  badge = 0,
  buttonHidden = false,
  fill: isFill = false,
  open,
  onOpenChange,
  storageKey = null,
}: SidePanelProps) {
  const words = useMessages();
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [saved, save] = useStored(storageKey, (value) => readWidth(value, PANEL.min, PANEL.max));
  const [drag, setDrag] = useState<number>();
  const [isOpen, setIsOpen] = useValue(open, false, onOpenChange);
  const start = useRef(0);
  // 開いたパネルを、枠の中身の範囲に収める。スマホの下のメニューを塞がない
  const [room, setRoom] = useState<Element | null>(null);
  const place = useCallback((element: HTMLSpanElement | null) => setRoom(element?.closest("main") ?? null), []);
  const max = Math.max(PANEL.min, Math.min(PANEL.max, width * 0.4));
  const size = clamp(drag ?? saved ?? PANEL.default, PANEL.min, max);
  const isWide = width >= WIDE;
  // 開くボタンは、本体に見出し（PageHeader）があればそこに並べる
  const [claims, setClaims] = useState(0);
  const isClaimed = claims > 0;
  const claim = useCallback(() => {
    setClaims((count) => count + 1);
    return () => setClaims((count) => count - 1);
  }, []);
  const button = width > 0 && !isWide && !buttonHidden && (
    <Base.Trigger
      render={
        <Button icon={buttonIcon} aria-label={buttonLabel === undefined ? undefined : `${label}: ${buttonLabel}`}>
          {buttonLabel ?? label}
          {badge > 0 && <span className="count-chip bg-primary text-primary-foreground">{badge}</span>}
          <ChevronDown
            aria-hidden
            className={cn(
              "size-4 text-muted-foreground transition-[rotate] duration-(--duration-base)",
              isOpen && "rotate-180",
            )}
          />
        </Button>
      }
    />
  );
  // 本体は、広いときと狭いときで同じ場所に置く。分けて書くと、幅が変わるたびに本体の状態が消える
  return (
    <Base.Root
      open={isOpen && !isWide}
      onOpenChange={(next, details) => {
        // 一覧を見ながら条件を変えられるように、外側を押しても閉じない。閉じるのは、開いた同じボタン
        if (!next && (details.reason === "outside-press" || details.reason === "focus-out")) return;
        setIsOpen(next);
      }}
    >
      <div
        ref={ref}
        className={cn(
          "flex w-full min-w-0",
          isWide ? "items-stretch" : "flex-col gap-3",
          isFill ? "h-full min-h-0" : "flex-1",
        )}
      >
        {width === 0 ? null : isWide ? (
          <aside aria-label={label} style={{ width: size }} className="min-h-0 shrink-0">
            {/* 本体を送っても、ついてくる。線は、中身が少なくても本体の下の端か、画面の下の端まで引く */}
            <div className="sticky top-4 flex max-h-[min(100%,calc(100dvh-var(--app-header-height)-2rem))] min-h-[min(100%,calc(100dvh-var(--app-header-height)-2rem))] flex-col overflow-y-auto border-r pr-5 pb-1">
              <InSidePanel value={true}>{fill(panel, () => setIsOpen(false))}</InSidePanel>
            </div>
          </aside>
        ) : button && !isClaimed ? (
          <div>{button}</div>
        ) : null}
        {width > 0 && isWide ? (
          <ResizeHandle
            label={words.widthOf(label)}
            value={size}
            min={PANEL.min}
            max={max}
            onStart={() => {
              start.current = size;
              setDrag(size);
            }}
            onMove={(delta) => setDrag(clamp(start.current + delta, PANEL.min, max))}
            onEnd={() =>
              setDrag((now) => {
                if (now !== undefined) save(Math.round(now));
                return undefined;
              })
            }
            onReset={() => save(undefined)}
          />
        ) : null}
        <div
          className={cn("min-w-0 flex-1", isWide && "pl-5", isFill ? "min-h-0" : "flex flex-col *:w-full *:min-w-0")}
        >
          <SideButtonContext value={{ button, claim }}>{children}</SideButtonContext>
        </div>
        <span ref={place} hidden />
        <Base.Portal>
          <Base.Positioner
            side="bottom"
            align="end"
            sideOffset={8}
            collisionPadding={8}
            collisionBoundary={room ?? undefined}
            className="z-40"
          >
            <Base.Popup
              aria-label={label}
              className="surface-float float-motion flex max-h-(--available-height) w-88 max-w-(--available-width) flex-col overflow-y-auto overscroll-contain p-4 outline-none"
            >
              <InSidePanel value={true}>{fill(panel, () => setIsOpen(false))}</InSidePanel>
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </div>
    </Base.Root>
  );
}
