/** 使う人が選んだ列の表示。選んでいない列は持たないので、後から足した列は既定の表示になる */
export type ColumnVisibility = Readonly<Record<string, boolean>>;

interface Hideable {
  key: string;
  defaultHidden?: boolean;
}

export const isColumnShown = (column: Hideable, visibility: ColumnVisibility) =>
  visibility[column.key] ?? !column.defaultHidden;

/** 既定と同じ値でも覚える。選んだ列は、幅が足りなくても省かないため。消すのは「初めの表示に戻す」だけ */
export const setColumnShown = (visibility: ColumnVisibility, column: Hideable, isShown: boolean): ColumnVisibility => ({
  ...visibility,
  [column.key]: isShown,
});

/** 省略記号と 1 字（札の余白も含む）が読める幅を下限にする */
export const MIN_COLUMN = 72;
export const MAX_COLUMN = 960;
export const clampColumn = (width: number) => Math.round(Math.min(MAX_COLUMN, Math.max(MIN_COLUMN, width)));

/** anchor から target までを、まとめて選ぶか外します。anchor が表示の中に無いときは、target だけを変えます */
export function selectRange(
  keys: readonly string[],
  selected: readonly string[],
  anchor: string | null,
  target: string,
  isOn: boolean,
): string[] {
  const to = keys.indexOf(target);
  const from = anchor === null ? -1 : keys.indexOf(anchor);
  const range = from === -1 ? [target] : keys.slice(Math.min(from, to), Math.max(from, to) + 1);
  const others = selected.filter((key) => !range.includes(key));
  return isOn ? [...others, ...range] : others;
}

/** 高さのそろった行のうち、描く範囲（start 以上 end 未満） */
export function rowWindow(scrollTop: number, viewport: number, rowHeight: number, count: number, overscan = 8) {
  const visible = Math.ceil(viewport / rowHeight) + overscan * 2;
  const start = Math.max(0, Math.min(Math.floor(scrollTop / rowHeight) - overscan, count - visible));
  return { start, end: Math.min(count, start + visible) };
}

export interface TreeRow<Row> {
  row: Row;
  depth: number;
  /** 中に行があるか */
  hasRows: boolean;
  isOpen: boolean;
}

/** 開いている行の中身を、下に並べた 1 本の一覧にします */
export function flattenRows<Row>(
  rows: readonly Row[],
  keyOf: (row: Row) => string,
  subRowsOf: ((row: Row) => readonly Row[] | undefined) | undefined,
  expanded: readonly string[],
  depth = 0,
): TreeRow<Row>[] {
  return rows.flatMap((row) => {
    const inner = subRowsOf?.(row);
    const isOpen = inner !== undefined && expanded.includes(keyOf(row));
    const self = { row, depth, hasRows: inner !== undefined, isOpen };
    return isOpen ? [self, ...flattenRows(inner, keyOf, subRowsOf, expanded, depth + 1)] : [self];
  });
}
