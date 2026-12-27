import { describe, expect, test } from "vitest";
import { innermost, nextOf } from "../src/lib/change-marks";

const isBefore = (a: number, b: number) => a < b;

describe("change-marks", () => {
  test("まだ見せていなければ最初の印、見せた後は次の印", () => {
    expect(nextOf([3, 1, 2], null, isBefore)).toBe(1);
    expect(nextOf([3, 1, 2], 1, isBefore)).toBe(2);
  });
  test("最後の次は、最初に戻る", () => {
    expect(nextOf([3, 1, 2], 3, isBefore)).toBe(1);
  });
  test("前に見せた印が元に戻されて消えていても、その後ろの印へ進む", () => {
    expect(nextOf([1, 3], 2, isBefore)).toBe(3);
  });
  test("印がなければ何も返さない", () => {
    expect(nextOf([], null, isBefore)).toBeUndefined();
  });
  test("まとまりと中の欄の両方に印があるときは、中の欄だけを残す", () => {
    const contains = (outer: string, inner: string) => inner.startsWith(`${outer}/`);
    expect(innermost(["通知", "通知/音", "共有"], contains)).toEqual(["通知/音", "共有"]);
  });
});
