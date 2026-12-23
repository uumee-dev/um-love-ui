import { type ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { scrollUnder } from "../../lib/scroll-under";
import { type Unit, unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";

/** マウスは、この距離を動かすとドラッグを始める */
const DISTANCE = 6;
/** タッチは、この時間の長押しでドラッグを始める（その前に動かすと、スクロール） */
const HOLD = 250;
const HOLD_SLIP = 8;
/** ポインターから札までの距離と、画面の端との間 */
const CHIP_GAP = 12;
const CHIP_MARGIN = 4;
/** ここで始めた操作は、ドラッグにしない */
const OWN_CONTROLS = "input,textarea,select,[role=checkbox],[role=separator],[aria-haspopup]";

/** つかめる要素が、同じ id の落とせる先でもあるか */
const isDropTarget = (element: HTMLElement) => {
  const drop = `[data-drop-id="${CSS.escape(element.dataset.dragId ?? "")}"]`;
  return element.matches(drop) || element.querySelector(drop) !== null;
};

/**
 * 一緒に動かすもののうち、落とせる側でもあるもの（フォルダなど）の id。この id の先は自分自身です。
 * つかんだ要素とその並びで見るので、別の一覧の行と id が重なっても数えません
 */
const selfDropsOf = (source: HTMLElement, ids: readonly string[]) => {
  const list = [...(source.parentElement?.children ?? [])] as HTMLElement[];
  return new Set(
    ids.filter((id) =>
      (id === source.dataset.dragId ? [source] : list.filter((element) => element.dataset.dragId === id)).some(
        isDropTarget,
      ),
    ),
  );
};

interface DragMoveProps {
  /**
   * 中のうち、data-drag-id を付けた要素をつかんで、data-drop-id を付けた要素に落とせます。
   * GroupCard・TreeView・Breadcrumbs・DataTable は、props でこの印が付きます
   */
  children: ReactNode;
  /** 落としたときに呼びます。動かすものの id と、落とした先の id です */
  onMove: (ids: string[], to: string) => void;
  /** 落とせる先か。省くと、自分自身でなければ落とせます */
  canDrop?: (ids: readonly string[], to: string) => boolean;
  /** つかんだ要素の id から、一緒に動かすものを返します。選んでいるものをまとめて動かすときに使います */
  idsOf?: (id: string) => string[];
  /** ポインターについて動く札の中身。省くと、件数を出し、落とす先があるときは後ろに名前（data-drop-label）を足します */
  chip?: (ids: readonly string[], to?: string) => ReactNode;
  /** 動かすものの単位（「人」「点」など） */
  unit?: Unit;
}

/** 札の文を決めるもの。位置は、描き直さずに札の要素へ直に書く */
interface Dragging {
  ids: string[];
  /** 落とす先の名前 */
  to?: string;
}

/**
 * つかんで落として、別の場所に移します（ファイルをフォルダへ、人を部署へ、商品を分類へ）。
 * マウスは少し動かすと、タッチは長押ししてから動かすと始まります。
 * 落とす先には四隅の印が付き、スクロールする範囲やページの端に寄せると送ります。
 * ドラッグできない端末でも同じことができるように、MoveDialog を開く操作も置きます
 */
export function DragMove({
  children,
  onMove,
  canDrop,
  idsOf = (id) => [id],
  chip,
  unit = useMessages().unit,
}: DragMoveProps) {
  const words = useMessages();
  const [drag, setDrag] = useState<Dragging | null>(null);
  const latest = useRef({ onMove, canDrop, idsOf });
  latest.current = { onMove, canDrop, idsOf };
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  const pointer = useRef({ x: 0, y: 0 });
  const card = useRef<HTMLDivElement | null>(null);
  // このドラッグで札がいちばん広かった幅。落とす先が替わるたびに、右端で左右が入れ替わらないように
  const widest = useRef(0);
  /** 札を、ポインターの右下に置く。画面の端で切れるときは、反対側に出す */
  const place = () => {
    const element = card.current;
    if (!element) return;
    const { x, y } = pointer.current;
    const width = element.offsetWidth;
    const height = element.offsetHeight;
    widest.current = Math.max(widest.current, width);
    const view = document.documentElement;
    const isOverRight = x + CHIP_GAP + widest.current > view.clientWidth - CHIP_MARGIN;
    const isOverBottom = y + CHIP_GAP + height > view.clientHeight - CHIP_MARGIN;
    // 反対側でも、左端は文の長さで動かさない（いちばん広かった幅の分だけ左に置く）
    const left = isOverRight ? Math.max(CHIP_MARGIN, x - CHIP_GAP - widest.current) : x + CHIP_GAP;
    const top = isOverBottom ? y - CHIP_GAP - height : y + CHIP_GAP;
    element.style.transform = `translate3d(${left}px, ${top}px, 0)`;
  };

  const start = (event: React.PointerEvent) => {
    const target = event.target as Element;
    const source = target.closest<HTMLElement>("[data-drag-id]");
    if (!source || event.button !== 0 || !event.currentTarget.contains(source)) return;
    const own = target.closest(OWN_CONTROLS);
    if (own && source.contains(own)) return;
    stop.current?.();
    const id = source.dataset.dragId as string;
    const root = event.currentTarget;
    const isTouch = event.pointerType === "touch";
    const from = { x: event.clientX, y: event.clientY };
    let isArmed = !isTouch;
    let ids: string[] | null = null;
    // 落とせる側でもあるもの（フォルダなど）の id。別の表の行と id が重なっても、自分自身とは数えない
    let selfDrops = new Set<string>();
    let over: HTMLElement | null = null;
    let frame = 0;
    widest.current = 0;

    const mark = (next: HTMLElement | null) => {
      over?.removeAttribute("data-drop-over");
      over = next;
      over?.setAttribute("data-drop-over", "");
    };
    const targetAt = (x: number, y: number) => {
      const found = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-drop-id]") ?? null;
      const to = found?.dataset.dropId;
      // 別の DragMove の先には落とさない
      if (!to || !ids || !root.contains(found) || (ids.includes(to) && selfDrops.has(to))) return null;
      return (latest.current.canDrop?.(ids, to) ?? true) ? found : null;
    };
    const move = (next: PointerEvent) => {
      const slip = Math.hypot(next.clientX - from.x, next.clientY - from.y);
      if (!isArmed) {
        if (slip > HOLD_SLIP) finish();
        return;
      }
      if (!ids) {
        if (slip < DISTANCE) return;
        // 長押しで右クリックのメニューが開いた後は、ドラッグにしない
        if (isTouch && document.querySelector("[role=menu]")) return finish();
        ids = latest.current.idsOf(id);
        selfDrops = selfDropsOf(source, ids);
        window.getSelection()?.removeAllRanges();
      }
      pointer.current = { x: next.clientX, y: next.clientY };
      schedule();
    };
    const schedule = () => {
      if (ids) frame ||= requestAnimationFrame(tick);
    };
    // 落とす先の判定・札の移動・端での送りは、1 コマに 1 回だけ。読んでから書く
    const tick = () => {
      frame = 0;
      if (!ids) return;
      const { x, y } = pointer.current;
      const next = targetAt(x, y);
      place();
      mark(next);
      const to = next?.dataset.dropLabel;
      const moving = ids;
      setDrag((now) => (now && now.ids === moving && now.to === to ? now : { ids: moving, to }));
      // ポインターを止めていても、端で送れる間は続ける
      if (scrollUnder(x, y, source)) schedule();
    };
    const up = (event: PointerEvent) => {
      // 最後のコマの後に動いた分があるので、離した場所で決める
      const to = targetAt(event.clientX, event.clientY)?.dataset.dropId;
      const moved = ids;
      if (moved) swallowClick();
      finish();
      if (moved && to) latest.current.onMove(moved, to);
    };
    const hold = (next: TouchEvent) => {
      if (isArmed && next.cancelable) next.preventDefault();
    };
    const escape = (next: KeyboardEvent) => {
      if (next.key !== "Escape") return;
      if (ids) swallowClick();
      finish();
    };
    const timer = isTouch
      ? window.setTimeout(() => {
          isArmed = true;
          source.setAttribute("data-drag-armed", "");
        }, HOLD)
      : undefined;
    function finish() {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      source?.removeAttribute("data-drag-armed");
      mark(null);
      setDrag(null);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", finish);
      window.removeEventListener("touchmove", hold);
      window.removeEventListener("keydown", escape, true);
      window.removeEventListener("scroll", schedule, true);
      stop.current = null;
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", finish);
    window.addEventListener("touchmove", hold, { passive: false });
    window.addEventListener("keydown", escape, true);
    // ホイールで送ったときも、下にあるものを見直す
    window.addEventListener("scroll", schedule, true);
    stop.current = finish;
  };

  return (
    // 中の並びを変えないように、枠は持たない
    <div className="contents" onPointerDown={start} onDragStart={(event) => event.preventDefault()}>
      {children}
      {drag &&
        createPortal(
          <div
            // 出た最初のコマと、文が替わって幅が変わったときも、描く前に置き直す
            ref={(element) => {
              card.current = element;
              place();
            }}
            data-tone="primary"
            // tone-lit の transition が、位置にも掛からないようにする
            className="surface-float tone-lit pointer-events-none fixed top-0 left-0 z-80 flex gap-1.5 whitespace-nowrap px-3 py-1.5 font-bold text-sm transition-none! will-change-transform"
          >
            {chip?.(drag.ids, drag.to) ?? (
              <>
                <span>{words.dragMove.moving(drag.ids.length, unitFor(unit, drag.ids.length))}</span>
                {drag.to && <span className="max-w-60 truncate">→ {drag.to}</span>}
              </>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}

/** ドラッグを終えた直後の click で、開く操作が動かないようにする */
function swallowClick() {
  const swallow = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
  };
  window.addEventListener("click", swallow, true);
  setTimeout(() => window.removeEventListener("click", swallow, true));
}
