import { cn } from "cn";
import { ChevronRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import type { Tone } from "../../lib/tone";
import { type Unit, unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";
import { Highlight } from "./highlight";
import { type LinkRender, PressFace } from "./press-face";

interface ListItemProps extends Omit<
  ComponentProps<"button">,
  "title" | "type" | "children" | "className" | "onClick"
> {
  /** 行の見出し */
  title: string;
  /** タイトルの下の文。入りきらない分は省略します */
  description?: string;
  /** 文を出す行数 */
  lines?: 1 | 2;
  /** タイトル・文・右上の補足を、省略せずに折り返します（ファイルの場所・エラーの文など、最後まで読まないと困るもの） */
  wrap?: boolean;
  /** sm は、左の欄や開いた中身のような狭い所に、続けて並べるときの低い形です */
  size?: "sm" | "md";
  /** タイトルを等幅の文字にします（ファイルの名前・値の場所など） */
  mono?: boolean;
  /**
   * 1 件を面で囲みます。文の量や、下に置く中身（footer・tags）が行ごとに違う一覧で、どこまでが 1 件かを形で分けます。
   * 続けて並べると、間が空きます。Panel などの面の上に置きます
   */
  framed?: boolean;
  /** 左に置くもの（Avatar・IconTile・アイコン） */
  icon?: ReactNode;
  /** 右上の補足（日時・置き場所など） */
  meta?: ReactNode;
  /** 下に並べる種類や状態（Badge） */
  tags?: ReactNode;
  /** いちばん下に、タイトルの左の端にそろえて置くもの（進み具合の Meter・小さい画像など）。中に、押せるものは置きません */
  footer?: ReactNode;
  /** タイトルと文の中で強調する語（検索結果） */
  highlight?: readonly string[];
  /** 右下に出す件数。0 のときは出しません */
  count?: number;
  /** 件数の呼び方（読み上げ用。「未読」「未対応」など） */
  countLabel?: Unit;
  /** 開けない理由（「削除されました」など）。渡すと、点線の枠にしてクリックできなくします */
  unavailable?: string;
  /** 行の右に置く操作（IconButton・Menu）。行のクリックとは分かれます */
  action?: ReactNode;
  /** いま開いている項目か */
  current?: boolean;
  /**
   * すぐ下に中身を開く行で、いま開いているか。渡すと、左に開く印を出し、読み上げでも分かります。
   * 開いた中身は、行のすぐ後に自分で置きます
   */
  expanded?: boolean;
  /** 開いているときと、ポインターを乗せたときの光の色 */
  tone?: Tone;
  /** 行をクリックしたときに呼びます。省くと、読むだけの行になります */
  onOpen?: () => void;
  /** 行をリンクにするときの要素（<a href="…" /> やルーターのリンク） */
  render?: LinkRender;
  /** 行をクリックできなくします。読ませるだけの行は、onOpen を省きます */
  disabled?: boolean;
  /** クリックすると何が起きるかの補足。ポインターを乗せたときに出ます */
  hint?: string;
}

/**
 * 一覧の 1 行です。検索結果・関連するもの・添付・受け取ったものの一覧で、タイトル・文・補足の位置がそろいます。
 * Popover の trigger にもできます
 */
export function ListItem({
  title,
  description,
  lines = 1,
  wrap = false,
  size = "md",
  mono = false,
  framed = false,
  icon,
  meta,
  tags,
  footer,
  highlight = [],
  count = 0,
  countLabel = useMessages().unit,
  unavailable,
  action,
  current = false,
  expanded,
  tone = "primary",
  onOpen,
  render,
  hint,
  ...trigger
}: ListItemProps) {
  const note = unavailable ?? description;
  const isSmall = size === "sm";
  // Popover などが trigger に渡す onClick は、型には出さずに受け取る
  const onTrigger = (trigger as ComponentProps<"button">).onClick;
  const opens = (onOpen ?? render ?? onTrigger) !== undefined && unavailable === undefined;
  const body = (
    <>
      {expanded !== undefined && (
        <ChevronRight
          aria-hidden
          className={cn("transition-[rotate] duration-(--duration-base) ease-standard", expanded && "rotate-90")}
        />
      )}
      {icon}
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span
            title={title}
            className={cn(
              "touch-full min-w-0 flex-1",
              wrap ? "wrap-anywhere" : "truncate",
              isSmall ? "text-[0.8125rem] leading-5" : "text-sm",
              mono && "font-mono",
              (current || count > 0) && "font-bold",
            )}
          >
            <Highlight words={highlight}>{title}</Highlight>
          </span>
          {meta && (
            <span
              title={typeof meta === "string" ? meta : undefined}
              className={cn(
                "touch-full max-w-[45%] shrink-0 text-2xs text-muted-foreground tabular-nums",
                wrap ? "text-right wrap-anywhere" : "truncate",
              )}
            >
              {meta}
            </span>
          )}
        </span>
        {(note !== undefined || count > 0) && (
          <span className="flex min-h-5 items-center gap-2">
            <span
              title={note}
              className={cn(
                "touch-full min-w-0 flex-1 text-muted-foreground text-xs leading-relaxed wrap-anywhere",
                !wrap && (lines === 2 ? "line-clamp-2" : "line-clamp-1"),
              )}
            >
              {note && <Highlight words={highlight}>{note}</Highlight>}
            </span>
            {count > 0 && (
              <span className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1.5 font-bold text-2xs text-primary-foreground tabular-nums">
                <span className="sr-only">{unitFor(countLabel, count)} </span>
                {count > 99 ? "99+" : count}
              </span>
            )}
          </span>
        )}
        {tags && <span className="flex flex-wrap gap-1 pt-1">{tags}</span>}
        {footer && <span className="block pt-1.5">{footer}</span>}
      </span>
    </>
  );
  const row = cn(
    "flex min-w-0 flex-1 rounded-lg text-left [&>svg]:shrink-0 [&>svg]:text-muted-foreground",
    isSmall ? "gap-2 px-2 py-1.5 pointer-coarse:py-2.5 [&>svg]:size-3.5" : "gap-3 px-3 py-2.5 [&>svg]:size-4",
    // 折り返す行は、印を 1 行目の高さにそろえる
    wrap ? "items-start [&>svg]:mt-0.75" : "items-center",
  );
  return (
    <div
      data-tone={tone}
      data-slot="list-item"
      data-framed={framed ? "" : undefined}
      className={cn(
        "flex w-full min-w-0 items-center rounded-lg transition-[background-color,box-shadow] duration-(--duration-base)",
        // 面で囲む形は、離れて並ぶカードと同じ光り方にする。縁は、押せる行だけ Button の outline と同じ濃さ（押せる印）
        framed
          ? cn(
              "bg-field [&+[data-framed]]:mt-2",
              current
                ? "tone-picked"
                : opens && !trigger.disabled
                  ? "shadow-[inset_0_0_0_1px_var(--control-line)] hover:bg-hover-2 hover:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--row-light,var(--primary-ink))_70%,transparent)]"
                  : // 「なかった」の点線は、実線の縁と重ねない（点線が読み取れなくなる）
                    unavailable === undefined && "shadow-[inset_0_0_0_1px_var(--border)]",
            )
          : current
            ? "tone-chosen"
            : opens && !trigger.disabled && "row-glow",
        tone !== "primary" && "[--row-light:var(--tone)]",
        unavailable !== undefined && "border border-dashed text-muted-foreground",
      )}
    >
      {opens ? (
        <PressFace
          render={render}
          title={hint}
          // 別のページへ移る行だけを page にする
          aria-current={current ? (render ? "page" : "true") : undefined}
          aria-expanded={expanded}
          {...trigger}
          onClick={(event) => {
            onOpen?.();
            onTrigger?.(event);
          }}
          className={cn(
            row,
            "focus-ring cursor-pointer -outline-offset-2! disabled:cursor-default disabled:opacity-45",
          )}
        >
          {body}
        </PressFace>
      ) : (
        <div className={row}>{body}</div>
      )}
      {action && <span className="flex shrink-0 items-center gap-1 pr-2">{action}</span>}
    </div>
  );
}
