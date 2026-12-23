/** 切り抜く範囲。画像全体の幅と高さを 1 とした割合で持ちます（画像を縮小・差し替えても同じ場所を指します） */
export interface Crop {
  /** 左の端 */
  x: number;
  /** 上の端 */
  y: number;
  /** 幅 */
  width: number;
  /** 高さ */
  height: number;
}

/** 切り抜き中の見え方。zoom は枠を埋めた状態が 1、cx・cy は範囲の中心（割合） */
export interface CropView {
  zoom: number;
  cx: number;
  cy: number;
}

/** 画像と枠の縦横比（幅 ÷ 高さ）の組 */
export interface CropRatios {
  image: number;
  frame: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** zoom が 1 のときの範囲の大きさ（画像の割合）。長すぎる方向だけが欠ける */
const baseSize = ({ image, frame }: CropRatios) => ({
  width: Math.min(1, frame / image),
  height: Math.min(1, image / frame),
});

/** 範囲が画像の外に出ないように、倍率と中心を収めます */
export function clampView(view: CropView, ratios: CropRatios, maxZoom: number): CropView {
  const zoom = clamp(view.zoom, 1, maxZoom);
  const base = baseSize(ratios);
  const halfWidth = base.width / zoom / 2;
  const halfHeight = base.height / zoom / 2;
  return { zoom, cx: clamp(view.cx, halfWidth, 1 - halfWidth), cy: clamp(view.cy, halfHeight, 1 - halfHeight) };
}

export function cropOf(view: CropView, ratios: CropRatios): Crop {
  const base = baseSize(ratios);
  const width = base.width / view.zoom;
  const height = base.height / view.zoom;
  return { x: view.cx - width / 2, y: view.cy - height / 2, width, height };
}

/** 前に決めた範囲から、切り抜きを再開する見え方を出します。範囲がないときは、中央で枠いっぱい */
export function viewOf(crop: Crop | null | undefined, ratios: CropRatios, maxZoom: number): CropView {
  if (!crop || crop.width <= 0 || crop.height <= 0) return { zoom: 1, cx: 0.5, cy: 0.5 };
  return clampView(
    { zoom: baseSize(ratios).width / crop.width, cx: crop.x + crop.width / 2, cy: crop.y + crop.height / 2 },
    ratios,
    maxZoom,
  );
}

/** 画像を、枠の幅・高さを 1 とした割合 (dx, dy) だけ引きずります */
export function panView(view: CropView, dx: number, dy: number, ratios: CropRatios, maxZoom: number): CropView {
  const { width, height } = cropOf(view, ratios);
  return clampView({ ...view, cx: view.cx - dx * width, cy: view.cy - dy * height }, ratios, maxZoom);
}

/** 枠の中の点 (px, py)（割合）の下にある画像の点を動かさずに、倍率を変えます */
export function zoomView(
  view: CropView,
  zoom: number,
  px: number,
  py: number,
  ratios: CropRatios,
  maxZoom: number,
): CropView {
  const before = cropOf(view, ratios);
  const next = clamp(zoom, 1, maxZoom);
  const base = baseSize(ratios);
  const width = base.width / next;
  const height = base.height / next;
  return clampView(
    {
      zoom: next,
      cx: before.x + px * before.width + (0.5 - px) * width,
      cy: before.y + py * before.height + (0.5 - py) * height,
    },
    ratios,
    maxZoom,
  );
}

/** 切り抜いた範囲が枠いっぱいになるように画像を置く位置（枠に対する %） */
export function cropStyle({ x, y, width, height }: Crop) {
  return {
    width: `${100 / width}%`,
    height: `${100 / height}%`,
    left: `${(-x / width) * 100}%`,
    top: `${(-y / height) * 100}%`,
  };
}
