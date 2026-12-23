import { columnsFor } from "./columns";
import { useElementWidth } from "./use-element-width";

/**
 * 並べる数と 1 つの最小の幅（rem）から、最後の段に 1 つだけ残らない列数を出します。
 * 返した ref を、並べる要素に付けます。幅を測るまで、列数は undefined です
 */
export function useColumns<T extends HTMLElement>(count: number, min: number, gap = 0) {
  const [ref, width] = useElementWidth<T>();
  if (width === 0) return [ref, undefined] as const;
  const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
  return [ref, columnsFor(count, (width + gap * rem) / ((min + gap) * rem))] as const;
}
