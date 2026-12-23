import { useCallback, useEffect, useState } from "react";

/** 広げた要素に当てる形。浮くもの（z-index 50）より下に置き、メニューや通知が上に出るようにする */
const FULL = {
  position: "fixed",
  inset: "0",
  zIndex: "40",
  width: "100%",
  height: "100%",
  maxWidth: "none",
  maxHeight: "none",
  margin: "0",
  overflow: "auto",
  background: "var(--background)",
};

/**
 * 要素 1 つ（地図・図・写真など）を画面いっぱいにします。返した ref を広げる要素に付け、toggle を置いたボタンから呼びます。
 * ブラウザーの全画面が使えないときは、ウィンドウいっぱいになります。祖先に transform がある所（ダイアログの中など）では使えません
 */
export function useFullScreen({
  native = true,
}: {
  /** false を指定すると、ブラウザーの全画面にせず、ウィンドウいっぱいにします */
  native?: boolean;
} = {}) {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const ref = useCallback((node: HTMLElement | null) => setElement(node), []);
  const exit = useCallback(() => setIsFullScreen(false), []);
  const toggle = useCallback(() => setIsFullScreen((now) => !now), []);

  useEffect(() => {
    if (!isFullScreen || !element) return;
    const before = element.style.cssText;
    Object.assign(element.style, FULL);
    let entered = false;
    // 要素ではなくページ全体を全画面にする。body に出るメニューや通知が隠れないように
    if (native && !document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().then(
        () => (entered = true),
        () => {},
      );
    }
    const onChange = () => {
      if (entered && !document.fullscreenElement) exit();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      // ダイアログやメニューが受けた Esc では、戻さない
      if (event.key === "Escape" && !event.defaultPrevented) exit();
    };
    document.addEventListener("fullscreenchange", onChange);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      element.style.cssText = before;
      document.removeEventListener("fullscreenchange", onChange);
      window.removeEventListener("keydown", onKeyDown);
      if (entered && document.fullscreenElement) void document.exitFullscreen();
    };
  }, [isFullScreen, element, native, exit]);

  return { ref, isFullScreen, toggle, exit };
}
