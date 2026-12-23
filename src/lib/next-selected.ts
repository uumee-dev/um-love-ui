/** 選んでいる項目が並びから消えたときに、次に選ぶ項目。同じ位置に来たもの、末尾だったら 1 つ前を選びます */
export function nextSelected(
  before: readonly string[],
  selected: string,
  after: readonly string[],
): string | undefined {
  if (after.includes(selected)) return selected;
  const at = Math.max(0, before.indexOf(selected));
  const following = before.slice(at + 1).find((id) => after.includes(id));
  const preceding = before.slice(0, at).findLast((id) => after.includes(id));
  return following ?? preceding ?? after[0];
}
