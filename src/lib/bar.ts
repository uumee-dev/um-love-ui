/** 棒の始まりと長さ（%）。負の値があるときは、0 の位置から左右に伸ばします */
export function barSpan(value: number, values: readonly number[], max?: number) {
  const low = Math.min(0, ...values);
  const high = max ?? Math.max(0, ...values);
  const range = high - low;
  if (range <= 0) return { start: 0, width: 0 };
  const at = (amount: number) => ((Math.min(high, Math.max(low, amount)) - low) / range) * 100;
  return { start: at(Math.min(0, value)), width: at(Math.max(0, value)) - at(Math.min(0, value)) };
}
