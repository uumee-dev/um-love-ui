/** 絞り込みで件数が減っても、ある範囲のページにします（0 から） */
export const clampPage = (page: number, total: number, pageSize: number) =>
  Math.min(Math.max(0, page), Math.max(0, Math.ceil(total / pageSize) - 1));

/** 送る先があるか。いま選んでいる件数と、選べるいちばん少ない件数の、どちらかで分かれるなら出します */
export const needsPager = (total: number, pageSize: number, sizes: readonly number[]) =>
  total > Math.min(pageSize, ...sizes);

/** 件数の選択肢。いまの件数が選択肢になければ足して、小さい順に並べます */
export const pageSizes = (pageSize: number, sizes: readonly number[]): number[] =>
  [...new Set([...sizes, pageSize])].toSorted((a, b) => a - b);

/** いまのページに出す分だけを取り出します */
export const pageOf = <T>(rows: readonly T[], page: number, pageSize: number): T[] => {
  const start = clampPage(page, rows.length, pageSize) * pageSize;
  return rows.slice(start, start + pageSize);
};

/** ページ番号の並び。最初・最後・いまの前後だけを残し、間は null にします（最大 7 個。幅が変わらない） */
export function pageWindow(page: number, count: number): (number | null)[] {
  const all = Array.from({ length: count }, (_, index) => index);
  if (count <= 7) return all;
  if (page < 4) return [...all.slice(0, 5), null, count - 1];
  if (page > count - 5) return [0, null, ...all.slice(-5)];
  return [0, null, page - 1, page, page + 1, null, count - 1];
}
