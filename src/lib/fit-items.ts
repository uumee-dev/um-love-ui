/**
 * 1 行に入る分だけを、前から順に選びます。入りきらないときは、残りを開くボタン（moreWidth）の場所を空けます。
 * current は、入らない位置にあっても必ず出します（最後の 1 つと入れ替える）
 */
export function fitItems(widths: readonly number[], room: number, gap: number, moreWidth: number, current: number) {
  const all = widths.map((_, index) => index);
  const total = (indexes: readonly number[]) =>
    indexes.reduce((sum, index) => sum + widths[index], 0) + gap * Math.max(0, indexes.length - 1);
  if (total(all) <= room) return all;
  const shown: number[] = [];
  const has = current >= 0 && current < widths.length;
  for (const index of all) {
    const needsCurrent = has && index !== current && !shown.includes(current);
    const next = needsCurrent ? [...shown, index, current] : [...shown, index];
    if (total(next) + gap + moreWidth > room) break;
    shown.push(index);
  }
  if (has && !shown.includes(current)) shown.push(current);
  return shown;
}
