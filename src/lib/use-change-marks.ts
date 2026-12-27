import { type RefObject, useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { changeMarksAround, innermost, nextOf, subscribeChangeMarks } from "./change-marks";

/** 枠を光らせておく時間 */
const FLASH_MS = 1200;
/** 見える所まで動くのを待つ上限。画面より大きい欄は、全体が見えることがない */
const ARRIVE_MS = 800;

const isBefore = (a: HTMLElement, b: HTMLElement) =>
  a !== b && Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

/** 見える所まで動かし、着いてから枠を光らせる（動いている間に光らせると、着いたときには消えかけている） */
function reveal(mark: HTMLElement) {
  const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // 端に空ける幅は、ChangeMark の scroll-margin。もう見えていれば動かない
  mark.scrollIntoView({ block: "nearest", behavior: isReduced ? "auto" : "smooth" });
  // 印は名前のある group なので、フォーカスを移すと、読み上げで欄が分かり、Tab でそのまま直せる
  mark.focus({ preventScroll: true });
  let ending: ReturnType<typeof setTimeout>;
  const flash = () => {
    observer.disconnect();
    clearTimeout(waiting);
    mark.dataset.flash = "";
    ending = setTimeout(() => delete mark.dataset.flash, FLASH_MS);
  };
  const waiting = setTimeout(flash, ARRIVE_MS);
  const observer = new IntersectionObserver(([entry]) => entry.intersectionRatio > 0.99 && flash(), {
    threshold: [0, 0.995],
  });
  observer.observe(mark);
  return () => {
    observer.disconnect();
    clearTimeout(waiting);
    clearTimeout(ending);
    delete mark.dataset.flash;
  };
}

/** バーと同じ面にある印のうち、見えているもの。閉じた欄や、選んでいないタブの中の印は除く */
const visibleMarks = (bar: HTMLElement | null) =>
  bar ? changeMarksAround(bar).filter((mark) => mark.getClientRects().length > 0) : [];

/** バーと同じ面にある、保存していない変更の印。showNext は、呼ぶたびに次の印を見せる */
export function useChangeMarks(bar: RefObject<HTMLElement | null>) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      // タブの切り替えなどで印が隠れると、大きさがなくなる
      const sizes = new ResizeObserver(onChange);
      const watch = () => {
        sizes.disconnect();
        if (bar.current) for (const mark of changeMarksAround(bar.current)) sizes.observe(mark);
        onChange();
      };
      watch();
      const stopMarks = subscribeChangeMarks(watch);
      return () => {
        stopMarks();
        sizes.disconnect();
      };
    },
    [bar],
  );
  const hasAny = useSyncExternalStore(
    subscribe,
    () => visibleMarks(bar.current).length > 0,
    () => false,
  );
  const last = useRef<HTMLElement | null>(null);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);
  const showNext = () => {
    const next = nextOf(
      innermost(visibleMarks(bar.current), (outer, inner) => outer.contains(inner)),
      last.current?.isConnected ? last.current : null,
      isBefore,
    );
    if (!next) return;
    stop.current?.();
    last.current = next;
    stop.current = reveal(next);
  };
  return { hasAny, showNext };
}
