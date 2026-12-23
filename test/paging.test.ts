import { createElement, useState } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { usePaging } from "../src/lib/use-paging";

type Options = Parameters<typeof usePaging>[0];

/** 描き終えるまでに page がどうなるかを返す。step は、描く途中の操作（1 回ずつ実行する） */
function run(
  options: Options,
  ...steps: ((setPage: (page: number) => void, change: (next: Options) => void) => void)[]
) {
  const pages: number[] = [];
  function Probe() {
    const [now, setNow] = useState(options);
    const [at, setAt] = useState(0);
    const [page, setPage] = usePaging(now);
    pages.push(page);
    if (at < steps.length) {
      setAt(at + 1);
      steps[at](setPage, setNow);
    }
    return null;
  }
  renderToString(createElement(Probe));
  return pages.at(-1);
}

const BASE = { total: 48, pageSize: 10, resetKey: "a" };

describe("usePaging", () => {
  test("最後に開いた行のページから始める", () => {
    expect(run({ ...BASE, focusIndex: 23 })).toBe(2);
    expect(run({ ...BASE, focusIndex: -1 })).toBe(0);
  });
  test("ページは範囲に収める", () => {
    expect(run(BASE, (setPage) => setPage(99))).toBe(4);
  });
  test("条件が変わると最初のページに戻る", () => {
    expect(
      run(
        BASE,
        (setPage) => setPage(3),
        (_, change) => change({ ...BASE, resetKey: "b" }),
      ),
    ).toBe(0);
    expect(run(BASE, (setPage) => setPage(3))).toBe(3);
  });
});
