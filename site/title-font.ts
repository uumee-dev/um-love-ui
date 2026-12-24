import { useLayoutEffect } from "react";
import { facesFor } from "./font-faces";

/** 見出しの書体を待つ時間（ms）の上限。遅い回線では、待たせずに、仮の書体で先に読めるようにする */
const LIMIT = 300;

/**
 * 見出しの字の書体が届くまで、見出しだけを伏せる。
 * 書体は後から届くので、そのまま出すと、仮の書体の細い字が、急に太い字へ替わって見える。
 * 前に使った書体はすぐに使えるので、待つのは、その字を初めて出すときだけ
 */
export function useTitleFont(page: string) {
  // page が変わるたびに、新しい見出しで確かめ直す
  useLayoutEffect(() => {
    const title = document.querySelector<HTMLElement>("h1");
    if (!title) return;
    const { fontWeight, fontFamily } = getComputedStyle(title);
    const name = (family: string) => family.split(",")[0].replaceAll(/["']/g, "").trim();
    const family = name(fontFamily);
    const waiting = facesFor(
      title.textContent,
      [...document.fonts].filter((face) => face.weight === fontWeight && name(face.family) === family),
    ).filter((face) => face.status !== "loaded");
    if (waiting.length === 0) return;
    // タイマーで出すと、ページの準備で処理が詰まっている間は出せない。
    // 不透明度の動きにしておけば、詰まっていても、上限の時刻にブラウザが出す
    const wait = title.animate({ opacity: [0, 0, 1], offset: [0, 0.99, 1] }, LIMIT);
    const show = () => wait.cancel();
    Promise.all(waiting.map((face) => face.load())).then(show, show);
    return show;
  }, [page]);
}
