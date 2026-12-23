import { edgeSpeed } from "./edge-scroll";

/** element と、それを包むスクロールする要素（内側から）。最後にページ */
function scrollersOf(element: Element | null) {
  const found: Element[] = [];
  for (let node = element; node && node !== document.body; node = node.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(node);
    const canY = /auto|scroll/.test(overflowY) && node.scrollHeight > node.clientHeight;
    const canX = /auto|scroll/.test(overflowX) && node.scrollWidth > node.clientWidth;
    if (canY || canX) found.push(node);
  }
  return found;
}

/**
 * ドラッグ中の位置が、スクロールする範囲やページの端にあれば送ります。縦と横は、それぞれ内側の範囲から先に送ります。
 * 送ったら true
 */
export function scrollUnder(x: number, y: number, source: Element): boolean {
  const page = document.scrollingElement;
  const candidates = [...new Set([...scrollersOf(document.elementFromPoint(x, y)), ...scrollersOf(source)])];
  if (page) candidates.push(page);
  let isDoneX = false;
  let isDoneY = false;
  for (const node of candidates) {
    const box =
      node === page ? { left: 0, top: 0, right: innerWidth, bottom: innerHeight } : node.getBoundingClientRect();
    const speedY = !isDoneY && x >= box.left && x <= box.right ? edgeSpeed(y, box.top, box.bottom) : 0;
    const speedX = !isDoneX && y >= box.top && y <= box.bottom ? edgeSpeed(x, box.left, box.right) : 0;
    if (!speedX && !speedY) continue;
    const { scrollLeft, scrollTop } = node;
    node.scrollBy({ left: speedX, top: speedY, behavior: "instant" });
    isDoneX ||= node.scrollLeft !== scrollLeft;
    isDoneY ||= node.scrollTop !== scrollTop;
  }
  return isDoneX || isDoneY;
}
