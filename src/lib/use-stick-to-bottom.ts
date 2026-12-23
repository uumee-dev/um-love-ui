import { useCallback, useRef, useState } from "react";

/** この距離（px）までなら、いちばん下にいるとみなす */
const NEAR = 48;

/**
 * スクロールのイベントを受けた後も、いちばん下に付いていくか。中身が伸びた直後は、追いつく前に「下にいない」と
 * 見えるので、上へ動いたときだけやめる
 */
export function keepsStuck(isStuck: boolean, gap: number, movedUp: boolean) {
  return gap <= NEAR || (isStuck && !movedUp);
}

/**
 * 中身が伸びても、いちばん下を見せ続けます。使う人が上へスクロールしている間は動かしません（読んでいる所を奪わない）。
 * viewportRef をスクロールする要素、contentRef を中身の要素に付けます
 */
export function useStickToBottom() {
  const viewport = useRef<HTMLElement | null>(null);
  const isStuck = useRef(true);
  const [isAtBottom, setIsAtBottom] = useState(true);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    const element = viewport.current;
    element?.scrollTo({ top: element.scrollHeight, behavior });
  }, []);

  /** 追従をやめます。途中の行へ移すときに呼びます（追従したままだと、中身が伸びるたびに末尾へ戻されるため） */
  const unstick = useCallback(() => {
    isStuck.current = false;
    setIsAtBottom(false);
  }, []);

  const viewportRef = useCallback((element: HTMLElement | null) => {
    viewport.current = element;
    if (!element) return;
    let lastTop = element.scrollTop;
    const onScroll = () => {
      const gap = element.scrollHeight - element.scrollTop - element.clientHeight;
      isStuck.current = keepsStuck(isStuck.current, gap, element.scrollTop < lastTop);
      lastTop = element.scrollTop;
      setIsAtBottom(isStuck.current);
    };
    element.addEventListener("scroll", onScroll, { passive: true });
    return () => element.removeEventListener("scroll", onScroll);
  }, []);

  const contentRef = useCallback(
    (element: HTMLElement | null) => {
      if (!element) return;
      const observer = new ResizeObserver(() => isStuck.current && scrollToBottom("instant"));
      observer.observe(element);
      return () => observer.disconnect();
    },
    [scrollToBottom],
  );

  return { viewportRef, contentRef, isAtBottom, scrollToBottom, unstick };
}
