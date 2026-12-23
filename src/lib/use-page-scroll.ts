import { type RefObject, useLayoutEffect } from "react";

const STORE = "um-love-ui:scroll";
/** 覚えておく履歴の数。古いものから捨てる */
const LIMIT = 100;
/** 後から届く中身（読み込み・画像）で高さが足りるのを待つ時間 */
const WAIT = 3000;
/** 位置を戻した後、中身の高さが落ち着くのを待つ時間 */
const SETTLE = 300;

const places = new Map<string, number>();
if (typeof window !== "undefined") {
  try {
    for (const [id, top] of JSON.parse(sessionStorage.getItem(STORE) ?? "[]") as [string, number][])
      places.set(id, top);
  } catch {
    // 保存できない設定のブラウザでは、読み込み直すまでの間だけ覚える
  }
  window.addEventListener("pagehide", () => {
    try {
      sessionStorage.setItem(STORE, JSON.stringify([...places].slice(-LIMIT)));
    } catch {
      // 上と同じ
    }
  });
}

/**
 * いまの履歴の番号とページ。ルーターが使う history.state には書き込まない。
 * 番号を取れない古いブラウザでは undefined で、ページを替えるといつも先頭から始まる
 */
const placeId = (page: string) => {
  const { navigation } = window as { navigation?: { currentEntry: { key: string } | null } };
  return navigation?.currentEntry ? `${navigation.currentEntry.key} ${page}` : undefined;
};

/**
 * 枠の中でスクロールする画面の位置を、履歴ごとに覚えます。
 * ブラウザが位置を戻すのはページ全体のスクロールだけなので、枠の中は自分で戻す。
 * 新しく開いたページは先頭から、戻る・進む・読み込み直しでは、前に見ていた位置から始めます
 */
export function usePageScroll(ref: RefObject<HTMLElement | null>, page: string | undefined) {
  // 描く前に位置を合わせる（先頭が一瞬見えないように）
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || page === undefined) return;
    let stop: (() => void) | undefined;

    const save = () => {
      const id = placeId(page);
      // 戻している途中の、まだ足りない位置で上書きしない
      if (!id || stop) return;
      places.delete(id);
      places.set(id, element.scrollTop);
    };
    const restore = (target: number) => {
      stop?.();
      const reach = () => {
        element.scrollTop = target;
        if (Math.abs(element.scrollTop - target) > 1) return;
        clearTimeout(timer);
        if (target === 0) stop?.();
        else timer = window.setTimeout(() => stop?.(), SETTLE);
      };
      const observer = new ResizeObserver(reach);
      let timer = window.setTimeout(() => stop?.(), WAIT);
      const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
      const end = () => {
        observer.disconnect();
        element.style.overflowAnchor = "";
        clearTimeout(timer);
        for (const name of events) window.removeEventListener(name, end, true);
        stop = undefined;
      };
      stop = end;
      // 上の中身の高さが後から決まると、ブラウザがその分だけ位置を足す。覚えた位置からずれるので、戻し終わるまで止める
      element.style.overflowAnchor = "none";
      // 使う人が動かしはじめたら、引き戻さない
      for (const name of events) window.addEventListener(name, end, { capture: true, passive: true });
      for (const child of element.children) observer.observe(child);
      reach();
    };

    const id = placeId(page);
    restore((id && places.get(id)) || 0);

    // 同じページの中で戻ったとき（絞り込みの前など）。ページが替わるときは、上の処理が受け持つ
    let frame = 0;
    const onPopState = () => {
      const saved = places.get(placeId(page) ?? "");
      if (saved === undefined) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => restore(saved));
    };
    element.addEventListener("scroll", save, { passive: true });
    // scroll は次に描くときに届く。動いた直後のクリックでページが替わっても、その位置を覚えておく
    window.addEventListener("click", save, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      stop?.();
      cancelAnimationFrame(frame);
      element.removeEventListener("scroll", save);
      window.removeEventListener("click", save, true);
      window.removeEventListener("popstate", onPopState);
    };
  }, [ref, page]);
}
