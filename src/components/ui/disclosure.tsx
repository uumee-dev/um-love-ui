import { Collapsible as Base } from "@base-ui/react/collapsible";
import { cn } from "cn";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { useValue } from "../../lib/use-value";

interface DisclosureProps {
  /** card は枠のある面です。plain は枠を付けず、文の行のまま開きます（本文や記録の途中に挟むとき） */
  variant?: "card" | "plain";
  /** 開くための見出し */
  title: ReactNode;
  /** 見出しの下に出す説明 */
  description?: ReactNode;
  /**
   * 見出しの代わりに置くもの（その場で名前を変える InlineEdit など）。中を操作できるように、開閉は左の印だけで行います。
   * title には、読み上げ用の名前を文字で渡します。plain では使えません
   */
  heading?: ReactNode;
  /** 見出しの右に続ける操作（IconButton など）。クリックしても開閉しません */
  actions?: ReactNode;
  /** 見出しの右に出す補足（件数・いまの値など）。開かなくても、中身の見当が付きます */
  note?: ReactNode;
  /** 見出しの左に出すアイコン */
  icon?: ReactNode;
  /** sm は、一覧の行のように、続けて並べるときの低い形です */
  size?: "sm" | "md";
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** 見出しをクリックすると、続きが開きます。枠のある形では、開いている間、左の縁に灯りがともります */
export function Disclosure({
  variant = "card",
  title,
  description,
  heading,
  actions,
  note,
  icon,
  size = "md",
  children,
  open,
  defaultOpen = false,
  onOpenChange,
}: DisclosureProps) {
  const [isOpen, setIsOpen] = useValue(open, defaultOpen, onOpenChange);
  const isSmall = size === "sm";
  if (variant === "plain")
    return (
      <Base.Root open={isOpen} onOpenChange={setIsOpen} className="w-full min-w-0">
        <div className="flex items-center gap-1">
          <Base.Trigger
            className={cn(
              "focus-ring relative -mx-1.5 flex min-w-0 max-w-full cursor-pointer items-center gap-2 rounded-md px-1.5 text-left text-muted-foreground transition-[background-color,color] duration-(--duration-fast) hover:bg-hover hover:text-foreground pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-2 [&_svg]:size-4 [&_svg]:shrink-0",
              isSmall ? "min-h-7 text-xs" : "min-h-8 text-sm",
              // 指で押すときは、見た目の高さを変えずに、押せる範囲だけを広げる（並びの印との位置がずれないように）
              isOpen && "text-foreground",
            )}
          >
            {icon}
            <span className="min-w-0 wrap-anywhere">
              {title}
              {description && (
                <span className="block text-muted-foreground text-xs leading-relaxed">{description}</span>
              )}
            </span>
            {note && <span className="shrink-0 text-muted-foreground text-xs tabular-nums">{note}</span>}
            <ChevronRight
              aria-hidden
              className={cn("transition-[rotate] duration-(--duration-base) ease-standard", isOpen && "rotate-90")}
            />
          </Base.Trigger>
          {actions}
        </div>
        <Base.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-(--duration-base) ease-standard data-ending-style:h-0 data-starting-style:h-0">
          <div className={cn("pt-2 leading-relaxed", isSmall ? "text-xs" : "text-sm")}>{children}</div>
        </Base.Panel>
      </Base.Root>
    );
  const noteText = (
    <span className={cn("truncate text-muted-foreground text-xs tabular-nums", !heading && "max-w-[45%]")}>{note}</span>
  );
  return (
    <Base.Root
      open={isOpen}
      onOpenChange={setIsOpen}
      data-slot="disclosure"
      data-tone="primary"
      className={cn(
        "@container relative w-full overflow-clip rounded-lg bg-field transition-[box-shadow] duration-(--duration-base) [[data-slot=disclosure]+&]:mt-2",
        isOpen
          ? "shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--tone)_55%,transparent)]"
          : "shadow-[inset_0_0_0_1px_var(--border)] hover:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--tone)_55%,transparent)]",
      )}
    >
      {/* 左の縁の灯り。上から下へともり、中身の終わりまで続く */}
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-0 left-0 z-1 w-0.75 origin-top bg-tone shadow-[0_0_14px_1px_var(--tone)] transition-[scale] duration-(--duration-slow) ease-standard",
          isOpen ? "scale-y-100" : "scale-y-0",
        )}
      />
      <div
        className={cn(
          "relative flex items-center rounded-lg",
          isOpen &&
            "rounded-b-none bg-[linear-gradient(to_right,color-mix(in_oklab,var(--tone)_20%,transparent),transparent_70%)]",
        )}
      >
        <Base.Trigger
          aria-label={heading && typeof title === "string" ? title : undefined}
          className={cn(
            "focus-ring -outline-offset-2! flex cursor-pointer items-center rounded-lg text-left transition-[background-color] duration-(--duration-fast) hover:bg-hover [&_svg]:size-4 [&_svg]:shrink-0",
            isSmall
              ? "min-h-8 pointer-coarse:min-h-11 gap-2 py-1.5 pl-2.5 text-xs"
              : "min-h-13 gap-3 py-2.5 pl-4 text-sm",
            heading ? "shrink-0 pr-2" : cn("min-w-0 flex-1", isSmall ? "pr-3" : "pr-4"),
          )}
        >
          <span
            aria-hidden
            className={cn(
              "flex shrink-0 items-center justify-center rounded-sm transition-[background-color,box-shadow,color] duration-(--duration-base)",
              isSmall ? "size-5" : "size-6",
              isOpen
                ? "tone-picked text-foreground"
                : "bg-hover text-muted-foreground shadow-[inset_0_0_0_1px_var(--control-line)]",
            )}
          >
            <ChevronRight
              className={cn("transition-[rotate] duration-(--duration-base) ease-standard", isOpen && "rotate-90")}
            />
          </span>
          {!heading && (
            <>
              {icon}
              <span className="min-w-0 flex-1 wrap-anywhere">
                <span className="font-bold">{title}</span>
                {description && (
                  <span className="block pt-0.5 text-muted-foreground text-xs leading-relaxed">{description}</span>
                )}
              </span>
              {note && noteText}
            </>
          )}
        </Base.Trigger>
        {heading && (
          <>
            <div className="min-w-0 flex-1 text-sm">{heading}</div>
            {note && <span className="flex shrink-0 px-3">{noteText}</span>}
          </>
        )}
        {actions && <div className="flex shrink-0 items-center gap-1 pr-2">{actions}</div>}
      </div>
      <Base.Panel className="group/panel h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-(--duration-base) ease-standard data-ending-style:h-0 data-starting-style:h-0">
        <div className={cn("beam", isSmall ? "mx-2.5" : "mx-4")} />
        <div
          className={cn(
            "leading-relaxed transition-[opacity,translate] duration-(--duration-slow) ease-out-strong group-data-ending-style/panel:-translate-y-2 group-data-starting-style/panel:-translate-y-2 group-data-ending-style/panel:opacity-0 group-data-starting-style/panel:opacity-0",
            isSmall ? "px-2.5 py-2.5 text-xs" : "px-4 py-4 text-sm @md:pl-13",
          )}
        >
          {children}
        </div>
      </Base.Panel>
    </Base.Root>
  );
}
