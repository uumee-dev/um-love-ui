import { cn } from "cn";
import { Check } from "lucide-react";
import { type ReactNode, useCallback, useState } from "react";
import { fitItems } from "../../lib/fit-items";
import type { StatusTone, Tone } from "../../lib/tone";
import { useElementWidth } from "../../lib/use-element-width";
import { type Unit, unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";
import { Popover } from "./popover";

interface BadgeAction {
  /** 操作の名前。読み上げと、ポインターを乗せたときの補足に使います */
  label: string;
  /** 操作を示すアイコン */
  icon: ReactNode;
  /** クリックしたときの動き */
  onClick: () => void;
}

interface BadgeProps {
  children: ReactNode;
  /** 分類には tone の 6 色を、状態には success・warning・danger・info を渡します */
  tone?: Tone | StatusTone;
  /** sm は、表の行や見出しの横に添えるときの大きさです */
  size?: "sm" | "md";
  /** 文字の左に出すアイコン */
  icon?: ReactNode;
  /** 名前に添える件数 */
  count?: number;
  /** ポインターを乗せたときに出す補足。タッチでは出ないので、読まないと困ることは書きません */
  hint?: string;
  /** 長い名前を、省略せずに折り返します */
  wrap?: boolean;
  /** 画像の上に置くときに指定します。後ろの絵が明るくても読めます */
  onImage?: boolean;
  /** 渡すと、クリックできる札になります（タグで絞り込むなど） */
  onClick?: () => void;
  /** クリックできる札で、絞り込みに使っている間は true にします */
  pressed?: boolean;
  /** 札の右に続ける小さな操作（外す・入れ替えるなど） */
  actions?: readonly BadgeAction[];
  /** クリックできる札と actions を、操作できなくします */
  disabled?: boolean;
}

const HIT = "after:absolute after:-inset-1 pointer-coarse:after:-inset-2";
const PRESS =
  "focus-ring pointer-events-auto relative cursor-pointer transition-[box-shadow] duration-(--duration-fast) hover:shadow-[inset_0_0_0_1px_var(--tone)] disabled:pointer-events-none disabled:opacity-40";

/** 分類や状態を短く示すラベルです。onClick を渡すと、絞り込みなどの操作にできます */
export function Badge({
  children,
  tone = "neutral",
  size = "md",
  icon,
  count,
  hint,
  wrap = false,
  onImage = false,
  onClick,
  pressed,
  actions = [],
  disabled = false,
}: BadgeProps) {
  const hasActions = actions.length > 0;
  const paint = onImage ? "bg-[color-mix(in_oklab,var(--tone)_26%,var(--veil))] text-tone-ink" : "tone-tile";
  const height = size === "sm" ? "min-h-5" : "min-h-6";
  // 押せない札は、塗りだけにする。枠は「押せる」の印なので、押せる札と Button だけが持つ
  const isPlain = onClick === undefined && !hasActions && !onImage;
  const look = cn(
    "inline-flex max-w-full items-center gap-1 rounded-sm font-bold",
    // tone-tile から枠を除いた塗り。後から打ち消すと、CSS の並び順に頼ることになる
    isPlain ? "bg-[color-mix(in_oklab,var(--tone)_18%,transparent)] text-tone-ink" : paint,
    height,
    size === "sm" ? "px-1.5 text-2xs [&_svg]:size-3" : "px-2 text-xs [&_svg]:size-3.5",
    wrap ? "py-0.5 text-left leading-snug" : "shrink-0",
    hasActions && "min-w-0 rounded-r-none",
  );
  const body = (
    <>
      {pressed ? <Check aria-hidden /> : icon}
      <span className={wrap ? "min-w-0 wrap-anywhere" : "truncate"}>{children}</span>
      {count !== undefined && <span className="font-normal tabular-nums opacity-75">{count}</span>}
    </>
  );
  const image = onImage ? "" : undefined;
  const label = onClick ? (
    <button
      type="button"
      data-on-image={image}
      data-tone={tone}
      title={hint}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={(event) => {
        // 行やカードを開く操作にしない
        event.stopPropagation();
        onClick();
      }}
      className={cn(look, PRESS, !hasActions && HIT, pressed && "shadow-[inset_0_0_0_1.5px_var(--tone)]")}
    >
      {body}
    </button>
  ) : (
    <span data-on-image={image} data-tone={tone} title={hint} className={look}>
      {body}
    </span>
  );
  if (!hasActions) return label;
  return (
    <span className="inline-flex max-w-full gap-px">
      {label}
      {actions.map((action) => (
        <button
          key={action.label}
          type="button"
          data-on-image={image}
          data-tone={tone}
          aria-label={action.label}
          title={action.label}
          disabled={disabled}
          onClick={(event) => {
            event.stopPropagation();
            action.onClick();
          }}
          className={cn(
            "inline-flex shrink-0 items-center px-1 last:rounded-r-sm pointer-coarse:px-2 [&_svg]:size-3",
            paint,
            height,
            PRESS,
          )}
        >
          {action.icon}
        </button>
      ))}
    </span>
  );
}

interface BadgeListItem extends Omit<BadgeProps, "children"> {
  label: string;
}

interface BadgeListProps {
  /** 並べる札 */
  items: readonly BadgeListItem[];
  /** 出す数の上限。超える分は「+N」にまとめ、クリックで見られます。"fit" は、置いた幅の 1 行に入る数です */
  max?: number | "fit";
  /** 数の単位（「人」など） */
  unit?: Unit;
}

const GAP = 4;
/** 「+99」の幅。描く前に場所を空ける */
const MORE = 40;

/** 札の並びです。多いときは、後ろを「+N」にまとめて、行の高さを保ちます */
export function BadgeList({ items, max = 3, unit = useMessages().unit }: BadgeListProps) {
  const words = useMessages();
  const isFit = max === "fit";
  const [roomRef, room] = useElementWidth<HTMLSpanElement>();
  const [widths, setWidths] = useState<readonly number[]>([]);
  // 見えない所に全部を並べて、札ごとの幅を測る（減らした後も、元に戻せるように）
  const rulerRef = useCallback((element: HTMLSpanElement | null) => {
    if (!element) return;
    const measure = () => setWidths(Array.from(element.children, (child) => (child as HTMLElement).offsetWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const isMeasured = room > 0 && widths.length === items.length;
  // 1 つも入らない幅でも、最初の札は省略して出す
  const fitting = isMeasured ? Math.max(1, fitItems(widths, room, GAP, MORE, -1).length) : items.length;
  const limit = max === "fit" ? fitting : items.length > max + 1 ? max : items.length;
  // 「+1」にするくらいなら、そのまま出す
  const shown = items.slice(0, limit);
  const rest = items.slice(limit);
  const badge = ({ label, ...item }: BadgeListItem) => (
    <Badge key={label} {...item}>
      {label}
    </Badge>
  );
  const isOnImage = items.some((item) => item.onImage);
  return (
    <span
      ref={isFit ? roomRef : undefined}
      className={cn("items-center gap-1", isFit ? "relative flex w-full min-w-0" : "inline-flex flex-wrap")}
    >
      {isFit && (
        <span aria-hidden inert className="pointer-events-none invisible absolute h-0 max-w-full overflow-hidden">
          <span ref={rulerRef} className="flex w-max gap-1">
            {items.map(badge)}
          </span>
        </span>
      )}
      {isFit
        ? shown.map((item) => (
            <span key={item.label} className={cn("flex", limit === 1 ? "min-w-0" : "shrink-0")}>
              {badge(item)}
            </span>
          ))
        : shown.map(badge)}
      {rest.length > 0 && (
        <Popover
          title={words.badge.rest(rest.length, unitFor(unit, rest.length))}
          trigger={
            <button
              type="button"
              aria-label={words.badge.showRest(rest.length, unitFor(unit, rest.length))}
              data-on-image={isOnImage ? "" : undefined}
              data-tone={isOnImage ? "neutral" : undefined}
              onClick={(event) => event.stopPropagation()}
              className={cn(
                "focus-ring pointer-events-auto relative inline-flex h-6 shrink-0 cursor-pointer items-center rounded-sm px-2 font-bold text-xs tabular-nums after:absolute after:-inset-1",
                isOnImage
                  ? "bg-[color-mix(in_oklab,var(--tone)_26%,var(--veil))] text-tone-ink"
                  : "bg-field text-muted-foreground shadow-[inset_0_0_0_1px_var(--control-line)] hover:text-foreground",
              )}
            >
              +{rest.length}
            </button>
          }
        >
          <span className="flex max-w-64 flex-wrap gap-1">
            {rest.map((item) => badge({ ...item, onImage: false }))}
          </span>
        </Popover>
      )}
    </span>
  );
}
