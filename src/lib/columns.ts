/**
 * 幅に fit 個まで入るときに、count 個を何列で並べるか。
 * 最後の段に 1 つだけ残らない、いちばん多い列数を選ぶ。1 列にするしかないときは、残るのを許して fit 列にする
 */
export function columnsFor(count: number, fit: number): number {
  const most = Math.max(1, Math.floor(fit));
  if (count <= most) return most;
  for (let columns = most; columns > 1; columns--) if (count % columns !== 1) return columns;
  return most;
}
