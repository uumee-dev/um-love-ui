import { cn } from "cn";
import { ArrowDown } from "lucide-react";
import { Children, type ReactNode } from "react";
import { useStickToBottom } from "../../lib/use-stick-to-bottom";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { Empty } from "./empty";

interface MessageListProps {
  /** Message・Divider を、古いものから並べます */
  children?: ReactNode;
  /** 下に置く入力欄（Composer・SuggestionList） */
  footer?: ReactNode;
  /** 一覧の高さ。"100%" は置いた場所いっぱいで中がスクロールし、"auto" はページの流れに沿って伸びます */
  height?: string;
  /** 何の一覧か（読み上げ用） */
  label?: string;
  /** 末尾へ戻るボタンの名前 */
  latestLabel?: string;
  /** 1 件もないときに出すもの */
  empty?: ReactNode;
}

/**
 * 古い順に並ぶやり取りや記録を読む場所です。末尾にいる間は増えた分に付いていき、
 * 上へ戻って読んでいる間は動かしません
 */
export function MessageList({
  children,
  footer,
  height = "100%",
  label = useMessages().messageList.label,
  latestLabel = useMessages().logList.latest,
  empty = <Empty title={useMessages().logList.empty} />,
}: MessageListProps) {
  const { viewportRef, contentRef, isAtBottom, scrollToBottom } = useStickToBottom();
  const flows = height === "auto";
  const content = Children.toArray(children).length === 0 ? empty : children;
  if (flows)
    return (
      <div className="flex w-full min-w-0 flex-col gap-4">
        <div role="log" aria-label={label} className="flex flex-col gap-5">
          {content}
        </div>
        {footer}
      </div>
    );
  return (
    <div className="relative flex w-full min-w-0 flex-col" style={{ height }}>
      <div
        ref={viewportRef}
        role="log"
        aria-label={label}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- キーボードだけでもスクロールできるように
        tabIndex={0}
        className="focus-ring min-h-0 flex-1 overflow-y-auto -outline-offset-2!"
      >
        <div ref={contentRef} className="flex w-full flex-col gap-5 px-4 py-4">
          {content}
        </div>
      </div>
      <div className="relative px-4">
        <div
          className={cn(
            "absolute -top-11 left-1/2 z-1 -translate-x-1/2 transition-opacity duration-(--duration-base)",
            isAtBottom && "pointer-events-none invisible opacity-0",
          )}
        >
          <span className="surface-float block rounded-md!">
            <Button size="sm" icon={<ArrowDown />} onClick={() => scrollToBottom()}>
              {latestLabel}
            </Button>
          </span>
        </div>
        {footer && <div className="pt-2 pb-4">{footer}</div>}
      </div>
    </div>
  );
}
