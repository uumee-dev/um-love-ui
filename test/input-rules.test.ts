import { describe, expect, it } from "vitest";
import {
  dateOrder,
  formatDateIn,
  formatPeriod,
  hasDateBetween,
  isInTimeRange,
  isRangeDayOff,
  parseDate,
  timeSteps,
} from "../src/lib/date";
import { resolveTags } from "../src/lib/tags";

describe("時刻の範囲", () => {
  it("min が max より後なら、日をまたぐ", () => {
    expect(isInTimeRange("23:00", "22:00", "05:00")).toBe(true);
    expect(isInTimeRange("04:59", "22:00", "05:00")).toBe(true);
    expect(isInTimeRange("12:00", "22:00", "05:00")).toBe(false);
    expect(isInTimeRange("12:00", "09:00", "18:00")).toBe(true);
  });
  it("一覧は min から順に並ぶ", () => {
    expect(timeSteps(60, "22:00", "01:00")).toEqual(["22:00", "23:00", "00:00", "01:00"]);
  });
});

describe("locale ごとの日付", () => {
  it("年月日の順を読み取る", () => {
    expect(["ja-JP", "en-US", "en-GB", "de-DE", "ko-KR"].map(dateOrder)).toEqual(["ymd", "mdy", "dmy", "dmy", "ymd"]);
  });
  it("欄に書いた形を、そのまま読める", () => {
    for (const locale of ["ja-JP", "en-US", "en-GB", "de-DE", "ko-KR", "th-TH", "ar-EG"])
      expect(parseDate(formatDateIn("2026-12-03", locale), "2026-01-01", dateOrder(locale)), locale).toBe("2026-12-03");
  });
  it("年を省いた書き方は、順に合わせる", () => {
    expect(parseDate("12/3", "2026-01-01", "mdy")).toBe("2026-12-03");
    expect(parseDate("3/12", "2026-01-01", "dmy")).toBe("2026-12-03");
    expect(parseDate("12月3日", "2026-01-01", "dmy")).toBe("2026-12-03");
    expect(parseDate("31/12/2026", "2026-01-01", "mdy")).toBeNull();
  });
  it("期間は、年が先のときだけ終了日の年を省く", () => {
    expect(formatPeriod("2026-12-01", "2026-12-03")).toBe("2026/12/01 〜 12/03");
    expect(formatPeriod("2026-12-31", "2027-01-02")).toBe("2026/12/31 〜 2027/01/02");
    expect(formatPeriod("2026-12-01", "2026-12-03", "en-US")).toBe("12/01/2026 〜 12/03/2026");
  });
});

describe("期間のあいだの選べない日", () => {
  const off = (date: string) => date === "2026-12-10";
  it("両端は含まず、向きを問わない", () => {
    expect(hasDateBetween("2026-12-08", "2026-12-12", off)).toBe(true);
    expect(hasDateBetween("2026-12-12", "2026-12-08", off)).toBe(true);
    expect(hasDateBetween("2026-12-10", "2026-12-12", off)).toBe(false);
  });
});

describe("泊で数える期間", () => {
  const booked = (date: string) => date === "2026-12-10" || date === "2026-12-11";
  const off = (date: string, anchor: string | null) => isRangeDayOff(date, anchor, booked, { nights: true });
  it("予約済みの日は、チェックインにはできないが、そこまで空いていればチェックアウトにできる", () => {
    expect(off("2026-12-10", null)).toBe(true);
    expect(off("2026-12-10", "2026-12-08")).toBe(false);
    expect(off("2026-12-11", "2026-12-08")).toBe(true);
    expect(off("2026-12-13", "2026-12-08")).toBe(true);
  });
  it("開始日より前は、予約済みの日を選べない", () => {
    expect(off("2026-12-11", "2026-12-14")).toBe(true);
    expect(off("2026-12-12", "2026-12-14")).toBe(false);
  });
  it("日で数えるときは、予約済みの日を終了日にもできない", () =>
    expect(isRangeDayOff("2026-12-10", "2026-12-08", booked, { contiguous: true })).toBe(true));
});

describe("書いた文字をタグにする", () => {
  const options = [
    { value: "a1", label: "受付" },
    { value: "a2", label: "救命", disabled: true },
  ];
  const find = (text: string) => options.find((option) => option.value === text || option.label === text);
  it("無効の候補と、作れないときの候補にない文字は残す", () => {
    expect(resolveTags(["受付", "救命", "調理"], find, true)).toEqual({ added: ["a1", "調理"], refused: ["救命"] });
    expect(resolveTags(["受付", "調理"], find, false)).toEqual({ added: ["a1"], refused: ["調理"] });
  });
});
