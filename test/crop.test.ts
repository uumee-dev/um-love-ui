import { describe, expect, it } from "vitest";
import { clampView, cropOf, cropStyle, panView, viewOf, zoomView } from "../src/lib/crop";

// 横長（2:1）の画像を、正方形の枠で切り抜く
const ratios = { image: 2, frame: 1 };
const center = { zoom: 1, cx: 0.5, cy: 0.5 };

describe("切り抜きの計算", () => {
  it("はじめは中央で、短い辺いっぱい", () => {
    expect(cropOf(viewOf(null, ratios, 4), ratios)).toEqual({ x: 0.25, y: 0, width: 0.5, height: 1 });
  });

  it("前の範囲から再開すると、同じ範囲になる", () => {
    const crop = { x: 0.1, y: 0.2, width: 0.25, height: 0.5 };
    expect(cropOf(viewOf(crop, ratios, 4), ratios)).toEqual(crop);
  });

  it("画像の外へは出ない", () => {
    expect(panView(center, 10, 10, ratios, 4)).toEqual({ zoom: 1, cx: 0.25, cy: 0.5 });
    expect(clampView({ zoom: 9, cx: 1, cy: 1 }, ratios, 4)).toEqual({ zoom: 4, cx: 0.9375, cy: 0.875 });
  });

  it("拡大は、指した点を動かさない", () => {
    const before = cropOf(center, ratios);
    const after = cropOf(zoomView(center, 2, 0.25, 0.75, ratios, 4), ratios);
    expect(after.x + 0.25 * after.width).toBeCloseTo(before.x + 0.25 * before.width);
    expect(after.y + 0.75 * after.height).toBeCloseTo(before.y + 0.75 * before.height);
  });

  it("切り抜いた範囲が枠を埋める位置を出す", () => {
    expect(cropStyle({ x: 0.25, y: 0, width: 0.5, height: 1 })).toEqual({
      width: "200%",
      height: "100%",
      left: "-50%",
      top: "0%",
    });
  });
});
