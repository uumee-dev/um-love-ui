/*
 * 日付と時刻の計算。値は "2026-12-23" と "18:30" の文字列のまま扱う。
 * Date を値にすると、時差で日がずれるため。中の計算だけ UTC の Date を使う。
 */
import { ja } from "../locale/ja";

export type WeekStart = "sunday" | "monday";

const DAY = 86_400_000;

const pad = (value: number, length = 2) => String(value).padStart(length, "0");

/** 年月日（month は 1 から）。はみ出た分は、次の月や年へ送る */
export function makeDate(year: number, month: number, day: number): string {
  const date = new Date(Date.UTC(2000, 0, 1));
  date.setUTCFullYear(year, month - 1, day);
  return `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function dateParts(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return { year, month, day };
}

/** 表示の書式に渡す Date（UTC の 0 時） */
export const toUtcDate = (date: string) => new Date(`${date}T00:00:00Z`);

/** この端末の今日 */
export function todayDate(now = new Date()): string {
  return makeDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function addDays(date: string, days: number): string {
  const { year, month, day } = dateParts(date);
  return makeDate(year, month, day + days);
}

/** 月を進める。移った先にない日（1/31 の 1 か月後）は、月の最後の日にする */
export function addMonths(date: string, months: number): string {
  const { year, month, day } = dateParts(date);
  const last = dateParts(makeDate(year, month + months + 1, 0));
  return makeDate(last.year, last.month, Math.min(day, last.day));
}

/** 両端を含む日数 */
export function countDays(start: string, end: string): number {
  return Math.round(Math.abs(toUtcDate(end).getTime() - toUtcDate(start).getTime()) / DAY) + 1;
}

/** 0 が日曜 */
const weekdayOf = (date: string) => toUtcDate(date).getUTCDay();

export function weekStartOf(date: string, weekStart: WeekStart): string {
  const first = weekStart === "monday" ? 1 : 0;
  return addDays(date, -((weekdayOf(date) - first + 7) % 7));
}

/** その月のカレンダーの 6 週。月によって高さが変わらないように、いつも 42 日にする */
export function monthGrid(date: string, weekStart: WeekStart): string[][] {
  const { year, month } = dateParts(date);
  const first = weekStartOf(makeDate(year, month, 1), weekStart);
  return Array.from({ length: 6 }, (_, week) => Array.from({ length: 7 }, (_, day) => addDays(first, week * 7 + day)));
}

export function clampDate(date: string, min?: string, max?: string): string {
  if (min && date < min) return min;
  if (max && date > max) return max;
  return date;
}

/** 全角の数字と記号を半角にする */
const normalize = (text: string) => text.normalize("NFKC").trim();

/** アラビア語などが区切りに挟む、文字の向きの見えない印。欄の中では要らず、読み取りの邪魔になる */
const stripMarks = (text: string) => text.replace(/[\u061C\u200E\u200F]/g, "");

/** 欄に書く年月日の順 */
export type DateOrder = "ymd" | "mdy" | "dmy";

const fieldFormat = (locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { timeZone: "UTC", calendar: "gregory", numberingSystem: "latn", ...options });

export function dateOrder(locale: string): DateOrder {
  const order = fieldFormat(locale, { year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(toUtcDate("2026-12-23"))
    .flatMap((part) => (part.type === "year" ? "y" : part.type === "month" ? "m" : part.type === "day" ? "d" : []))
    .join("");
  return order === "mdy" || order === "dmy" ? order : "ymd";
}

/** locale の書き方の日付（ja-JP は 2026/12/23、en-US は 12/23/2026） */
export const formatDateIn = (date: string, locale: string) =>
  stripMarks(fieldFormat(locale, { year: "numeric", month: "2-digit", day: "2-digit" }).format(toUtcDate(date)));

/** 期間の書き方（range はあいだのつなぎ方）。年が先の書き方で、同じ年なら、終了日の年を省く */
export function formatPeriod(start: string, end: string, locale = ja.tag, range = ja.range): string {
  const isShort = dateOrder(locale) === "ymd" && start.slice(0, 4) === end.slice(0, 4);
  const to = isShort
    ? fieldFormat(locale, { month: "2-digit", day: "2-digit" }).format(toUtcDate(end))
    : formatDateIn(end, locale);
  return range(formatDateIn(start, locale), to);
}

/** 2 つの日のあいだ（両端を含まない）に、当てはまる日があるか */
export function hasDateBetween(a: string, b: string, test: (date: string) => boolean): boolean {
  const [from, to] = a < b ? [a, b] : [b, a];
  for (let date = addDays(from, 1); date < to; date = addDays(date, 1)) if (test(date)) return true;
  return false;
}

/**
 * 期間の開始日を anchor に決めた後で、date を選べないか。anchor が null のときは、開始日として選べないか。
 * nights（泊で数える）では、予約済みの日も、そこまで空いていれば終了日（チェックアウト）にできる
 */
export function isRangeDayOff(
  date: string,
  anchor: string | null,
  isUnavailable: (date: string) => boolean,
  { nights = false, contiguous = false }: { nights?: boolean; contiguous?: boolean } = {},
): boolean {
  const isOff = isUnavailable(date);
  if (anchor === null) return isOff;
  if (isOff && !(nights && date > anchor)) return true;
  return (nights || contiguous) && hasDateBetween(anchor, date, isUnavailable);
}

/**
 * 書いた文字を日付にする。"2026-12-23"・"2026/1/5"・"20261223"・"2026年12月23日"・"12/23"（今年）を読む。
 * order が mdy なら "12/23/2026"、dmy なら "23/12/2026" と "23/12" も読む。ない日（2/30）は読まない
 */
export function parseDate(text: string, today = todayDate(), order: DateOrder = "ymd"): string | null {
  // "2026. 12. 23." のように、末尾に点を打つ書き方もある
  const value = stripMarks(normalize(text)).replace(/\.$/, "");
  const numbers = (match: RegExpExecArray | null) => match?.slice(1).map(Number);
  const full = numbers(
    /^(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})\s*日?$/.exec(value) ?? /^(\d{4})(\d{2})(\d{2})$/.exec(value),
  );
  const last = order === "ymd" ? undefined : numbers(/^(\d{1,2})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(\d{4})$/.exec(value));
  const short = numbers(
    (order === "dmy" ? /^(\d{1,2})\s*[/.]\s*(\d{1,2})$/ : /^(\d{1,2})\s*\/\s*(\d{1,2})$/).exec(value),
  );
  const kanji = numbers(/^(\d{1,2})\s*月\s*(\d{1,2})\s*日?$/.exec(value));
  const inOrder = ([first, second]: number[]) => (order === "dmy" ? [second, first] : [first, second]);
  const parsed =
    full ??
    (last && [last[2], ...inOrder(last)]) ??
    (short && [dateParts(today).year, ...inOrder(short)]) ??
    (kanji && [dateParts(today).year, ...kanji]);
  if (!parsed) return null;
  const [year, month, day] = parsed;
  const date = makeDate(year, month, day);
  const parts = dateParts(date);
  return parts.year === year && parts.month === month && parts.day === day ? date : null;
}

export const formatDate = (date: string) => date.replaceAll("-", "/");

export const toMinutes = (time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
};

export const toTime = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

/** 書いた文字を時刻にする。"18:30"・"1830"・"930"・"18時30分"・"18時"・"18" を読む */
export function parseTime(text: string): string | null {
  const value = normalize(text);
  const match =
    /^(\d{1,2})\s*[:時]\s*(?:(\d{1,2})\s*分?)?$/.exec(value) ??
    /^(\d{1,2})(\d{2})$/.exec(value) ??
    /^(\d{1,2})$/.exec(value);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2] ?? 0);
  return hour < 24 && minute < 60 ? toTime(hour * 60 + minute) : null;
}

/** min から max の中か。min が max より後なら、日をまたぐ範囲（22:00 から翌 05:00 など） */
export function isInTimeRange(time: string, min = "00:00", max = "23:59"): boolean {
  return min <= max ? time >= min && time <= max : time >= min || time <= max;
}

/** min を起点にした順番。日をまたぐ範囲でも、早い順に比べられる */
export const timeOrder = (time: string, min = "00:00") => (toMinutes(time) - toMinutes(min) + 1440) % 1440;

/** 0 時から step 分きざみの時刻のうち、min から max までのもの。日をまたぐ範囲は、min から順に並べる */
export function timeSteps(step: number, min = "00:00", max = "23:59"): string[] {
  const size = Math.max(1, Math.floor(step));
  const times: string[] = [];
  for (let minutes = 0; minutes < 24 * 60; minutes += size) {
    if (isInTimeRange(toTime(minutes), min, max)) times.push(toTime(minutes));
  }
  return min <= max ? times : times.toSorted((a, b) => timeOrder(a, min) - timeOrder(b, min));
}
