import { cn } from "cn";
import { ArrowDown, ArrowUp, ChevronRight, Columns3, RotateCcw } from "lucide-react";
import {
  Fragment,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useCallback,
} from "react";
import { edgeSpeed } from "../../lib/edge-scroll";
import {
  type ColumnVisibility,
  clampColumn,
  flattenRows,
  isColumnShown,
  MAX_COLUMN,
  MIN_COLUMN,
  rowWindow,
  selectRange,
  setColumnShown,
} from "../../lib/table";
import type { StatusTone, Tone } from "../../lib/tone";
import { useScrollEdges } from "../../lib/use-scroll-edges";
import { useValue } from "../../lib/use-value";
import type { Messages } from "../../locale/ja";
import { type Unit, unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";
import { ActionMenu } from "./action-menu";
import { Checkbox, CheckMark } from "./checkbox";
import { Empty } from "./empty";
import { IconButton } from "./icon-button";
import { Menu, type MenuEntry, RowContextMenu } from "./menu";
import { type LinkRender, PressFace } from "./press-face";
import { SelectionBar } from "./selection-bar";
import { Skeleton } from "./skeleton";

export interface TableColumn<Row> {
  /** 列を見分ける名前。並び順の key になります */
  key: string;
  /** 列の見出し */
  label: string;
  /** その列の中身。最初の列は、行の名前を置きます（onOpen を渡すと、ボタンになります） */
  render: (row: Row) => ReactNode;
  /** 数の列は end にして、桁をそろえます */
  align?: "start" | "end";
  /** 列の幅（"8rem" など） */
  width?: string;
  /**
   * 中身の幅の上限（"8rem" など。省くと 20rem）。超える中身は省略記号で切り、乗せると全文を出します。
   * "max(8rem, 14cqi)" のように書くと、表が広いときだけ広がります（cqi は表の幅の 1%）
   */
  maxWidth?: string;
  /** 長い文の列は、折り返します。maxWidth があれば、短い中身では細くなり、その幅を超えたら折り返します。ほかの列は 1 行で出し、入りきらない表は横に送ります */
  wrap?: boolean;
  /**
   * 表が入りきらないときに、省いてよい列です。小さい数の列から順に、列ごと省きます。
   * 省いた値は、行を開いた先で読めるようにします
   */
  hideOrder?: number;
  /** 列の名前をクリックして、並べ替えられるようにします */
  canSort?: boolean;
  /** 最初にこの列で並べたときの向き。日付や容量は desc にすると、新しい順・大きい順から始まります */
  firstDirection?: "asc" | "desc";
  /** 初めは出さない列。columnPicker の表で、使う人が出せます */
  defaultHidden?: boolean;
}

export interface TableSort {
  /** 並べ替えている列の key */
  key: string;
  /** 昇順（asc）か降順（desc）か */
  direction: "asc" | "desc";
}

/** renderRow から行に付ける属性。アプリのドラッグや右クリックのメニューが使います。同じ名前の、表の側の動きより優先します */
export interface TableRowProps extends Omit<HTMLAttributes<HTMLTableRowElement>, "className" | "style"> {
  /** 行の要素への参照 */
  ref?: Ref<HTMLTableRowElement>;
  /** 選んでいる行の色にします（表の外で選択を持つとき） */
  isPicked?: boolean;
  /** つかんで動かしている行。薄くします */
  isDragging?: boolean;
  /** 落とす先になっている行。縁を光らせます */
  isDropTarget?: boolean;
  /** 行に付ける印（data-entry など） */
  [data: `data-${string}`]: string | undefined;
}

interface DataTableProps<Row> {
  /** 何の表か（読み上げ用） */
  label: string;
  /** 列の定義 */
  columns: readonly TableColumn<Row>[];
  /** 表示する行 */
  rows: readonly Row[];
  /** 行を見分ける文字を返します。選択と onSortChange の後も、同じ行は同じ文字にします */
  rowKey: (row: Row) => string;
  /** 行の名前。チェックボックスと操作の読み上げに使います */
  rowLabel?: (row: Row) => string;
  /** いまの並び順。並べ替えた rows は、利用側が渡します */
  sort?: TableSort;
  /** 列の見出しで並び順を変えたときに呼びます。行の並べ替えはアプリが行います */
  onSortChange?: (sort: TableSort) => void;
  /** 選んでいる行の key。渡すと、左にチェックボックスを出します。ほかのページの key は残します */
  selected?: readonly string[];
  /** 選んでいる行が変わったときに呼びます */
  onSelectedChange?: (selected: string[]) => void;
  /** 選んでいる行にまとめて行う操作（Button）。選んでいる間、表の下に出します */
  bulkActions?: (selected: readonly string[], clear: () => void) => ReactNode;
  /** 件数の単位（「枚」など） */
  unit?: Unit;
  /** 行をクリックしたときの動き */
  onOpen?: (row: Row) => void;
  /** 行を別のページへのリンクにするときの要素（<a href="…" /> やルーターのリンク）。最初の列がリンクになり、行のクリックでも開きます */
  rowLink?: (row: Row) => LinkRender | undefined;
  /** 行ごとの操作。右端のボタンから開きます */
  rowActions?: (row: Row) => readonly MenuEntry[];
  /** 行の右端に、いつも見せる操作（Button）。横に送っても残ります。数が多いときは rowActions にまとめます */
  rowTools?: (row: Row) => ReactNode;
  /** 列に分けずに、行の幅いっぱいに出す中身。一覧に挟むフォルダなど、列の値を持たない行だけに返します */
  spanRow?: (row: Row) => ReactNode;
  /** 行の深さ（0 から）。最初の列を字下げします。中の行を、アプリの側で並べるときに使います */
  depthOf?: (row: Row) => number;
  /**
   * 行を自分のコンポーネントで包みます。draw に属性を渡すと、行を描きます。
   * 行ごとに Hooks を使うとき（アプリのドラッグのライブラリなど）に使います
   */
  renderRow?: (row: Row, draw: (props?: TableRowProps) => ReactNode) => ReactNode;
  /** いま開いている行の key */
  current?: string;
  /** 最後の行に出す合計。列の key ごとに渡します */
  total?: Readonly<Record<string, ReactNode>>;
  /**
   * 高さの上限（"24rem" など）。超える行は中でスクロールし、列の名前は上に残ります。
   * "fill" は、置いた場所の下の端までです。指定すると、200 行を超える表は見えている行だけを描きます
   */
  maxHeight?: string;
  /** 列の名前の右端から、出す列を選べるようにします。最初の列は隠せません */
  columnPicker?: boolean;
  /** 列の表示のうち、既定と違うもの（列の key ごと） */
  columnVisibility?: ColumnVisibility;
  /** 出す列を変えたときに呼びます */
  onColumnVisibilityChange?: (visibility: ColumnVisibility) => void;
  /** 列の境目をドラッグして、幅を変えられるようにします。ダブルクリックで中身に合わせます */
  resizable?: boolean;
  /** 変えた列の幅（列の key ごとの px） */
  columnWidths?: Readonly<Record<string, number>>;
  /** 列の幅を変えたときに呼びます */
  onColumnWidthsChange?: (widths: Readonly<Record<string, number>>) => void;
  /** 行の中の行を返します（分類の中の商品など）。返した行は、左の印で開くと下に並びます */
  subRows?: (row: Row) => readonly Row[] | undefined;
  /** 開いている行の key */
  expanded?: readonly string[];
  /** 開いている行が変わったときに呼びます */
  onExpandedChange?: (expanded: string[]) => void;
  /** 行をつかんで動かすときの id（DragMove の中で使います） */
  dragIdOf?: (row: Row) => string | undefined;
  /** 行に落とせるときの id（DragMove の中で使います） */
  dropIdOf?: (row: Row) => string | undefined;
  /**
   * 行のまとまりの名前と色を返します（期限の「今週」など）。同じ名前が続く行の上に、見出しと件数を出します。
   * まとまりの順に並べた rows を渡します
   */
  groupBy?: (row: Row) => { label: string; tone?: Tone | StatusTone };
  /** 読み込み中か。行がまだないときは、形を出します */
  loading?: boolean;
  /** 読み込めなかったときに、行の代わりに出すもの（Empty や Notice） */
  error?: ReactNode;
  /** 行がないときに出すもの（Empty など） */
  empty?: ReactNode;
  /** 表の中の文（selectAll・columns・reset・actions・empty） */
  labels?: Partial<Messages["dataTable"]["labels"]>;
}

const HEAD = "sticky top-0 z-2 h-10 whitespace-nowrap border-b bg-head px-3 font-normal @max-md:px-2";
const CELL = "border-b bg-inherit px-3 py-2 @max-md:px-2";
const SELECT = "sticky left-0 z-1 w-11 min-w-11 max-w-11 pr-0! pl-4!";
/** 移す先の行の枠 */
const DROP_EDGE = [
  "*:shadow-[inset_0_2px_0_0_var(--tone),inset_0_-2px_0_0_var(--tone)]",
  "*:first:shadow-[inset_0_2px_0_0_var(--tone),inset_0_-2px_0_0_var(--tone),inset_2px_0_0_0_var(--tone)]",
  "*:last:shadow-[inset_0_2px_0_0_var(--tone),inset_0_-2px_0_0_var(--tone),inset_-2px_0_0_0_var(--tone)]",
];
/** 固定した列の先に、下を通る中身の影を落とす */
const PINNED_EDGE =
  "after:pointer-events-none after:absolute after:inset-y-0 after:left-full after:w-3 after:bg-linear-to-r after:from-[color-mix(in_oklab,var(--foreground)_12%,transparent)] after:to-transparent";
const ACTION_EDGE =
  "before:pointer-events-none before:absolute before:inset-y-0 before:right-full before:w-3 before:bg-linear-to-l before:from-[color-mix(in_oklab,var(--foreground)_12%,transparent)] before:to-transparent";

/** 同じまとまりが続く所の、先頭の行の位置と、その見出し */
function groupStarts<Row>(rows: readonly Row[], groupBy: NonNullable<DataTableProps<Row>["groupBy"]>) {
  const starts = new Map<number, { label: string; tone?: Tone | StatusTone; count: number }>();
  let last: { label: string; count: number } | undefined;
  for (const [index, row] of rows.entries()) {
    const group = groupBy(row);
    if (group.label !== last?.label) {
      last = { ...group, count: 0 };
      starts.set(index, last);
    }
    last.count += 1;
  }
  return starts;
}

/** 見えている行だけを描き始める行数 */
const VIRTUAL_OVER = 200;
/** 左右の余白（px-3） */
const CELL_PADDING = 24;

/** 置いた場所から、スクロールする親の下の端までの高さ */
function useFillHeight(element: HTMLElement | null, isOn: boolean) {
  const [height, setHeight] = useState<number>();
  useLayoutEffect(() => {
    if (!element || !isOn) return;
    let scroller = element.parentElement;
    while (scroller && !/auto|scroll/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
    const measure = () => {
      const top = element.getBoundingClientRect().top;
      // 表の下に続くもの（選択中のバー）の高さを空ける。浮いたバーが、合計の行に重ならないように
      let below = 0;
      for (let next = element.nextElementSibling; next instanceof HTMLElement; next = next.nextElementSibling)
        if (getComputedStyle(next).position !== "absolute")
          below += next.offsetHeight + 2 * parseFloat(getComputedStyle(next).marginTop);
      const offset = scroller ? top - scroller.getBoundingClientRect().top + scroller.scrollTop : top + window.scrollY;
      setHeight(Math.max(240, (scroller?.clientHeight ?? window.innerHeight) - offset - 16 - below));
    };
    const resize = new ResizeObserver(measure);
    // 上の中身だけが高くなることがある（絞り込みが 2 段に回るなど）。親と、その前に並ぶ要素を、外側まで見る
    const watch = () => {
      resize.disconnect();
      for (let node: Element | null = element; node && node !== scroller; node = node.parentElement) {
        for (let before = node.previousElementSibling; before; before = before.previousElementSibling)
          resize.observe(before);
        if (node.parentElement) resize.observe(node.parentElement);
      }
      for (let next = element.nextElementSibling; next; next = next.nextElementSibling) resize.observe(next);
      resize.observe(scroller ?? document.body);
      measure();
    };
    watch();
    const added = new MutationObserver(watch);
    for (let node = element.parentElement; node && node !== scroller; node = node.parentElement)
      added.observe(node, { childList: true });
    void document.fonts.ready.then(measure);
    return () => {
      resize.disconnect();
      added.disconnect();
    };
  }, [element, isOn]);
  return height;
}

interface ResizeHandleProps {
  label: string;
  width: number | undefined;
  onResize: (width: number) => void;
}

/** 列の名前の右端の、つまむ所。ドラッグで幅を変え、ダブルクリックで中身の幅に合わせます */
function ResizeHandle({ label, width, onResize }: ResizeHandleProps) {
  const words = useMessages();
  // extra は、端で送った量。列は、ポインターを動かした分に足して広げる
  const drag = useRef<{ x: number; width: number; now: number; extra: number; frame: number } | null>(null);
  const resize = useRef(onResize);
  useLayoutEffect(() => {
    resize.current = onResize;
  });
  const apply = () => {
    const at = drag.current;
    if (at) resize.current(clampColumn(at.width + at.now - at.x + at.extra));
  };
  /** 表の端でドラッグしている間は、見えていない先へ送る */
  const follow = (scroller: Element) => {
    const at = drag.current;
    if (!at) return;
    const box = scroller.getBoundingClientRect();
    const speed = at.now === at.x ? 0 : edgeSpeed(at.now, box.left, box.right);
    const width = at.width + at.now - at.x + at.extra;
    // 右へは、先に列を広げて、送る先を作る
    if (speed > 0 && width < MAX_COLUMN) {
      at.extra += speed;
      apply();
      scroller.scrollLeft += speed;
    } else if (speed < 0 && scroller.scrollLeft > 0 && width > MIN_COLUMN) {
      const before = scroller.scrollLeft;
      scroller.scrollLeft += speed;
      at.extra += scroller.scrollLeft - before;
      apply();
    }
    at.frame = requestAnimationFrame(() => follow(scroller));
  };
  const stop = () => {
    if (drag.current) cancelAnimationFrame(drag.current.frame);
    drag.current = null;
  };
  useEffect(() => stop, []);
  const measure = (handle: HTMLElement) => handle.parentElement?.offsetWidth ?? MIN_COLUMN;
  const fit = (handle: HTMLElement) => {
    const cell = handle.parentElement as HTMLTableCellElement;
    const rows = cell.closest("table")?.rows ?? [];
    let widest = 0;
    for (const row of rows) {
      const body = row.cells[cell.cellIndex]?.querySelector<HTMLElement>("[data-cell]");
      if (!body) continue;
      const { width: before, maxWidth } = body.style;
      body.style.width = "max-content";
      body.style.maxWidth = "none";
      widest = Math.max(widest, body.offsetWidth);
      body.style.width = before;
      body.style.maxWidth = maxWidth;
    }
    onResize(clampColumn(widest + CELL_PADDING + 1));
  };
  return (
    <span
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label={words.dataTable.columnWidth(label)}
      aria-valuenow={width ?? MIN_COLUMN}
      aria-valuemin={MIN_COLUMN}
      aria-valuemax={MAX_COLUMN}
      className="focus-ring group/resize absolute inset-y-0 right-0 z-4 flex w-3 cursor-col-resize touch-none select-none justify-end pointer-coarse:w-6"
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        const x = event.clientX;
        drag.current = { x, width: measure(event.currentTarget), now: x, extra: 0, frame: 0 };
        const scroller = event.currentTarget.closest("table")?.parentElement;
        if (scroller) follow(scroller);
      }}
      onPointerMove={(event) => {
        if (!drag.current) return;
        drag.current.now = event.clientX;
        apply();
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onDoubleClick={(event) => fit(event.currentTarget)}
      onKeyDown={(event) => {
        const step = event.key === "ArrowRight" ? 16 : event.key === "ArrowLeft" ? -16 : 0;
        if (step) onResize(clampColumn(measure(event.currentTarget) + step));
        else if (event.key === "Enter") fit(event.currentTarget);
        else return;
        event.preventDefault();
      }}
    >
      <span className="my-2 w-px bg-border transition-[background-color] duration-(--duration-fast) group-hover/resize:bg-foreground" />
    </span>
  );
}

/** 行の中の操作と、ポータルに出たメニューのクリックでは、行を開かない */
const isRowClick = (event: MouseEvent<HTMLElement>) =>
  event.target instanceof Element &&
  event.currentTarget.contains(event.target) &&
  !event.target.closest("a,button,input,label,select,textarea,[role=checkbox],[role=switch]");

/** 行の入れ物。items を渡すと、右クリックでも行の操作を開く */
function Body({ items, children }: { items?: (key: string) => readonly MenuEntry[] | undefined; children: ReactNode }) {
  if (items) return <RowContextMenu items={items}>{children}</RowContextMenu>;
  return <tbody className="[&>tr:last-child>td]:border-b-0">{children}</tbody>;
}

/** 省略記号で切れているセルに乗ったら、全文を title で読めるようにする */
function tellCut({ currentTarget }: { currentTarget: HTMLElement }) {
  const isCut = [...currentTarget.querySelectorAll<HTMLElement>("*")].some((node) => {
    const style = getComputedStyle(node);
    if (style.webkitLineClamp !== "none") return node.scrollHeight > node.clientHeight + 1;
    return style.textOverflow === "ellipsis" && node.scrollWidth > node.clientWidth;
  });
  if (isCut) currentTarget.title = currentTarget.innerText;
  else currentTarget.removeAttribute("title");
}

/**
 * 値を行と列で比べる表です。横にはみ出すときは、最初の列を残して送ります。
 * 選べる表は、Shift + クリックで間をまとめて、Ctrl（⌘）+ クリックで 1 行ずつ選べます。行の操作は右クリックでも開きます
 */
export function DataTable<Row>({
  label,
  columns: allColumns,
  rows: topRows,
  rowKey,
  rowLabel,
  sort,
  onSortChange,
  selected,
  onSelectedChange,
  bulkActions,
  unit = useMessages().unit,
  onOpen,
  rowLink,
  rowActions,
  rowTools,
  spanRow,
  depthOf,
  renderRow,
  current,
  total,
  maxHeight,
  loading = false,
  error,
  empty,
  columnPicker = false,
  columnVisibility,
  onColumnVisibilityChange,
  resizable = false,
  columnWidths,
  onColumnWidthsChange,
  subRows,
  expanded,
  onExpandedChange,
  dragIdOf,
  dropIdOf,
  groupBy,
  labels,
}: DataTableProps<Row>) {
  const words = useMessages();
  const text = { ...words.dataTable.labels, ...labels };
  const [opened, setOpened] = useValue<readonly string[]>(expanded, [], (next) => onExpandedChange?.([...next]));
  const tree = flattenRows(topRows, rowKey, subRows, opened);
  const rows = tree.map((item) => item.row);
  const { ref, element, start, end } = useScrollEdges<HTMLDivElement>();
  const [visibility, setVisibility] = useValue<ColumnVisibility>(columnVisibility, {}, onColumnVisibilityChange);
  const [widths, setWidths] = useValue<Readonly<Record<string, number>>>(columnWidths, {}, onColumnWidthsChange);
  const columns = columnPicker
    ? allColumns.filter((column, index) => index === 0 || isColumnShown(column, visibility))
    : allColumns;
  const isFill = maxHeight === "fill";
  const fillHeight = useFillHeight(element, isFill);
  const height = isFill ? fillHeight && `${fillHeight}px` : maxHeight;
  // 行の高さがそろわないと位置を計算できないので、折り返す列がある表は全部描く
  const isVirtual =
    maxHeight !== undefined && rows.length > VIRTUAL_OVER && !groupBy && !columns.some((column) => column.wrap);
  const [rowHeight, setRowHeight] = useState(45);
  const [scrollTop, setScrollTop] = useState(0);
  const span = isVirtual
    ? rowWindow(scrollTop, element?.clientHeight || 600, rowHeight, rows.length)
    : { start: 0, end: rows.length };
  const anchor = useRef<string | null>(null);
  const isShift = useRef(false);
  useEffect(() => {
    if (!element || !isVirtual) return;
    const update = () => setScrollTop(element.scrollTop);
    update();
    element.addEventListener("scroll", update, { passive: true });
    return () => element.removeEventListener("scroll", update);
  }, [element, isVirtual]);
  useLayoutEffect(() => {
    const measured = element?.querySelector<HTMLElement>("tbody > tr[data-row]")?.offsetHeight;
    if (isVirtual && measured) setRowHeight(measured);
  }, [element, isVirtual, columns.length]);
  // 開いている行が描く範囲の外にあるときは、そこまで送る
  const currentIndex = current === undefined ? -1 : rows.findIndex((row) => rowKey(row) === current);
  useEffect(() => {
    if (!element || !isVirtual || currentIndex < 0) return;
    const top = currentIndex * rowHeight;
    if (top < element.scrollTop || top + rowHeight * 2 > element.scrollTop + element.clientHeight)
      element.scrollTo({ top: Math.max(0, top - element.clientHeight / 2) });
  }, [element, isVirtual, currentIndex, rowHeight]);
  // 並べ替えに使っている列は、何の順か分かるように、最後まで残す
  // 使う人が幅を決めた後は、列を勝手に省かず、横に送る（広げている列が消えないように）
  // 出す列を選んだ後も同じ（選んだ列が、省略で出ないままにならないように）
  const isArranged =
    (resizable && Object.keys(widths).length > 0) || (columnPicker && Object.keys(visibility).length > 0);
  const hideable = (isArranged ? [] : columns)
    .filter((column) => column.hideOrder !== undefined)
    .toSorted(
      (a, b) =>
        Number(a.key === sort?.key) - Number(b.key === sort?.key) || (a.hideOrder as number) - (b.hideOrder as number),
    )
    .map((column) => column.key);
  // 数を途中で切らないように、入りきらない列は丸ごと省く。中身の幅は描くまで分からないので、描いた後に測る。
  // 省く列を決めるのは、列・行・置いた幅が変わったときだけ（送るたびに決め直すと、途中の長い値で列が減ったまま戻らない）
  const omittedRef = useRef<readonly string[]>([]);
  const [omitted, setOmitted] = useState<readonly string[]>([]);
  /** 決めた列を隠し、描いている列の幅を覚える */
  const settle = useCallback(() => {
    const table = element?.querySelector("table");
    if (!element || !table) return;
    for (const cell of element.querySelectorAll<HTMLElement>("[data-col]"))
      cell.hidden = omittedRef.current.includes(cell.dataset.col ?? "");
    // 見えている行だけを描くと、列の幅が送るたびに変わるので、広がった幅は縮めない。覚えるのは中身の幅にする
    // （表いっぱいに引き伸ばした幅を覚えると、省いた列の分まで広がったままになり、列が次々に省かれる）
    const heads = [...element.querySelectorAll<HTMLElement>("th[data-col]")];
    // 余りを受け取る最後の列は、中身の幅で測る
    const last = heads.at(-1);
    const lastWidth = last?.style.width ?? "";
    if (isVirtual) table.style.width = "max-content";
    if (isVirtual && last && !lastWidth) last.style.width = "auto";
    const natural = isVirtual ? heads.map((head) => head.offsetWidth) : [];
    table.style.width = "";
    if (last && isVirtual) last.style.width = lastWidth;
    for (const [index, head] of heads.entries()) {
      const isFixed = widths[head.dataset.col ?? ""] !== undefined;
      head.style.minWidth =
        isVirtual && !isFixed ? `${Math.max(natural[index], parseFloat(head.style.minWidth) || 0)}px` : "";
    }
  }, [element, isVirtual, widths]);
  // 送って描いた行にも、同じ列を隠す
  useLayoutEffect(settle);
  const hideKeys = JSON.stringify(hideable);
  const shownKeys = JSON.stringify(columns.map((column) => column.key));
  // 一部だけを描く表は、行の数で見る（rows を作り直すだけの親の再描画で、決め直さない）
  const rowsSign = isVirtual ? rows.length : topRows;
  useLayoutEffect(() => {
    const table = element?.querySelector("table");
    if (!element || !table) return;
    const keys = JSON.parse(hideKeys) as string[];
    let seen = "";
    // 一部だけを描く表は、表の幅が送るたびに変わるので、置いた幅だけを見る
    const size = () => (isVirtual ? `${element.clientWidth}` : `${element.clientWidth}/${table.offsetWidth}`);
    const fit = () => {
      omittedRef.current = [];
      element.removeAttribute("data-tight");
      for (const head of element.querySelectorAll<HTMLElement>("th[data-col]")) head.style.minWidth = "";
      settle();
      const next: string[] = [];
      for (const key of keys) {
        if (element.scrollWidth <= element.clientWidth) break;
        for (const cell of element.querySelectorAll<HTMLElement>(`[data-col="${CSS.escape(key)}"]`)) cell.hidden = true;
        next.push(key);
      }
      omittedRef.current = next;
      // 省ける列がもうないのに入りきらないときだけ、名前の列を細くする
      if (keys.length > 0 && element.scrollWidth > element.clientWidth) {
        element.setAttribute("data-tight", "");
        for (const head of element.querySelectorAll<HTMLElement>("th[data-col]")) head.style.minWidth = "";
        settle();
      }
      setOmitted((now) => (now.join("\n") === next.join("\n") ? now : next));
      seen = size();
    };
    fit();
    // 中身だけが広くなることもあるので、表の大きさも見る
    const observer = new ResizeObserver(() => {
      if (size() !== seen) fit();
    });
    observer.observe(element);
    observer.observe(table);
    void document.fonts.ready.then(fit);
    return () => observer.disconnect();
  }, [element, hideKeys, shownKeys, rowsSign, opened.length, isVirtual, settle]);
  const isLoadingFirst = loading && rows.length === 0;
  // 行の代わりに出すもの。あるときは、列の名前も出さない
  const instead = error ?? (rows.length === 0 && !loading ? (empty ?? <Empty title={text.empty} />) : null);
  if (instead)
    return (
      <div data-slot="data-table" className="surface w-full">
        {instead}
      </div>
    );

  const keys = rows.map(rowKey);
  const picked = keys.filter((key) => selected?.includes(key));
  const hidden = (selected?.length ?? 0) - picked.length;
  const nameOf = (row: Row) => rowLabel?.(row);
  const groups = groupBy && groupStarts(rows, groupBy);
  const align = (column: TableColumn<Row>) => (column.align === "end" ? "text-right tabular-nums" : "text-left");
  /** 最初の列は固定して、横に送っても何の行か分かるようにする */
  const pinned = (index: number) =>
    index === 0 && cn("sticky z-1", selected ? "left-11" : "left-0 pl-4", start && PINNED_EDGE);
  const hasEnd = Boolean(rowActions || rowTools) || columnPicker;
  const columnCount = columns.length + (selected ? 1 : 0) + (hasEnd ? 1 : 0);
  const select = (key: string, isOn: boolean, isRange: boolean) => {
    if (!selected) return;
    onSelectedChange?.(selectRange(keys, selected, isRange ? anchor.current : null, key, isOn));
    anchor.current = key;
  };
  const picker = columnPicker && (
    <Menu
      align="end"
      items={[
        ...allColumns.slice(1).map((column) => {
          // 幅が足りずに省いている列は、出ていないので、チェックを外して理由を添える。クリックすると出して、横に送る
          const isOmitted = omitted.includes(column.key);
          return {
            label: column.label,
            meta: isOmitted ? text.omitted : undefined,
            checked: isColumnShown(column, visibility) && !isOmitted,
            onCheckedChange: (isOn: boolean) => setVisibility(setColumnShown(visibility, column, isOn)),
          };
        }),
        "separator",
        {
          label: text.reset,
          icon: <RotateCcw />,
          disabled: Object.keys(visibility).length === 0 && Object.keys(widths).length === 0,
          onSelect: () => {
            setVisibility({});
            setWidths({});
          },
        },
      ]}
      trigger={<IconButton label={text.columns} icon={<Columns3 />} size="sm" />}
    />
  );
  /** 幅を変えた列は、中身をその幅で切る */
  const sized = (column: TableColumn<Row>) => {
    const width = widths[column.key];
    return resizable && width !== undefined
      ? { width: width - CELL_PADDING, maxWidth: width - CELL_PADDING }
      : undefined;
  };
  const toggle = (key: string) =>
    setOpened(opened.includes(key) ? opened.filter((item) => item !== key) : [...opened, key]);
  const content = (column: TableColumn<Row>, index: number, row: Row) => {
    const value = column.render(row);
    const fixed = sized(column);
    const capped = index === 0 ? column.maxWidth && `min(${column.maxWidth}, 45cqi)` : column.maxWidth;
    const body = (
      <span
        data-cell=""
        data-phrase={index === 0 ? "" : undefined}
        style={fixed ?? (capped ? { maxWidth: capped } : undefined)}
        className={cn(
          "flex flex-wrap items-center gap-1.5",
          column.align === "end" && "justify-end",
          index === 0 &&
            "max-w-[min(20rem,45cqi)] wrap-anywhere *:max-w-full in-data-under:w-max in-data-under:max-w-[min(15rem,45cqi)]",
          // ほかの列を省けるなら、名前を細く折る前に列を省く
          index === 0 && (hideable.length > 0 ? "min-w-[min(14rem,40cqi)] in-data-tight:min-w-24" : "min-w-28"),
          index > 0 &&
            (column.wrap
              ? cn("wrap-anywhere", column.maxWidth ? "w-max" : "min-w-48")
              : "w-max max-w-80 whitespace-nowrap"),
          column.align === "end" && index > 0 && "ml-auto",
          fixed && "min-w-0! flex-nowrap! overflow-hidden whitespace-nowrap",
          // 切る列は、字の途中で切らずに省略記号にする。flex には省略記号が付かないので block にする。
          // 2 つ目より後の札は、入らなければ丸ごと「…」になる
          (fixed || (index > 0 && !column.wrap)) &&
            "block! truncate *:max-w-full *:flex-nowrap! *:overflow-hidden *:text-ellipsis *:align-middle [&>*+*]:ml-1.5 **:[b]:truncate **:[img]:shrink-0",
          // 光る縁を持つもの（Avatar・状態の印・Switch など）が入るセルは、縁が欠けないように、切る位置を少し外に置く。
          // ほかのセルは hidden のまま（clip だと、見えない当たり判定まで幅に数えて、省略の判定がずれる）
          "[overflow-clip-margin:0.5rem] has-[[data-slot=avatar],.lamp,.gauge,[role=switch]]:overflow-clip! *:[overflow-clip-margin:0.5rem] [&>*:has(.lamp,.gauge,[role=switch],[data-slot=avatar])]:overflow-clip!",
          // タッチでは全文を出す。行の高さがそろわないと位置を計算できない表は、折り返さずに広げて横に送る
          isVirtual
            ? "pointer-coarse:w-max! pointer-coarse:max-w-none!"
            : "touch-full **:touch-full pointer-coarse:*:flex-wrap!",
        )}
      >
        {typeof value === "string" || typeof value === "number" ? (
          // 文字だけの中身は、要素に入れないと省略記号が付かない
          <span className={index === 0 && !fixed ? "line-clamp-2" : undefined}>{value}</span>
        ) : (
          value
        )}
      </span>
    );
    const link = index === 0 ? rowLink?.(row) : undefined;
    return index === 0 && (onOpen || link) ? (
      // inline-block のままだと、文字の下の余白の分だけ中身が上にずれる
      <PressFace
        render={link}
        data-row-link={link ? "" : undefined}
        data-row-name=""
        onClick={onOpen && (() => onOpen(row))}
        className="focus-ring inline-flex cursor-pointer rounded-sm text-left align-middle"
      >
        {body}
      </PressFace>
    ) : (
      body
    );
  };
  return (
    <div
      data-slot="data-table"
      className="surface @container relative flex max-h-full min-h-0 w-full min-w-0 flex-col p-px"
    >
      {loading && !isLoadingFirst && (
        <span aria-hidden data-tone="primary" className="absolute inset-x-4 top-0 z-4 h-0.5 overflow-hidden">
          <span className="block h-full w-2/5 animate-[gauge-run_var(--duration-loop)_var(--ease-loop)_infinite] rounded-full bg-tone" />
        </span>
      )}
      <div ref={ref} style={{ maxHeight: height }} className="min-h-0 overflow-auto rounded-xl">
        <table
          aria-label={label}
          aria-busy={loading || undefined}
          aria-rowcount={isVirtual ? rows.length + 1 : undefined}
          className="w-full border-separate border-spacing-0 text-sm"
        >
          <thead className="text-muted-foreground text-xs">
            <tr>
              {selected && (
                <th className={cn(HEAD, SELECT, "z-3!")}>
                  <span className="flex">
                    <Checkbox
                      aria-label={text.selectAll}
                      disabled={keys.length === 0}
                      checked={keys.length > 0 && picked.length === keys.length}
                      indeterminate={picked.length > 0 && picked.length < keys.length}
                      onCheckedChange={(isOn) => {
                        const others = selected.filter((key) => !keys.includes(key));
                        onSelectedChange?.(isOn ? [...others, ...keys] : others);
                      }}
                    />
                  </span>
                </th>
              )}
              {columns.map((column, index) => {
                const direction = sort?.key === column.key ? sort.direction : undefined;
                // 右そろえの列は、矢印を名前の左に出す（名前の右端が、値の右端とそろったままになる）
                const arrow = direction === "asc" ? <ArrowUp /> : direction === "desc" ? <ArrowDown /> : null;
                return (
                  <th
                    key={column.key}
                    data-col={column.key}
                    scope="col"
                    aria-sort={direction && (direction === "asc" ? "ascending" : "descending")}
                    style={{ width: widths[column.key] ?? column.width }}
                    onPointerEnter={tellCut}
                    className={cn(
                      HEAD,
                      align(column),
                      pinned(index),
                      index === 0 && "z-3!",
                      // 上に面が乗る一覧（ListDetail）では、余った幅を最後の列に寄せる。大事な列が左に詰まり、隠れない
                      index === columns.length - 1 && "in-data-under:w-full",
                    )}
                  >
                    <span
                      data-cell=""
                      style={sized(column)}
                      className={cn(
                        "inline-block align-middle",
                        sized(column) && "touch-full overflow-hidden text-ellipsis whitespace-nowrap",
                      )}
                    >
                      {column.canSort ? (
                        <button
                          type="button"
                          onClick={() =>
                            onSortChange?.({
                              key: column.key,
                              direction: direction
                                ? direction === "asc"
                                  ? "desc"
                                  : "asc"
                                : (column.firstDirection ?? "asc"),
                            })
                          }
                          className={cn(
                            "focus-ring -mx-2 inline-flex h-8 cursor-pointer items-center gap-1 rounded-md px-2 hover:bg-hover hover:text-foreground [&_svg]:size-3.5",
                            direction && "font-bold text-foreground",
                          )}
                        >
                          {column.align === "end" && arrow}
                          {column.label}
                          {column.align !== "end" && arrow}
                        </button>
                      ) : (
                        column.label
                      )}
                    </span>
                    {resizable && (
                      <ResizeHandle
                        label={column.label}
                        width={widths[column.key]}
                        onResize={(width) => setWidths({ ...widths, [column.key]: width })}
                      />
                    )}
                  </th>
                );
              })}
              {hasEnd && (
                <th className={cn(HEAD, "right-0 z-3! w-12 pr-2 pl-1 text-right", end && ACTION_EDGE)}>
                  <span className="sr-only">{text.actions}</span>
                  {picker}
                </th>
              )}
            </tr>
          </thead>
          <Body
            // 操作のない表では、外側の右クリックのメニュー（ContextMenu）に任せる
            {...(rowActions && {
              items: (key: string) => {
                const row = rows[keys.indexOf(key)];
                return row && rowActions(row);
              },
            })}
          >
            {isLoadingFirst &&
              // 届いた行と同じ、列ごとの形にする。棒の長さは、名前の列を長く、ほかの列を短くして、行ごとに少し変える
              [80, 62, 90, 70, 84].map((length) => (
                <tr key={length} className="bg-card">
                  {selected && (
                    <td className={cn(CELL, SELECT)}>
                      <Skeleton width="1.125rem" height="1.125rem" />
                    </td>
                  )}
                  {columns.map((column, index) => (
                    <td key={column.key} className={cn(CELL, "h-11", pinned(index))}>
                      <span className={cn("flex", column.align === "end" && "justify-end")}>
                        <Skeleton width={`${index === 0 ? length : length * 0.6}%`} />
                      </span>
                    </td>
                  ))}
                  {hasEnd && <td className={cn(CELL, "sticky right-0 z-1 w-12")} />}
                </tr>
              ))}
            {span.start > 0 && (
              <tr aria-hidden>
                <td colSpan={columnCount} style={{ height: span.start * rowHeight }} />
              </tr>
            )}
            {rows.slice(span.start, span.end).map((row, offset) => {
              const rowIndex = span.start + offset;
              const key = keys[rowIndex];
              const isPicked = selected?.includes(key) ?? false;
              const isCurrent = key === current;
              const name = nameOf(row);
              const node = tree[rowIndex];
              const spanned = spanRow?.(row);
              const indent = { paddingLeft: `${(depthOf?.(row) ?? 0) * 1.25}rem` };
              const draw = ({ isPicked: isMarked = false, isDragging, isDropTarget, ...props }: TableRowProps = {}) => (
                <tr
                  key={key}
                  data-row={key}
                  data-drag-id={dragIdOf?.(row)}
                  data-drop-id={dropIdOf?.(row)}
                  data-drop-label={dropIdOf && name}
                  aria-rowindex={isVirtual ? rowIndex + 2 : undefined}
                  data-tone="primary"
                  aria-current={isCurrent || undefined}
                  onClick={
                    onOpen || rowLink
                      ? (event) => {
                          if (!isRowClick(event)) return;
                          // リンクの行は、リンクをクリックしたことにする（onOpen はリンクの側で呼ぶ）
                          const link = event.currentTarget.querySelector<HTMLElement>("[data-row-link]");
                          if (link) link.click();
                          else onOpen?.(row);
                        }
                      : undefined
                  }
                  // 修飾キーを押しながらのクリックは、行を開かずに選ぶ
                  onClickCapture={(event) => {
                    const target = event.target as Element;
                    if (!selected || !(event.shiftKey || event.ctrlKey || event.metaKey)) return;
                    if (
                      !event.currentTarget.contains(target) ||
                      target.closest("[role=checkbox],input,a,[aria-haspopup]")
                    )
                      return;
                    event.preventDefault();
                    event.stopPropagation();
                    select(key, event.shiftKey || !isPicked, event.shiftKey);
                  }}
                  // Shift + クリックで、文字の選択が伸びないようにする
                  onMouseDown={selected && ((event) => event.shiftKey && event.preventDefault())}
                  {...props}
                  // 固定した列は下が透けてはいけないので、行の色は面の色に混ぜて作る
                  className={cn(
                    "bg-(--row) transition-[background-color] duration-(--duration-fast)",
                    (onOpen || rowLink || props.onClick) && "cursor-pointer",
                    props.tabIndex !== undefined && "focus-ring -outline-offset-2!",
                    isDragging && "opacity-50",
                    isCurrent
                      ? "[--row:color-mix(in_oklab,var(--tone)_30%,var(--card))] *:shadow-[inset_0_1.5px_0_0_var(--tone),inset_0_-1.5px_0_0_var(--tone)]"
                      : isPicked || isMarked || isDropTarget
                        ? "[--row:color-mix(in_oklab,var(--tone)_12%,var(--card))]"
                        : "[--row:var(--card)] hover:[--row:color-mix(in_oklab,var(--foreground)_7%,var(--card))] hover:*:first:shadow-[inset_2px_0_0_0_var(--primary-ink)]",
                    // 行に引くと固定した列の下に隠れるので、セルに引く
                    isDropTarget && DROP_EDGE,
                  )}
                >
                  {selected && (
                    // 選ぶ操作で、行を開かない
                    <td
                      className={cn(CELL, SELECT)}
                      onClick={(event) => event.stopPropagation()}
                      onClickCapture={(event) => (isShift.current = event.shiftKey)}
                    >
                      <span className="flex">
                        <CheckMark
                          aria-label={words.dataTable.select(name)}
                          checked={isPicked}
                          onCheckedChange={(isOn) => select(key, isOn, isShift.current)}
                        />
                      </span>
                    </td>
                  )}
                  {spanned && (
                    <td colSpan={columnCount - (selected ? 1 : 0)} className={cn(CELL, "h-11 max-w-0")}>
                      <div style={indent}>{spanned}</div>
                    </td>
                  )}
                  {(spanned ? [] : columns).map((column, index) => (
                    <td
                      key={column.key}
                      data-col={column.key}
                      onPointerEnter={tellCut}
                      onFocus={tellCut}
                      className={cn(CELL, "h-11", align(column), pinned(index))}
                    >
                      {index === 0 && subRows ? (
                        <span className="flex items-center gap-1" style={{ paddingLeft: `${node.depth * 1.25}rem` }}>
                          {node.hasRows ? (
                            <button
                              type="button"
                              aria-label={(node.isOpen ? words.dataTable.collapse : words.dataTable.expand)(name)}
                              aria-expanded={node.isOpen}
                              onClick={(event) => {
                                event.stopPropagation();
                                toggle(key);
                              }}
                              className="focus-ring flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
                            >
                              <ChevronRight
                                className={cn(
                                  "size-4 transition-[rotate] duration-(--duration-base)",
                                  node.isOpen && "rotate-90",
                                )}
                              />
                            </button>
                          ) : (
                            <span className="w-7 shrink-0" />
                          )}
                          {content(column, index, row)}
                        </span>
                      ) : index === 0 && depthOf ? (
                        <div style={indent}>{content(column, index, row)}</div>
                      ) : (
                        content(column, index, row)
                      )}
                    </td>
                  ))}
                  {hasEnd && !spanned && (
                    <td className={cn(CELL, "sticky right-0 z-1 w-12 py-1 pr-2 pl-1", end && ACTION_EDGE)}>
                      <div className="ml-auto flex w-max items-center gap-1.5">
                        {rowTools?.(row)}
                        {rowActions && (
                          <ActionMenu label={words.dataTable.actions(name)} items={() => rowActions(row)} />
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
              const line = renderRow ? <Fragment key={key}>{renderRow(row, draw)}</Fragment> : draw();
              const group = groups?.get(rowIndex);
              if (!group) return line;
              return (
                <Fragment key={key}>
                  <tr data-tone={group.tone ?? "primary"}>
                    <th scope="colgroup" colSpan={columnCount} className="px-4 pt-2.5 font-normal">
                      {/* 横に送っても、見出しは見えている幅に残す */}
                      <span className="group-head sticky left-4 w-[calc(100cqi-2.5rem)]">
                        {group.label}
                        <span data-count="">
                          {group.count} {unitFor(unit, group.count)}
                        </span>
                      </span>
                    </th>
                  </tr>
                  {line}
                </Fragment>
              );
            })}
            {span.end < rows.length && (
              <tr aria-hidden>
                <td colSpan={columnCount} style={{ height: (rows.length - span.end) * rowHeight }} />
              </tr>
            )}
          </Body>
          {total && !isLoadingFirst && (
            <tfoot className="font-bold">
              <tr>
                {selected && <td className={cn(SELECT, "sticky bottom-0 z-2! border-t bg-head")} />}
                {columns.map((column, index) => (
                  <td
                    key={column.key}
                    data-col={column.key}
                    className={cn(
                      "sticky bottom-0 h-11 whitespace-nowrap border-t bg-head px-3",
                      align(column),
                      pinned(index),
                      index === 0 && "z-2!",
                    )}
                  >
                    {total[column.key]}
                  </td>
                ))}
                {hasEnd && <td className="sticky right-0 bottom-0 z-2 border-t bg-head" />}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {end && !hasEnd && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-px right-px z-4 w-6 rounded-r-xl bg-linear-to-l from-card to-transparent"
        />
      )}
      {bulkActions && selected && (
        <SelectionBar
          count={selected.length}
          unit={unit}
          hidden={hidden}
          total={keys.length}
          onSelectAll={() => onSelectedChange?.([...selected.filter((key) => !keys.includes(key)), ...keys])}
          onClear={() => onSelectedChange?.([])}
        >
          {bulkActions(selected, () => onSelectedChange?.([]))}
        </SelectionBar>
      )}
    </div>
  );
}
