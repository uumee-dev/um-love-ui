import { cn } from "cn";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import {
  addDays,
  addMonths,
  clampDate,
  dateParts,
  makeDate,
  monthGrid,
  todayDate,
  toUtcDate,
  type WeekStart,
  weekStartOf,
} from "../../lib/date";
import { useValue } from "../../lib/use-value";
import { type Unit, unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";
import { IconButton } from "./icon-button";

/** カレンダーの見せ方。Calendar・DateInput・DateRangeInput で同じ */
export interface CalendarOptions {
  /** 選べるいちばん前の日（"2026-12-23" の形） */
  min?: string;
  /** 選べるいちばん後の日 */
  max?: string;
  /** 選べない日なら true を返します */
  isUnavailable?: (date: string) => boolean;
  /** 週の始まり */
  weekStart?: WeekStart;
  /** 曜日と月の表記（"ja-JP"・"en-US" など） */
  locale?: string;
  /** 日ごとの印。true は点、数はその数、文字は「満」「休」のような 2 字ほどの短い印です */
  marks?: Readonly<Record<string, number | boolean | string>>;
  /** marks の数の単位。読み上げで、数の後ろに付けます */
  unit?: Unit;
  /** 表示している月（"2026-12" の形）を、最初に出したときと、変わるたびに呼びます。印をその月の分だけ読むときに使います */
  onMonthChange?: (month: string) => void;
}

interface CalendarProps extends CalendarOptions {
  /** 選んでいる日（"2026-12-23" の形）。選んでいないときは null */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
}

/** 月のカレンダーです。日ごとの印や件数を出せます */
export function Calendar({ value, defaultValue = null, onValueChange, ...options }: CalendarProps) {
  const [now, setNow] = useValue<string | null>(value, defaultValue, (next) => next && onValueChange?.(next));
  return <CalendarBase {...options} start={now} end={now} onPick={setNow} />;
}

interface CalendarBaseProps extends CalendarOptions {
  /** 選んでいる範囲の両端。1 日を選ぶときは同じ日 */
  start: string | null;
  end: string | null;
  onPick: (date: string) => void;
  /** ポインターを乗せた日・キーで移った日 */
  onPoint?: (date: string | null) => void;
}

const isWithin = (date: string, start: string | null, end: string | null) =>
  start !== null && end !== null && date >= (start < end ? start : end) && date <= (start < end ? end : start);

const CELL =
  "focus-ring -outline-offset-2! flex select-none items-center justify-center rounded-md text-sm tabular-nums transition-[background-color,box-shadow] duration-(--duration-fast)";

/** Calendar の中身。公開しません */
export function CalendarBase({
  start,
  end,
  onPick,
  onPoint,
  min,
  max,
  isUnavailable,
  weekStart = "sunday",
  locale = useMessages().tag,
  marks,
  unit = useMessages().unit,
  onMonthChange,
}: CalendarBaseProps) {
  const words = useMessages();
  const today = todayDate();
  const [cursor, setCursor] = useState(() => clampDate(start ?? today, min, max));
  const [view, setView] = useState<"days" | "months" | "years">("days");
  const [seen, setSeen] = useState(start);
  const [yearPage, setYearPage] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const shouldFocus = useRef(false);
  // 外から値が変わったら、その月を開く
  if (seen !== start) {
    setSeen(start);
    if (start) setCursor(start);
  }
  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    root.current?.querySelector<HTMLElement>("[data-day][tabindex='0']")?.focus();
  }, [cursor]);

  const shownMonth = cursor.slice(0, 7);
  const notify = useRef(onMonthChange);
  useEffect(() => {
    notify.current = onMonthChange;
  });
  useEffect(() => notify.current?.(shownMonth), [shownMonth]);

  const format = (date: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...options }).format(toUtcDate(date));
  const { year, month } = dateParts(cursor);
  const weeks = monthGrid(cursor, weekStart);
  const isOff = (date: string) =>
    (min !== undefined && date < min) || (max !== undefined && date > max) || Boolean(isUnavailable?.(date));

  const onKeyDown = (event: KeyboardEvent, date: string) => {
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(date, -1),
      ArrowRight: () => addDays(date, 1),
      ArrowUp: () => addDays(date, -7),
      ArrowDown: () => addDays(date, 7),
      Home: () => weekStartOf(date, weekStart),
      End: () => addDays(weekStartOf(date, weekStart), 6),
      PageUp: () => addMonths(date, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(date, event.shiftKey ? 12 : 1),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    const next = clampDate(move(), min, max);
    shouldFocus.current = true;
    setCursor(next);
    onPoint?.(next);
  };

  const step = (by: number) => {
    if (view === "years") setYearPage(yearPage + by);
    else setCursor(clampDate(addMonths(cursor, view === "days" ? by : by * 12), min, max));
  };
  // min から max の外だけになる月・年には、移れないようにする
  const isOutside = (first: string, last: string) =>
    (min !== undefined && last < min) || (max !== undefined && first > max);
  const isYearOutside = (from: number, to = from) => isOutside(makeDate(from, 1, 1), makeDate(to, 12, 31));
  const firstYear = Math.floor(year / 12) * 12 + yearPage * 12;
  const canStep = (by: 1 | -1) => {
    if (view === "days") return !isOutside(makeDate(year, month + by, 1), makeDate(year, month + by + 1, 0));
    if (view === "months") return !isYearOutside(year + by);
    return !isYearOutside(firstYear + by * 12, firstYear + by * 12 + 11);
  };
  const title =
    view === "days"
      ? format(cursor, { year: "numeric", month: "long" })
      : view === "months"
        ? format(cursor, { year: "numeric" })
        : words.range(firstYear, firstYear + 11);

  return (
    <div ref={root} data-tone="primary" className="flex w-70 max-w-full flex-col gap-2 pointer-coarse:w-77">
      <div className="flex items-center gap-1">
        <IconButton
          size="sm"
          label={words.calendar.previous[view]}
          icon={<ChevronLeft />}
          disabled={!canStep(-1)}
          focusableWhenDisabled
          onClick={() => canStep(-1) && step(-1)}
        />
        <button
          type="button"
          aria-live="polite"
          title={words.calendar.title[view]}
          onClick={() => {
            setYearPage(0);
            setView(view === "days" ? "months" : view === "months" ? "years" : "days");
          }}
          className="focus-ring h-8 min-w-0 flex-1 rounded-md font-bold text-sm hover:bg-hover-2 pointer-coarse:h-10"
        >
          {title}
        </button>
        <IconButton
          size="sm"
          label={words.calendar.next[view]}
          icon={<ChevronRight />}
          disabled={!canStep(1)}
          focusableWhenDisabled
          onClick={() => canStep(1) && step(1)}
        />
      </div>
      {/* 日・月・年のどの表示でも、高さを変えない */}
      <div className="h-61 pointer-coarse:h-73">
        {view === "days" ? (
          <div
            role="grid"
            aria-label={format(cursor, { year: "numeric", month: "long" })}
            className="w-full"
            onPointerLeave={() => onPoint?.(null)}
          >
            <div role="rowgroup">
              <div role="row" className="grid grid-cols-7">
                {weeks[0].map((date) => (
                  <span
                    key={date}
                    role="columnheader"
                    aria-label={format(date, { weekday: "long" })}
                    className="flex h-7 items-center justify-center text-muted-foreground text-xs"
                  >
                    {format(date, { weekday: "short" })}
                  </span>
                ))}
              </div>
            </div>
            <div role="rowgroup">
              {weeks.map((week) => (
                <div role="row" key={week[0]} className="grid grid-cols-7">
                  {week.map((date) => {
                    const isEdge = date === start || date === end;
                    const isInside = isWithin(date, start, end);
                    const mark = marks?.[date];
                    const off = isOff(date);
                    const hasMark = mark !== undefined && mark !== false;
                    const markText =
                      typeof mark === "number"
                        ? `${mark} ${unitFor(unit, mark)}`
                        : typeof mark === "string"
                          ? mark
                          : null;
                    return (
                      <div
                        key={date}
                        role="gridcell"
                        aria-selected={isInside}
                        className={cn("p-0", isInside && start !== end && "bg-tone/16")}
                      >
                        <button
                          type="button"
                          data-day={date}
                          tabIndex={date === cursor ? 0 : -1}
                          aria-disabled={off || undefined}
                          aria-current={date === today ? "date" : undefined}
                          aria-label={words.calendar.day(
                            format(date, { dateStyle: "full" }),
                            date === today,
                            markText || (hasMark ? words.calendar.marked : null),
                          )}
                          onClick={() => {
                            if (off) return;
                            setCursor(date);
                            onPick(date);
                          }}
                          onPointerEnter={() => onPoint?.(off ? null : date)}
                          onKeyDown={(event) => onKeyDown(event, date)}
                          className={cn(
                            CELL,
                            "relative h-9 w-full flex-col leading-none pointer-coarse:h-11",
                            dateParts(date).month !== month && "text-muted-foreground opacity-60",
                            off ? "cursor-default line-through opacity-35" : "cursor-pointer hover:bg-hover-2",
                            date === today && "font-bold text-primary-ink",
                            hasMark && "pb-2",
                            isEdge && "tone-picked font-bold text-foreground opacity-100",
                          )}
                        >
                          <span className={cn(date === today && "underline underline-offset-4")}>
                            {dateParts(date).day}
                          </span>
                          {hasMark && (
                            <span
                              aria-hidden
                              className={cn(
                                "absolute bottom-0 left-1/2 -translate-x-1/2",
                                typeof mark !== "boolean"
                                  ? "max-w-full truncate font-bold text-[0.5625rem] text-tone-ink leading-3"
                                  : "bottom-1! size-1 rounded-full bg-tone",
                              )}
                            >
                              {typeof mark === "boolean" ? null : mark}
                            </span>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid h-full grid-cols-3 gap-1">
            {Array.from({ length: 12 }, (_, index) => {
              const isMonths = view === "months";
              const number = isMonths ? index + 1 : firstYear + index;
              const isCurrent = number === (isMonths ? month : year);
              const isOut = isMonths
                ? isOutside(makeDate(year, number, 1), makeDate(year, number + 1, 0))
                : isYearOutside(number);
              return (
                <button
                  key={number}
                  type="button"
                  aria-pressed={isCurrent}
                  disabled={isOut}
                  onClick={() => {
                    const moved = addMonths(cursor, isMonths ? number - month : (number - year) * 12);
                    setCursor(clampDate(moved, min, max));
                    setView(isMonths ? "days" : "months");
                  }}
                  className={cn(
                    CELL,
                    "cursor-pointer hover:bg-hover-2 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent",
                    isCurrent && "tone-picked font-bold",
                  )}
                >
                  {isMonths ? format(makeDate(year, number, 1), { month: "short" }) : number}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
