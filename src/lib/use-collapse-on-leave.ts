import { type FocusEvent, useEffect, useRef, useState } from "react";

/**
 * 入力欄を離れた後に、欄が取っていた場所を詰めます。
 * クリックで離れたときは、クリックが終わってから詰める（先に詰めると、下のボタンが動いてクリックが外れる）
 */
export function useCollapseOnLeave() {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const isPressing = useRef(false);
  useEffect(() => {
    const press = () => {
      isPressing.current = true;
    };
    const release = () => {
      isPressing.current = false;
    };
    document.addEventListener("mousedown", press, true);
    document.addEventListener("mouseup", release, true);
    return () => {
      document.removeEventListener("mousedown", press, true);
      document.removeEventListener("mouseup", release, true);
    };
  }, []);
  return {
    isCollapsed,
    /** 待たずに詰める */
    collapse: () => setIsCollapsed(true),
    onFocus: () => setIsCollapsed(false),
    onBlur: (event: FocusEvent<HTMLElement>) => {
      const field = event.currentTarget;
      const collapse = () => setIsCollapsed(document.activeElement !== field);
      if (!isPressing.current) return collapse();
      // click は mouseup と同じ回で届くので、その後に詰める
      window.addEventListener("mouseup", () => window.setTimeout(collapse), { once: true });
    },
  };
}
