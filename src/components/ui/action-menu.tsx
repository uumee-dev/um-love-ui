import { Menu as Base } from "@base-ui/react/menu";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { Ellipsis } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ButtonBase } from "./button";
import { MenuPanel, type MenuEntry } from "./menu";
import { TooltipPopup } from "./tooltip";

interface ActionMenuProps {
  /** 読み上げとツールチップに使う名前 */
  label: string;
  /** 開いて出す操作の一覧 */
  items: () => readonly MenuEntry[];
}

/**
 * 行やカードの「…」。何十件も並ぶので、触れるまではボタンだけを描き、メニューとツールチップは後から足します。
 * ボタンの要素は入れ替えないので、最初のクリック・フォーカス・タッチから開きます。公開しません
 */
export function ActionMenu({ label, items }: ActionMenuProps) {
  const button = useRef<HTMLButtonElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isTipWanted, setIsTipWanted] = useState(false);
  const [isTipOpen, setIsTipOpen] = useState(false);
  useEffect(() => {
    if (!isTipWanted) return;
    const timer = setTimeout(() => setIsTipOpen(true), 400);
    return () => {
      clearTimeout(timer);
      setIsTipOpen(false);
    };
  }, [isTipWanted]);
  const popup = useRef<HTMLDivElement>(null);
  const isByKey = useRef(false);
  // キーで開いたときは、トリガーのある Menu と同じように、最初の項目にフォーカスを移す
  useEffect(() => {
    if (!isOpen || !isByKey.current) return;
    // 開いた面がフォーカスを受けた後に移す
    const timer = setTimeout(() => popup.current?.querySelector<HTMLElement>("[role^=menuitem]")?.focus(), 50);
    return () => clearTimeout(timer);
  }, [isOpen]);
  const open = (next: boolean) => {
    setIsReady(true);
    setIsTipWanted(false);
    setIsOpen(next);
  };
  return (
    <>
      <ButtonBase
        ref={button}
        square
        size="sm"
        variant="ghost"
        data-tone="primary"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onPointerEnter={(event) => {
          setIsReady(true);
          if (event.pointerType === "mouse") setIsTipWanted(true);
        }}
        onPointerLeave={() => setIsTipWanted(false)}
        onPointerDown={() => {
          setIsReady(true);
          setIsTipWanted(false);
        }}
        onFocus={(event) => {
          setIsReady(true);
          if (event.currentTarget.matches(":focus-visible")) setIsTipWanted(true);
        }}
        onBlur={() => setIsTipWanted(false)}
        onClick={(event) => {
          isByKey.current = event.detail === 0;
          open(!isOpen);
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          isByKey.current = true;
          open(true);
        }}
      >
        <Ellipsis />
      </ButtonBase>
      {isReady && (
        <>
          <BaseTooltip.Root open={isTipOpen && !isOpen} onOpenChange={(next) => !next && setIsTipWanted(false)}>
            <TooltipPopup text={label} anchor={button} />
          </BaseTooltip.Root>
          <Base.Root
            modal={false}
            open={isOpen}
            onOpenChange={(next, details) => {
              // 開いたボタンを押し直したときは、ボタンの onClick だけで閉じる（外を押した扱いで閉じると、すぐ開き直す）
              const event = details.event as Event & { relatedTarget?: EventTarget | null };
              const at = details.reason === "focus-out" ? event.relatedTarget : event.target;
              if (!next && at instanceof Node && button.current?.contains(at)) details.cancel();
              else setIsOpen(next);
            }}
          >
            <MenuPanel items={items()} anchor={button} label={label} popupRef={popup} />
          </Base.Root>
        </>
      )}
    </>
  );
}
