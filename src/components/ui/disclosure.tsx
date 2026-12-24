import { Collapsible as Base } from "@base-ui/react/collapsible";
import { cn } from "cn";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { useValue } from "../../lib/use-value";

interface DisclosureProps {
  /** 開くための見出し */
  title: ReactNode;
  /** 見出しの下に出す説明 */
  description?: ReactNode;
  /**
   * 見出しの代わりに置くもの（その場で名前を変える InlineEdit など）。中を操作できるように、開閉は右の印だけで行います。
   * title には、読み上げ用の名前を文字で渡します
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

/**
 * 見出しをクリックすると、続きが開きます。続けて並べたときに名前が左端でそろうように、開く印は右に薄く置きます。
 * 開いている間は、見出しと中身が 1 枚の面になります
 */
export function Disclosure({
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
        "@container w-full overflow-clip rounded-lg transition-[background-color,box-shadow] duration-(--duration-base) [[data-slot=disclosure]+&]:mt-2",
        isOpen
          ? "bg-[color-mix(in_oklab,var(--tone)_8%,var(--field))] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--tone)_55%,transparent)]"
          : "bg-field shadow-[inset_0_0_0_1px_var(--border)] hover:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--tone)_55%,transparent)]",
      )}
    >
      <div className="flex items-center">
        {heading && (
          <>
            <div className={cn("min-w-0 flex-1 text-sm", isSmall ? "pl-2.5" : "pl-4")}>{heading}</div>
            {note && <span className="flex shrink-0 pl-3">{noteText}</span>}
          </>
        )}
        <Base.Trigger
          aria-label={heading && typeof title === "string" ? title : undefined}
          className={cn(
            "focus-ring -outline-offset-2! flex cursor-pointer items-center rounded-lg text-left transition-[background-color] duration-(--duration-fast) hover:bg-hover [&_svg]:size-4 [&_svg]:shrink-0",
            isSmall ? "min-h-8 pointer-coarse:min-h-11 gap-2 py-1.5 text-xs" : "min-h-13 gap-3 py-2.5 text-sm",
            heading ? "shrink-0" : "min-w-0 flex-1",
            isSmall ? "px-2.5" : "px-4",
          )}
        >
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
          <ChevronDown
            aria-hidden
            className={cn(
              "text-muted-foreground transition-[rotate,opacity] duration-(--duration-base) ease-standard",
              isOpen ? "rotate-180" : "opacity-60",
            )}
          />
        </Base.Trigger>
        {actions && <div className="flex shrink-0 items-center gap-1 pr-2">{actions}</div>}
      </div>
      <Base.Panel className="group/panel h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-(--duration-base) ease-standard data-ending-style:h-0 data-starting-style:h-0">
        <div
          className={cn(
            "leading-relaxed transition-[opacity,translate] duration-(--duration-slow) ease-out-strong group-data-ending-style/panel:-translate-y-2 group-data-starting-style/panel:-translate-y-2 group-data-ending-style/panel:opacity-0 group-data-starting-style/panel:opacity-0",
            isSmall ? "px-2.5 pt-1 pb-2.5 text-xs" : "px-4 pt-1 pb-4 text-sm",
          )}
        >
          {children}
        </div>
      </Base.Panel>
    </Base.Root>
  );
}
