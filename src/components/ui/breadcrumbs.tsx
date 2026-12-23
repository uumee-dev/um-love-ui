import { ChevronRight, Ellipsis } from "lucide-react";
import type { MouseEvent } from "react";
import { useMessages } from "../../locale/use-messages";
import { IconButton } from "./icon-button";
import { Menu } from "./menu";

interface BreadcrumbsProps {
  /** 上の階層から順に並べます。最後が、いまいる所です */
  items: readonly { id: string; label: string; href?: string }[];
  /** 上の階層をクリックしたときに、その id を渡して呼びます */
  onOpen: (id: string) => void;
}

/** いまいる階層と、上に戻る道です。5 段以上になると、間をメニューにまとめます */
export function Breadcrumbs({ items, onOpen }: BreadcrumbsProps) {
  const words = useMessages();
  const isLong = items.length > 4;
  const hidden = isLong ? items.slice(1, -2) : [];
  const shown = isLong ? [items[0], ...items.slice(-2)] : items;
  const link =
    "focus-ring touch-full min-w-0 max-w-64 truncate rounded-md px-1.5 py-1 text-muted-foreground transition-[background-color,box-shadow,color] duration-(--duration-base) hover:bg-hover hover:text-foreground hover:shadow-[inset_0_0_0_1px_var(--edge-light)]";
  return (
    <nav aria-label={words.breadcrumbs.label} className="min-w-0">
      <ol className="flex min-w-0 flex-wrap items-center gap-0.5 text-sm">
        {shown.map((item, index) => {
          const isCurrent = index === shown.length - 1;
          return (
            <li key={item.id} className="flex min-w-0 items-center gap-0.5">
              {/* DragMove の中では、上の階層に落として移せる */}
              {index > 0 && <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />}
              {isLong && index === 1 && (
                <>
                  <Menu
                    trigger={<IconButton label={words.breadcrumbs.between} icon={<Ellipsis />} size="sm" />}
                    items={hidden.map((entry) => ({ label: entry.label, onSelect: () => onOpen(entry.id) }))}
                  />
                  <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                </>
              )}
              {isCurrent ? (
                <span
                  title={item.label}
                  aria-current="page"
                  className="touch-full min-w-0 max-w-80 truncate rounded-md px-2 py-1 font-bold"
                >
                  {item.label}
                </span>
              ) : item.href ? (
                <a
                  data-drop-id={item.id}
                  data-drop-label={item.label}
                  href={item.href}
                  title={item.label}
                  className={link}
                  onClick={(event: MouseEvent) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                    event.preventDefault();
                    onOpen(item.id);
                  }}
                >
                  {item.label}
                </a>
              ) : (
                <button
                  type="button"
                  title={item.label}
                  data-drop-id={item.id}
                  data-drop-label={item.label}
                  className={link}
                  onClick={() => onOpen(item.id)}
                >
                  {item.label}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
