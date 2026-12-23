import { useEffect, useState } from "react";

/** スクロールする要素の、左右（start・end）と上下（above・below）に続きがあるか。返した ref を要素に付けます */
export function useScrollEdges<T extends HTMLElement>() {
  const [element, setElement] = useState<T | null>(null);
  const [edges, setEdges] = useState({ start: false, end: false, above: false, below: false });
  // 中身の増減でも測り直すので、描くたびに付け直す
  useEffect(() => {
    if (!element) return;
    const measure = () => {
      const start = element.scrollLeft > 1;
      const end = element.scrollLeft + element.clientWidth < element.scrollWidth - 1;
      const above = element.scrollTop > 1;
      const below = element.scrollTop + element.clientHeight < element.scrollHeight - 1;
      setEdges((now) =>
        now.start === start && now.end === end && now.above === above && now.below === below
          ? now
          : { start, end, above, below },
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    element.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", measure);
    };
  });
  return { ref: setElement, element, ...edges };
}
