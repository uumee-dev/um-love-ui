import { cn } from "cn";
import { ArrowLeft } from "lucide-react";
import {
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { clamp, columnEdge, readWidth } from "../../lib/panel-size";
import { useElementWidth } from "../../lib/use-element-width";
import { useStored } from "../../lib/use-stored";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { HiddenClose } from "./overlay-parts";
import { ResizeHandle } from "./resize-handle";

interface ListDetailProps {
  /** 左の一覧（DataTable や ListItem の並び） */
  list: ReactNode;
  /** 一覧の上に固定するもの（PageHeader・検索） */
  listHeader?: ReactNode;
  /** 手前に出す中身（DetailPane など） */
  children: ReactNode;
  /** 何かを開いているか。閉じている間は、一覧が幅いっぱいに広がります */
  detailOpen: boolean;
  /** 中身を閉じて、一覧に戻る操作。開いている行をもう一度押したときに呼びます。狭い場所では、上の戻るリンクから呼びます */
  onBack: () => void;
  /** 狭い場所で、中身から一覧に戻るボタンの名前 */
  backLabel?: string;
  /** 一覧と中身を、いつも横に並べます。このときは面を重ねず、境界線を引くと幅を分け合います。children には、選ぶように促す Empty などを渡します */
  keepDetail?: boolean;
  /** 中身を開いたときに見える、一覧の幅（rem）。表を渡したときは、この幅に収まる列の切れ目に合わせます */
  listWidth?: number;
  /** 見える幅を覚える名前。渡したときだけ覚えます。画面ごとに違う名前にします */
  storageKey?: string | null;
}

/** 一覧の幅（px）の下限と、中身に残す幅。これより狭い場所では、1 つずつ見せる */
const LIST_MIN = 208;
const DETAIL_MIN = 320;
const WIDE = 672;

/**
 * 左の一覧から選んだ 1 件を、一覧の上に乗る面に出します。選んでいる行と面が光でつながり、一覧のどれを開いているかが分かります。
 * 面を開いても、縁を引いて広げても、下の一覧は動かず、隠れるだけです。DataTable は左に詰めて並ぶので、大事な列を先に書きます。
 * 開いている行をもう一度押すと閉じます。狭い場所では 1 つずつ見せ、一覧と中身を行き来します
 */
export function ListDetail({
  list,
  listHeader,
  children,
  detailOpen,
  onBack,
  backLabel = useMessages().listDetail.back,
  keepDetail = false,
  listWidth = 22,
  storageKey = null,
}: ListDetailProps) {
  const words = useMessages();
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [saved, save] = useStored(storageKey, (value) => readWidth(value, LIST_MIN, 1200));
  const [drag, setDrag] = useState<number>();
  const start = useRef(0);
  const body = useRef<HTMLDivElement>(null);
  const link = useRef<HTMLSpanElement>(null);
  const isWide = width >= WIDE;
  const hasDetail = detailOpen || keepDetail;
  const isSplit = isWide && hasDetail;
  const max = Math.max(LIST_MIN, width - DETAIL_MIN);
  const [edges, setEdges] = useState<number[]>([]);
  const first = clamp(listWidth * 16, LIST_MIN, max);
  const size = clamp(drag ?? saved ?? (keepDetail ? first : columnEdge(first, LIST_MIN, max, edges)), LIST_MIN, max);
  // 初めから開いているときは動かさず、開いた操作のときだけ、横から重ねる
  const [canMove, setCanMove] = useState(!detailOpen);
  if (!canMove && !detailOpen) setCanMove(true);

  // 開いた直後の面の縁を、下の表の列の切れ目に合わせる。列の幅は中身で決まるので測る
  useLayoutEffect(() => {
    const box = body.current;
    // 開いた後は測り直さない。絞り込みで列の幅が変わるたびに、面が動いてしまう
    if (!box || keepDetail || (canMove && detailOpen)) return;
    const measure = () => {
      const left = box.getBoundingClientRect().left;
      const next = [...box.querySelectorAll("th")].map((head) => Math.round(head.getBoundingClientRect().right - left));
      setEdges((now) => (now.join() === next.join() ? now : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const head of box.querySelectorAll("th")) observer.observe(head);
    return () => observer.disconnect();
  });

  // 選んでいる行の高さに、面の縁の光を合わせる。一覧の中身も並び替わるので、描くたびに測り直す
  useEffect(() => {
    const box = body.current;
    const line = link.current;
    if (!box || !line) return;
    const place = () => {
      const row = box.querySelector<HTMLElement>("[aria-current]:not([aria-current=false])");
      const area = box.getBoundingClientRect();
      const rect = (row?.closest<HTMLElement>("[data-slot=list-item]") ?? row)?.getBoundingClientRect();
      const top = Math.max(rect?.top ?? 0, area.top);
      const height = Math.min(rect?.bottom ?? 0, area.bottom) - top;
      line.hidden = height <= 0;
      line.style.top = `${top - (line.parentElement?.getBoundingClientRect().top ?? 0)}px`;
      line.style.height = `${height}px`;
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(box);
    for (const child of box.children) observer.observe(child);
    // 中の表が自分でスクロールすることもある
    box.addEventListener("scroll", place, { capture: true, passive: true });
    return () => {
      observer.disconnect();
      box.removeEventListener("scroll", place, { capture: true });
    };
  });

  /** 開いている行をもう一度押すと閉じる。空いた所を押しても閉じない */
  const closeAgain = (event: MouseEvent) => {
    const target = event.target as Element;
    // 中から開いたメニューやダイアログの操作は、一覧の外にある
    if (!event.currentTarget.contains(target) || getSelection()?.isCollapsed === false) return;
    const current = target.closest("[aria-current]:not([aria-current=false])");
    const control = target.closest("button, a, input, label, [role=checkbox], [role=button]");
    const isRowName = control !== null && control === (current?.querySelector("[data-row-name]") ?? current);
    if (!current || (control && !isRowName)) return;
    event.preventDefault();
    event.stopPropagation();
    onBack();
  };

  const handle = isSplit && (
    <ResizeHandle
      className={keepDetail ? "" : "absolute inset-y-0 left-0"}
      label={words.listDetail.width}
      value={size}
      min={LIST_MIN}
      max={max}
      onStart={() => {
        start.current = size;
        setDrag(size);
      }}
      onMove={(delta) => setDrag(clamp(start.current + delta, LIST_MIN, max))}
      onEnd={() =>
        setDrag((now) => {
          if (now !== undefined) save(Math.round(now));
          return undefined;
        })
      }
      onReset={() => save(undefined)}
    />
  );
  const header = listHeader && <div className="shrink-0">{listHeader}</div>;
  const under = (
    <div
      ref={body}
      onClickCapture={isSplit && !keepDetail ? closeAgain : undefined}
      data-under={isWide && !keepDetail ? "" : undefined}
      // 手前の面に隠れている幅。まとめて操作の帯と空の表示を、見えている側に置く
      style={{ "--covered": isSplit && !keepDetail ? `${width - size}px` : "0px" } as CSSProperties}
      className={cn(
        "surface min-h-0 flex-1 overflow-y-auto *:data-[slot=data-table]:rounded-none! *:data-[slot=data-table]:bg-transparent! *:data-[slot=data-table]:shadow-none! [&:not(:has(>[data-slot=data-table]))]:p-2",
        isSplit && keepDetail && "rounded-r-none! [--card-shadow:0_0_transparent]",
      )}
    >
      {list}
    </div>
  );
  const pane = hasDetail && (isWide || detailOpen) && (
    <div
      data-raised=""
      data-narrow={isWide ? undefined : ""}
      style={isSplit && !keepDetail ? { left: size } : undefined}
      className={cn(
        "flex min-h-0 min-w-0 flex-col transition-[opacity,translate] duration-(--duration-slow) ease-out-strong",
        // 横に並べる面は、影を付けず、一覧の右に付ける。乗せる面は、一覧に影を落とす
        isSplit && keepDetail ? cn("surface-beside relative flex-1", header && "rounded-tl-xl") : "surface-raised",
        isSplit && !keepDetail && "absolute -top-2 right-0 bottom-0 z-10",
        !isSplit && "relative flex-1",
        canMove && "starting:translate-x-6 starting:opacity-0",
      )}
    >
      {!keepDetail && handle}
      {isSplit && (
        <span
          ref={link}
          aria-hidden
          data-tone="primary"
          hidden
          className="absolute left-0 z-1 w-0.75 rounded-r-full bg-tone shadow-[0_0_10px_0_var(--tone)]"
        />
      )}
      <div className="min-h-0 flex-1 overflow-y-auto rounded-[inherit]">{children}</div>
      {isWide && !keepDetail && <HiddenClose onClick={onBack} />}
    </div>
  );
  const isListHidden = !isWide && detailOpen;
  // 狭い場所では、一覧があった所の上に、戻るリンクを出す。面の中には置かない
  const back = isListHidden && (
    <div className="-ml-2 shrink-0 pb-2">
      <Button variant="ghost" size="sm" icon={<ArrowLeft />} onClick={onBack}>
        {backLabel}
      </Button>
    </div>
  );

  // いつも両方を出すときは、横に並べて幅を分け合う
  if (keepDetail)
    return (
      <div ref={ref} className={cn("flex size-full min-h-0 min-w-0", !isWide && "flex-col")}>
        <div
          style={isSplit ? { width: size } : undefined}
          className={cn("flex min-h-0 min-w-0 flex-col", isSplit ? "shrink-0" : "flex-1", isListHidden && "hidden")}
        >
          {header}
          {under}
        </div>
        {back}
        {handle}
        {pane}
      </div>
    );
  // 開いたときだけ出す面は、一覧の上に乗せる。開いても、幅を変えても、下の一覧は動かず、隠れるだけにする
  return (
    <div ref={ref} className="flex size-full min-h-0 min-w-0 flex-col">
      {header && <div className={cn(isListHidden && "hidden")}>{header}</div>}
      {back}
      <div className="relative flex min-h-0 flex-1">
        <div className={cn("flex min-w-0 flex-1 flex-col", isListHidden && "hidden")}>{under}</div>
        {pane}
      </div>
    </div>
  );
}
