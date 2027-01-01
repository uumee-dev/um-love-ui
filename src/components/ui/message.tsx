import { cn } from "cn";
import { type CSSProperties, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import type { StatusTone, Tone } from "../../lib/tone";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";

/**
 * 顔を渡さない行が混ざる並びで、本文の左端をそろえる。同じ親に顔のある行があれば顔の幅を、
 * 変更の記録（event）だけがあれば印の幅を空ける。どちらもなければ空けない。
 * LogList は 1 件ずつ data-row の div で包むので、その並びは包みを 1 段越えて見る
 */
const GUTTER =
  "hidden [:has(>[data-event])>*>&]:block [:has(>[data-event])>*>&]:w-6 [:has(>[data-face])>*>&]:block [:has(>[data-face])>*>&]:w-10! [:has(>[data-row]>[data-event])>[data-row]>*>&]:block [:has(>[data-row]>[data-event])>[data-row]>*>&]:w-6 [:has(>[data-row]>[data-face])>[data-row]>*>&]:block [:has(>[data-row]>[data-face])>[data-row]>*>&]:w-10!";

interface MessageProps {
  /**
   * 見せ方です。plain は名前と本文、card は面に載せた 1 件（tone で色を敷きます）、bubble は吹き出し、
   * event は状態の変更などの記録を 1 行で出します
   */
  variant?: "plain" | "card" | "bubble" | "event";
  /** 残した人や仕組みの名前 */
  author?: string;
  /** 残した日時 */
  time?: ReactNode;
  /** 名前の後ろに添える種類（Badge など。「社内メモ」「公開」） */
  badge?: ReactNode;
  /** 名前の色と、card・bubble に敷く色、event の印の色 */
  tone?: Tone | StatusTone;
  /** 左に置く画像（Avatar・IconTile） */
  avatar?: ReactNode;
  /** event の印にするアイコン */
  icon?: ReactNode;
  /** end は右に寄せます（自分が書いたものを吹き出しで分けるとき） */
  align?: "start" | "end";
  /** 同じ人が続けて残したとき。名前・日時・画像を省き、左の位置だけそろえます。badge は残します */
  continued?: boolean;
  /** 本文。event では、何が変わったかの 1 文です */
  children?: ReactNode;
  /** 本文の字の大きさ。lg は、1 件ずつじっくり読む長い文に使います */
  size?: "md" | "lg";
  /** 本文をこの行数までで切り、「全文を表示」で開けるようにします。本文が文字だけのときに使います */
  maxLines?: number;
  /** 本文の下に付けるもの（添付の一覧・画像・差分） */
  attachments?: ReactNode;
  /** 下に置く操作（返信・編集・メニュー） */
  actions?: ReactNode;
  /** 操作の対象として選んでいるか */
  selected?: boolean;
}

/** 本文。maxLines があれば、収まらないときだけ、全文を開くボタンを出す */
function Body({
  size,
  maxLines,
  children,
}: Required<Pick<MessageProps, "size">> & Pick<MessageProps, "maxLines" | "children">) {
  const words = useMessages().message;
  const ref = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isLong, setIsLong] = useState(false);
  const isCut = maxLines !== undefined && !isOpen;
  // 何行になるかは幅で変わるので、切った高さと中身の高さを比べる。開いた後は比べられないので、前の結果を残す
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || !isCut) return;
    const measure = () => setIsLong(element.scrollHeight > element.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [isCut, children]);
  return (
    <>
      <div
        ref={ref}
        className={cn(
          "whitespace-pre-line wrap-anywhere",
          size === "lg" ? "text-base leading-[1.75]" : "text-sm leading-relaxed",
          isCut && "line-clamp-(--lines)",
        )}
        style={isCut ? ({ "--lines": maxLines } as CSSProperties) : undefined}
      >
        {children}
      </div>
      {maxLines !== undefined && isLong && (
        <div className="-mx-2 pt-1">
          <Button variant="ghost" size="sm" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? words.less : words.more}
          </Button>
        </div>
      )}
    </>
  );
}

/** 人や仕組みが残した 1 件です。問い合わせ・コメント・社内メモ・変更の記録を、同じ並びに混ぜて読めます */
export function Message({
  variant = "plain",
  author,
  time,
  badge,
  tone = "neutral",
  avatar,
  icon,
  align = "start",
  continued = false,
  children,
  size = "md",
  maxLines,
  attachments,
  actions,
  selected = false,
}: MessageProps) {
  if (variant === "event")
    return (
      <div
        data-event=""
        data-tone={tone}
        className={cn("flex min-w-0 items-start gap-3 rounded-lg", selected && "tone-chosen")}
      >
        {/* 顔のある行がない並びでは、印の幅だけにする */}
        <span
          aria-hidden
          className="flex w-6 shrink-0 justify-center [:has(>[data-face])>*>&]:w-10 [:has(>[data-row]>[data-face])>[data-row]>*>&]:w-10"
        >
          <span className="tone-tile flex size-6 items-center justify-center rounded-full [&_svg]:size-3.5">
            {icon ?? <span className="size-1.5 rounded-full bg-current" />}
          </span>
        </span>
        <div className="min-w-0 flex-1 text-muted-foreground text-sm leading-6 wrap-anywhere">
          <span className="flex flex-wrap items-baseline gap-x-2">
            {author && <b className="text-foreground">{author}</b>}
            <span className="min-w-0">{children}</span>
            {badge}
            {time && <span className="ml-auto text-xs tabular-nums">{time}</span>}
          </span>
          {attachments && <div className="pt-1.5">{attachments}</div>}
          {actions && <div className="flex flex-wrap items-center gap-1">{actions}</div>}
        </div>
      </div>
    );

  const isEnd = align === "end";
  // 続けて残したときも、種類（社内メモなど）は省かない。色だけで区別することになる
  const header = (continued ? badge : author || time || badge) && (
    <span className={cn("flex flex-wrap items-center gap-x-2 gap-y-1", isEnd && variant !== "card" && "justify-end")}>
      {!continued && author && <b className="text-sm text-tone-ink">{author}</b>}
      {badge}
      {!continued && time && (
        // 面の中では、名前と並べずに右の端へ離す
        <span className={cn("text-muted-foreground text-xs tabular-nums", variant === "card" && "ml-auto")}>
          {time}
        </span>
      )}
    </span>
  );
  const body = children && (
    <Body size={size} maxLines={maxLines}>
      {children}
    </Body>
  );
  const extra = attachments && <div className="min-w-0 max-w-full">{attachments}</div>;
  const tint = tone !== "neutral" && "bg-[color-mix(in_oklab,var(--tone)_12%,var(--card))]";
  const tools = actions && (
    <div className={cn("flex flex-wrap items-center gap-1", isEnd && "justify-end")}>{actions}</div>
  );
  return (
    <div
      data-face={avatar !== undefined ? "" : undefined}
      data-tone={tone}
      className={cn("flex min-w-0 items-start gap-3", isEnd && "flex-row-reverse")}
    >
      {avatar !== undefined && !continued ? (
        <div className="w-10 shrink-0">{avatar}</div>
      ) : (
        !isEnd && <div className={cn("shrink-0", avatar === undefined ? GUTTER : "block w-10")} />
      )}
      <div className={cn("flex min-w-0 flex-col gap-1", isEnd ? "items-end" : "items-stretch", "flex-1")}>
        {variant === "card" ? (
          <div className={cn("surface flex w-full flex-col gap-2 px-4 py-3", tint, selected && "tone-picked")}>
            {header}
            {body}
            {extra}
          </div>
        ) : (
          <>
            {header}
            {variant === "bubble" ? (
              <div
                className={cn(
                  "max-w-[min(42rem,90%)] self-start rounded-2xl bg-muted px-4 py-2.5",
                  isEnd ? "self-end rounded-tr-sm" : "rounded-tl-sm",
                  tint,
                  selected && "tone-picked",
                )}
              >
                {body}
              </div>
            ) : (
              body && <div className={cn("rounded-md", selected && "tone-chosen -mx-2 px-2 py-1")}>{body}</div>
            )}
            {extra}
          </>
        )}
        {tools}
      </div>
    </div>
  );
}
