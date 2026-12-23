import { cn } from "cn";
import { ArrowDown } from "lucide-react";
import { type ReactNode, type Ref, useCallback, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { useStickToBottom } from "../../lib/use-stick-to-bottom";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { Empty } from "./empty";

/** 移った先を目立たせておく時間（ms） */
const MARK_TIME = 2500;

export interface LogListHandle {
  /** 指定の行を中ほどに出して目立たせ、末尾への追従をやめます。行がないときは false を返します */
  jumpTo: (id: string) => boolean;
}

interface LogListProps<Item> {
  /** 行の元。古いものから並べます */
  items: readonly Item[];
  /** 行を見分ける id */
  getId: (item: Item) => string;
  /** 1 行の中身 */
  children: (item: Item) => ReactNode;
  /** 何の一覧か（読み上げ用） */
  label: string;
  /** 一覧の高さ。"100%" は、置いた場所いっぱいです */
  height?: string;
  /** 末尾にいる間、増えた行に付いていきます。上へ戻って読んでいる間は動かしません */
  follow?: boolean;
  /** はじめに出す行の id（リンクで開いたときなど） */
  defaultTarget?: string;
  /** 末尾へ戻るボタンの名前 */
  latestLabel?: string;
  /** 1 行もないときに出すもの */
  empty?: ReactNode;
  /** jumpTo で行へ移るときに使います */
  ref?: Ref<LogListHandle>;
}

/**
 * ログや履歴のように、形のそろった行が後ろへ増えていく長い一覧です。指定の行へ移れて、増えている間も読んでいる所は動きません。
 * 長さや形の違うやり取りと、下の入力欄を置くときは MessageList を使います
 */
export function LogList<Item>({
  items,
  getId,
  children,
  label,
  height = "24rem",
  follow = true,
  defaultTarget,
  latestLabel = useMessages().logList.latest,
  empty = <Empty title={useMessages().logList.empty} />,
  ref,
}: LogListProps<Item>) {
  const { viewportRef, contentRef, isAtBottom, scrollToBottom, unstick } = useStickToBottom();
  const viewport = useRef<HTMLDivElement | null>(null);
  const [marked, setMarked] = useState<{ id: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const frame = useRef(0);

  const attach = useCallback(
    (element: HTMLDivElement | null) => {
      viewport.current = element;
      return viewportRef(element);
    },
    [viewportRef],
  );

  const jumpTo = (id: string) => {
    const element = viewport.current;
    const row = element?.querySelector<HTMLElement>(`[data-row="${CSS.escape(id)}"]`);
    if (!element || !row) return false;
    unstick();
    // scrollIntoView はページまで動くので、一覧の中だけを送る。見えていなかった行は高さが仮の値なので、
    // 描くたびに位置がずれる。動かなくなるまで（長くても 20 回）合わせ直す
    const center = (left: number, still: number) => {
      const delta =
        row.getBoundingClientRect().top -
        element.getBoundingClientRect().top -
        (element.clientHeight - row.offsetHeight) / 2;
      const before = element.scrollTop;
      element.scrollTop += delta;
      const next = Math.abs(element.scrollTop - before) < 1 ? still + 1 : 0;
      cancelAnimationFrame(frame.current);
      if (left > 0 && next < 4) frame.current = requestAnimationFrame(() => center(left - 1, next));
    };
    center(20, 0);
    clearTimeout(timer.current);
    setMarked({ id });
    timer.current = setTimeout(() => setMarked(null), MARK_TIME);
    return true;
  };
  useImperativeHandle(ref, () => ({ jumpTo }));
  // はじめの 1 回だけ。追従が末尾へ送る前に移る
  const first = useRef(defaultTarget);
  useLayoutEffect(() => {
    if (first.current !== undefined && jumpTo(first.current)) first.current = undefined;
  });

  return (
    <div className="relative w-full min-w-0" style={{ height }}>
      <div
        ref={attach}
        role="log"
        aria-label={label}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- キーボードだけでもスクロールできるように
        tabIndex={0}
        className="focus-ring surface size-full overflow-y-auto -outline-offset-2!"
      >
        <div ref={follow ? contentRef : undefined} className="py-1">
          {items.length === 0 && empty}
          {items.map((item) => {
            const id = getId(item);
            return (
              <div
                key={id}
                data-row={id}
                data-tone="primary"
                aria-current={marked?.id === id || undefined}
                className={cn(
                  // 画面の外の行は描かない。2,000 行あっても、開くのと移るのが重くならない
                  "mx-1 rounded-md px-3 py-1.5 text-sm transition-[background-color,box-shadow] duration-(--duration-slow) [contain-intrinsic-block-size:auto_2rem] [content-visibility:auto]",
                  marked?.id === id && "tone-chosen",
                )}
              >
                {children(item)}
              </div>
            );
          })}
        </div>
      </div>
      {follow && !isAtBottom && (
        <span className="surface-float absolute bottom-3 left-1/2 block -translate-x-1/2 rounded-md!">
          <Button size="sm" icon={<ArrowDown />} onClick={() => scrollToBottom("instant")}>
            {latestLabel}
          </Button>
        </span>
      )}
    </div>
  );
}
