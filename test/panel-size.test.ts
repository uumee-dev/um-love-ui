import { describe, expect, it } from "vitest";
import {
  NAV_SIZE,
  columnEdge,
  dockAside,
  dragClosable,
  dragNav,
  readShares,
  readWidth,
  resizePair,
} from "../src/lib/panel-size";
import { readStored } from "../src/lib/use-stored";

describe("dragNav", () => {
  it("下限と畳む境目の間は下限のまま", () => {
    expect(dragNav(NAV_SIZE.min - 1)).toEqual({ state: "open", width: NAV_SIZE.min });
    expect(dragNav(NAV_SIZE.collapse)).toEqual({ state: "open", width: NAV_SIZE.min });
  });
  it("境目より細いと細い帯。端まで寄せても、閉じない", () => {
    expect(dragNav(NAV_SIZE.collapse - 1)).toEqual({ state: "rail" });
    expect(dragNav(10)).toEqual({ state: "rail" });
  });
  it("上限を超えない", () => expect(dragNav(2000).width).toBe(NAV_SIZE.max));
});

describe("右の欄", () => {
  it("下限より寄せ切ると閉じる", () => {
    expect(dragClosable(200, 256, 640)).toBe(256);
    expect(dragClosable(100, 256, 640)).toBeNull();
    expect(dragClosable(900, 256, 640)).toBe(640);
  });
  it("本体に残る幅で、並べるか重ねるかを決める", () => {
    expect(dockAside(960, 640, 320)).toBe(true);
    expect(dockAside(959, 640, 320)).toBe(false);
  });
});

describe("resizePair", () => {
  const limits = [
    { min: 100, max: 500, collapsible: true },
    { min: 100, max: 500 },
    { min: 100, max: Number.POSITIVE_INFINITY },
  ];
  it("隣の 2 つの合計を変えない", () => expect(resizePair([200, 300, 400], 0, 50, limits)).toEqual([250, 250, 400]));
  it("下限と上限で止まる", () => {
    expect(resizePair([200, 300, 400], 0, 900, limits)).toEqual([400, 100, 400]);
    expect(resizePair([200, 300, 400], 1, -900, limits)).toEqual([200, 100, 600]);
  });
  it("畳める欄は、下限の半分より寄せると 0、戻すと下限で開く", () => {
    expect(resizePair([200, 300, 400], 0, -160, limits)).toEqual([0, 500, 400]);
    expect(resizePair([0, 500, 400], 0, 60, limits)).toEqual([100, 400, 400]);
    expect(resizePair([0, 500, 400], 0, 30, limits)).toEqual([0, 500, 400]);
  });
});

describe("覚えた値", () => {
  it("壊れた割合は使わない", () => {
    expect(readShares([30, 70], 2)).toEqual([30, 70]);
    for (const bad of [[30, 60], [30, 70, 0], [-10, 110], ["30", 70], null, {}]) expect(readShares(bad, 2)).toBeNull();
  });
  it("壊れた幅は使わず、範囲の外は収める", () => {
    expect(readWidth(10, 100, 200)).toBe(100);
    for (const bad of [0, -1, Number.NaN, "150", null]) expect(readWidth(bad, 100, 200)).toBeUndefined();
  });
  it("localStorage が使えないときも、壊れた JSON でも失敗しない", () => {
    const broken = {
      getItem: () => {
        throw new Error("denied");
      },
    };
    expect(readStored("key", broken)).toBeUndefined();
    expect(readStored("key", { getItem: () => "{" })).toBeUndefined();
    expect(readStored(null)).toBeUndefined();
  });
});

describe("columnEdge", () => {
  it("目安に収まる、いちばん右の列の切れ目に合わせる", () => {
    expect(columnEdge(500, 208, 600, [309, 397, 457, 523])).toBe(457);
  });
  it("中身に残す幅を超えない", () => {
    expect(columnEdge(500, 208, 384, [309, 397])).toBe(309);
  });
  it("合う切れ目がなければ、目安のまま", () => {
    expect(columnEdge(352, 208, 600, [141, 827])).toBe(352);
    expect(columnEdge(352, 208, 600, [])).toBe(352);
  });
});
