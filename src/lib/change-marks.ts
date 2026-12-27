/*
 * 画面に出ている「保存していない変更」の印（ChangeMark）。印を付ける側と、順に見せる SaveBar は離れた所にあるので、
 * ここで 1 つだけ持つ
 */
const marks = new Set<HTMLElement>();
const listeners = new Set<() => void>();
const notify = () => {
  for (const listener of listeners) listener();
};

export function addChangeMark(mark: HTMLElement) {
  marks.add(mark);
  notify();
  return () => {
    marks.delete(mark);
    notify();
  };
}

export function subscribeChangeMarks(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** バーと同じ面にある印か。ダイアログの中のバーは、後ろの画面の印を数えない */
const surfaceOf = (element: Element) => element.closest("[role=dialog], [role=alertdialog]");

export const changeMarksAround = (bar: Element) => [...marks].filter((mark) => surfaceOf(mark) === surfaceOf(bar));

/** ほかの印を中に持たないものだけ。まとまりと、その中の欄の両方に印があるときは、欄を見せる */
export const innermost = <T>(items: readonly T[], contains: (outer: T, inner: T) => boolean) =>
  items.filter((item) => !items.some((other) => other !== item && contains(item, other)));

/** 並び順で previous の次。最後の次と、まだ見せていないときは最初 */
export function nextOf<T>(items: readonly T[], previous: T | null, isBefore: (a: T, b: T) => boolean): T | undefined {
  const sorted = items.toSorted((a, b) => (isBefore(a, b) ? -1 : isBefore(b, a) ? 1 : 0));
  return (previous !== null ? sorted.find((item) => isBefore(previous, item)) : undefined) ?? sorted[0];
}
