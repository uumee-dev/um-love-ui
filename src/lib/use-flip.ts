import { useCallback, useLayoutEffect, useRef } from "react";

/**
 * 並びが変わったときに、前の位置から新しい位置へ滑らせます。返した関数を、動く要素の ref に key ごとに付けます。
 * 最初の表示と「動きを減らす」設定では動かしません
 */
export function useFlip(order: string) {
  const nodes = useRef(new Map<string, HTMLElement>());
  const tops = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const style = getComputedStyle(document.documentElement);
    const next = new Map<string, number>();
    for (const [key, node] of nodes.current) {
      const top = node.offsetTop;
      next.set(key, top);
      const before = tops.current.get(key);
      if (before === undefined || before === top || isReduced) continue;
      node.animate([{ translate: `0 ${before - top}px` }, { translate: "0 0" }], {
        duration: Number.parseFloat(style.getPropertyValue("--duration-slow")),
        easing: style.getPropertyValue("--ease-standard"),
      });
    }
    tops.current = next;
  }, [order]);
  return useCallback(
    (key: string) => (node: HTMLElement | null) => {
      if (node) nodes.current.set(key, node);
      return () => void nodes.current.delete(key);
    },
    [],
  );
}
