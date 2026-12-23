import type { PointerEvent } from "react";

/** ポインターの位置を --x・--y に書きます（tone-spot の光の中心）。再描画しないよう、要素に直に書きます */
export function trackSpot(event: PointerEvent<HTMLElement>) {
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--x", `${event.clientX - box.left}px`);
  event.currentTarget.style.setProperty("--y", `${event.clientY - box.top}px`);
}
