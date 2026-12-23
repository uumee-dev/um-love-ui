import { describe, expect, it } from "vitest";
import {
  addDays,
  addMonths,
  countDays,
  monthGrid,
  parseDate,
  parseTime,
  timeSteps,
  todayDate,
  weekStartOf,
} from "../src/lib/date";

describe("日付の計算", () => {
  it("月と年をまたいで日を進める", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2028-03-01", -1)).toBe("2028-02-29");
  });
  it("移った先にない日は、月の最後の日にする", () => {
    expect(addMonths("2027-01-31", 1)).toBe("2027-02-28");
    expect(addMonths("2026-01-15", -1)).toBe("2025-12-15");
    expect(addMonths("2028-02-29", 12)).toBe("2029-02-28");
  });
  it("両端を含めて日数を数える", () => {
    expect(countDays("2026-12-23", "2026-12-23")).toBe(1);
    expect(countDays("2026-12-01", "2026-12-23")).toBe(23);
  });
  it("カレンダーはいつも 6 週で、週の始まりを選べる", () => {
    const sunday = monthGrid("2027-02-10", "sunday");
    expect(sunday).toHaveLength(6);
    expect(sunday.flat()).toHaveLength(42);
    expect(sunday[0][0]).toBe("2027-01-31");
    expect(monthGrid("2027-02-10", "monday")[0][0]).toBe("2027-02-01");
    expect(weekStartOf("2026-12-27", "monday")).toBe("2026-12-21");
  });
  it("この端末の日付を今日にする", () => {
    expect(todayDate(new Date(2026, 11, 23, 0, 5))).toBe("2026-12-23");
    expect(todayDate(new Date(2026, 11, 23, 23, 55))).toBe("2026-12-23");
  });
});

describe("parseDate", () => {
  it.each([
    ["2026-12-23", "2026-12-23"],
    ["2026/1/5", "2026-01-05"],
    ["20261223", "2026-12-23"],
    ["２０２６年１２月２３日", "2026-12-23"],
    ["12/23", "2026-12-23"],
  ])("%s を読む", (text, date) => expect(parseDate(text, "2026-06-01")).toBe(date));
  it.each(["", "2026/2/30", "2026/13/1", "あした", "2026"])("%s は読まない", (text) =>
    expect(parseDate(text, "2026-06-01")).toBeNull(),
  );
});

describe("時刻", () => {
  it.each([
    ["18:30", "18:30"],
    ["930", "09:30"],
    ["１８時３０分", "18:30"],
    ["7時", "07:00"],
    ["7", "07:00"],
  ])("%s を読む", (text, time) => expect(parseTime(text)).toBe(time));
  it.each(["24:00", "12:60", "昼"])("%s は読まない", (text) => expect(parseTime(text)).toBeNull());
  it("step ごとの時刻を、範囲の中だけ並べる", () => {
    expect(timeSteps(30, "09:00", "10:00")).toEqual(["09:00", "09:30", "10:00"]);
    expect(timeSteps(15)).toHaveLength(96);
  });
});
