import { cn } from "cn";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { clampPage, needsPager, pageSizes, pageWindow } from "../../lib/page";
import { useElementWidth } from "../../lib/use-element-width";
import { type Unit, unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";
import { IconButton } from "./icon-button";
import { Menu, type MenuEntry } from "./menu";
import { Select } from "./select";

const SIZES: readonly number[] = [10, 25, 50, 100];
/** 番号の一覧を開けるのは、この数まで。超えると一覧が長すぎて選べないので、番号を書く欄にする */
const LISTED = 200;

interface PagerProps {
  /** すべての件数。分からないときは省いて、hasNext を渡します */
  total?: number;
  /** total を省いたときの、続きがあるか */
  hasNext?: boolean;
  /** いまのページ（0 から） */
  page: number;
  /** 1 ページの件数。1 にすると、版・案・写真などを 1 件ずつ送ります */
  pageSize?: number;
  /** ページか、1 ページの件数が変わったときに呼びます。件数を変えると、最初のページに戻ります */
  onChange: (page: number, pageSize: number) => void;
  /** 件数の単位（「人」「点」など） */
  unit?: Unit;
  /** 1 ページの件数の選択肢。小さい順に渡します。空の配列では、選ぶ所を出しません */
  sizes?: readonly number[];
  /** 前後のボタンと「3 / 48」だけの短い形にします。数をクリックすると、一覧から選べます */
  compact?: boolean;
  /** 送る 1 つの呼び方（「版」「写真」など）。ボタンの名前に使います */
  label?: string;
  /** 一覧に出す、1 つずつの名前（版の名前など）。省くと番号です */
  nameOf?: (page: number) => string;
  /** 最後の次を、最初に戻します */
  loop?: boolean;
  disabled?: boolean;
}

/** 番号を書いて移る欄。欄を離れるか Enter で移り、範囲の外は端に収めます */
function JumpInput({
  now,
  count,
  label,
  onJump,
}: {
  now: number;
  count: number;
  label: string;
  onJump: (page: number) => void;
}) {
  const words = useMessages();
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    const page = Number(draft?.normalize("NFKC"));
    if (draft && Number.isInteger(page)) onJump(Math.min(count, Math.max(1, page)) - 1);
    setDraft(null);
  };
  return (
    <label className="control control-well inline-flex h-8 items-center gap-1 px-2.5 text-sm tabular-nums pointer-coarse:h-10">
      <input
        aria-label={words.pager.number(label)}
        inputMode="numeric"
        value={draft ?? String(now + 1)}
        style={{ width: `${String(count).length + 1}ch` }}
        className="bg-transparent text-right font-bold outline-none pointer-coarse:text-base"
        onChange={(event) => setDraft(event.target.value)}
        onFocus={(event) => event.target.select()}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          // フォームの中に置いても、送信にしない
          if (event.key === "Enter") event.preventDefault();
          if (event.key === "Enter") commit();
          if (event.key === "Escape") setDraft(null);
        }}
      />
      <span className="text-muted-foreground">/ {count}</span>
    </label>
  );
}

/** 長い一覧をページに分けて送ります。pageSize を 1 にして compact を付けると、版や写真を 1 件ずつ切り替えられます */
export function Pager({
  total: givenTotal,
  hasNext = false,
  page,
  pageSize = 1,
  onChange,
  unit = useMessages().unit,
  sizes = SIZES,
  compact = false,
  label = pageSize === 1 ? useMessages().pager.item : useMessages().pager.page,
  nameOf,
  loop = false,
  disabled = false,
}: PagerProps) {
  const words = useMessages();
  const [ref, width] = useElementWidth<HTMLElement>();
  const isSingle = pageSize === 1;
  // 全部の数が分からないときは、いまのページと、あるなら次の 1 ページまでを数える
  const isOpenEnded = givenTotal === undefined;
  const total = givenTotal ?? (page + (hasNext ? 2 : 1)) * pageSize;
  const count = Math.ceil(total / pageSize);
  const now = clampPage(page, total, pageSize);
  if (!compact && (total === 0 || (!isOpenEnded && !isSingle && !needsPager(total, pageSize, sizes)))) return null;

  const arrow = (side: -1 | 1) => {
    const isEnd = side < 0 ? now === 0 : now >= count - 1;
    return (
      <IconButton
        label={(side < 0 ? words.pager.previous : words.pager.next)(label)}
        icon={side < 0 ? <ChevronLeft /> : <ChevronRight />}
        size="sm"
        variant="outline"
        disabled={disabled || count < 2 || (isEnd && (!loop || isOpenEnded))}
        focusableWhenDisabled
        onClick={() => onChange((now + side + count) % count, pageSize)}
      />
    );
  };
  /** 番号か名前の一覧 */
  const listOf = (pages: readonly number[]): MenuEntry[] => [
    {
      value: String(now),
      onValueChange: (next) => onChange(Number(next), pageSize),
      options: pages.map((index) => ({
        value: String(index),
        label: nameOf?.(index) ?? `${index + 1}`,
        meta: nameOf ? `${index + 1}` : undefined,
      })),
    },
  ];
  const position = (
    // 数が変わるたびに作り直して、下から入れ替える。桁が増えても、ボタンの位置が動かない幅を取る
    <span
      style={{ minWidth: `${String(count).length * 2 + 3}ch` }}
      className="inline-block text-center font-bold text-sm tabular-nums"
    >
      {isOpenEnded
        ? (isSingle ? words.pager.nthItem : words.pager.nthPage)(now + 1)
        : `${count === 0 ? 0 : now + 1} / ${count}`}
    </span>
  );
  const isLong = count > LISTED;
  const jump =
    isLong && !isOpenEnded && !disabled ? (
      <JumpInput now={now} count={count} label={label} onJump={(next) => onChange(next, pageSize)} />
    ) : count > 1 && !isOpenEnded && !disabled ? (
      <Menu
        align="center"
        trigger={
          <button
            type="button"
            aria-label={words.pager.choose(label, now + 1, count)}
            className="control focus-ring inline-flex h-8 cursor-pointer items-center gap-1 pr-2 pl-2.5 pointer-coarse:h-10 [&_svg]:size-3.5"
          >
            {position}
            <ChevronDown className="text-muted-foreground" />
          </button>
        }
        items={listOf(Array.from({ length: count }, (_, index) => index))}
      />
    ) : (
      <span className="px-1.5 text-muted-foreground">{position}</span>
    );

  if (compact)
    return (
      <span role="group" aria-label={words.pager.switch(label)} className="inline-flex shrink-0 items-center gap-1">
        {arrow(-1)}
        {jump}
        {arrow(1)}
        <span aria-live="polite" className="sr-only">
          {nameOf && count > 0 ? nameOf(now) : `${count === 0 ? 0 : now + 1} / ${count}`}
        </span>
      </span>
    );

  const first = now * pageSize + 1;
  const last = Math.min(total, first + pageSize - 1);
  const pages = pageWindow(now, count);
  return (
    <nav
      ref={ref}
      aria-label={words.pager.nav(label)}
      className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 text-sm"
    >
      {!isSingle && sizes.length > 0 && (
        <span className="w-36">
          <Select
            size="sm"
            aria-label={words.pager.size}
            options={pageSizes(pageSize, sizes).map((size) => ({
              value: String(size),
              label: words.pager.perPage(size, unitFor(unit, size)),
            }))}
            value={String(pageSize)}
            onValueChange={(size) => onChange(0, Number(size))}
            disabled={disabled}
          />
        </span>
      )}
      <span aria-live="polite" className="text-muted-foreground tabular-nums">
        {!isOpenEnded && (
          <>
            <b className="text-foreground">{isSingle ? (nameOf?.(now) ?? now + 1) : words.pager.range(first, last)}</b>{" "}
            / {total} {unitFor(unit, total)}
          </>
        )}
      </span>
      {(count > 1 || isOpenEnded) && (
        <span className={cn("ml-auto flex items-center gap-1", width < 640 && "w-full justify-end")}>
          {arrow(-1)}
          {width >= 480 && !isOpenEnded
            ? pages.map((index, at) => {
                if (index === null) {
                  const from = (pages[at - 1] ?? 0) + 1;
                  const hidden = Array.from({ length: (pages[at + 1] ?? count) - from }, (_, step) => from + step);
                  const name = words.pager.chooseRange(from + 1, from + hidden.length);
                  const look =
                    "h-8 w-8 text-center text-muted-foreground leading-8 pointer-coarse:h-10 pointer-coarse:w-10";
                  // 省いた所は、クリックすると、省いた番号の一覧が開く
                  return hidden.length > LISTED || disabled ? (
                    <span key={`gap-${from}`} aria-hidden className={look}>
                      …
                    </span>
                  ) : (
                    <Menu
                      key={`gap-${from}`}
                      align="center"
                      trigger={
                        <button
                          type="button"
                          aria-label={name}
                          className={cn(
                            look,
                            "focus-ring cursor-pointer rounded-md hover:bg-hover-2 hover:text-foreground",
                          )}
                        >
                          …
                        </button>
                      }
                      items={listOf(hidden)}
                    />
                  );
                }
                return (
                  <button
                    key={index}
                    type="button"
                    data-tone="primary"
                    disabled={disabled}
                    aria-label={
                      isSingle
                        ? (nameOf?.(index) ?? words.pager.nthOf(index + 1, label))
                        : words.pager.nthPage(index + 1)
                    }
                    aria-current={index === now ? "page" : undefined}
                    onClick={() => onChange(index, pageSize)}
                    className={cn(
                      "focus-ring h-8 min-w-8 cursor-pointer rounded-md px-1.5 text-[0.8125rem] tabular-nums transition-[background-color,box-shadow,color] duration-(--duration-base) disabled:opacity-45 pointer-coarse:h-10 pointer-coarse:min-w-10",
                      index === now
                        ? "tone-picked font-bold"
                        : "text-muted-foreground hover:text-foreground hover:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--tone)_60%,transparent)]",
                    )}
                  >
                    {index + 1}
                  </button>
                );
              })
            : jump}
          {/* 番号が多いと「…」から選べないので、書いて移る */}
          {width >= 480 && isLong && !isOpenEnded && jump}
          {arrow(1)}
        </span>
      )}
    </nav>
  );
}
