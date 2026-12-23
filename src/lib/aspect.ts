/** 画像の枠の形。決まった名前か、縦横比（幅 ÷ 高さ。3 / 4 など）で指定します */
export type Aspect = "portrait" | "square" | "landscape" | number;

/** 画像の収め方。cover は枠いっぱいに切り抜き、contain は切り抜かずに全体を出します */
export type Fit = "cover" | "contain";

const RATIOS = { portrait: 2 / 3, square: 1, landscape: 16 / 9 };

/** 幅 ÷ 高さ。0 以下や数でない値は、横長にします */
export function ratioOf(aspect: Aspect): number {
  if (typeof aspect !== "number") return RATIOS[aspect];
  return Number.isFinite(aspect) && aspect > 0 ? aspect : RATIOS.landscape;
}
