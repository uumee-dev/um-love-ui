/** 境界線で分けた欄の大きさの決まり（px）。DOM を使わないので、単体で確かめられます */

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

/** 左のナビの状態。名前つき（open）か、アイコンだけの細い帯（rail） */
export type NavState = "open" | "rail";

/**
 * ナビの幅。min と collapse の間は min のまま（少し縮めすぎただけで畳まないように）。
 * collapse より細くすると細い帯になる
 */
export const NAV_SIZE = { min: 192, max: 384, collapse: 144, rail: 80 } as const;

/** ナビの境界線を、左端から x の所へ動かしたときの状態と幅。畳むときは幅を返さない（開き直すと元の幅） */
export function dragNav(x: number): { state: NavState; width?: number } {
  if (x < NAV_SIZE.collapse) return { state: "rail" };
  return { state: "open", width: Math.round(clamp(x, NAV_SIZE.min, NAV_SIZE.max)) };
}

/** 閉じられる欄の幅。下限よりさらに slack 以上寄せたら null（閉じる） */
export const dragClosable = (width: number, min: number, max: number, slack = 64): number | null =>
  width < min - slack ? null : Math.round(clamp(width, min, max));

/** 右の欄を並べるか。並べても本体に main の幅が残るときだけ並べる（残らないときは重ねる） */
export const dockAside = (room: number, main: number, aside: number) => room - aside >= main;

export interface SizeLimit {
  min: number;
  max: number;
  collapsible?: boolean;
}

/**
 * index と index + 1 の欄の境界線を delta だけ動かす。2 つの合計は変えず、ほかの欄は動かさない。
 * 畳める欄は、下限の半分より寄せると 0 になり、半分を超えて戻すと下限で開く
 */
export function resizePair(
  sizes: readonly number[],
  index: number,
  delta: number,
  limits: readonly SizeLimit[],
): number[] {
  const total = sizes[index] + sizes[index + 1];
  const [first, second] = [limits[index], limits[index + 1]];
  const wanted = sizes[index] + delta;
  let size: number;
  if (first.collapsible && wanted < first.min / 2) size = 0;
  else if (second.collapsible && total - wanted < second.min / 2) size = total;
  else size = clamp(wanted, Math.max(first.min, total - second.max), Math.min(first.max, total - second.min));
  const next = [...sizes];
  next[index] = size;
  next[index + 1] = total - size;
  return next;
}

/** 覚えた割合（合計 100）。欄の数が違う・壊れた値は使わず null */
export function readShares(value: unknown, count: number): number[] | null {
  if (!Array.isArray(value) || value.length !== count) return null;
  if (!value.every((size) => typeof size === "number" && Number.isFinite(size) && size >= 0)) return null;
  return Math.abs((value as number[]).reduce((sum, size) => sum + size, 0) - 100) < 0.5 ? (value as number[]) : null;
}

/** 覚えた幅。数でない・0 以下の壊れた値は undefined、範囲の外は範囲に収める */
export const readWidth = (value: unknown, min: number, max: number) =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? clamp(value, min, max) : undefined;

/** 列の途中で切れない位置。目安の幅に収まるいちばん右の切れ目を返し、なければ目安の幅のまま返す */
export function columnEdge(target: number, min: number, max: number, edges: number[]) {
  const fits = edges.filter((edge) => edge >= min && edge <= Math.min(target, max));
  return fits.length > 0 ? Math.max(...fits) : target;
}
