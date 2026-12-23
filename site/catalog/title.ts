import type { CatalogEntry } from "./types";

/** 見出しを、並びの先頭の名前にしないもの */
const TITLES: Record<string, string> = { layout: "Layout" };

/** ページと一覧の見出しに出す主の名前 */
export const titleOf = (entry: CatalogEntry) => TITLES[entry.id] ?? entry.name.split("・")[0];

/** 見出しに小さく添える、一緒に使うコンポーネントの名前（なければ空） */
export function companionsOf(entry: CatalogEntry) {
  const names = entry.name.split("・");
  return (TITLES[entry.id] ? names : names.slice(1)).join("・");
}
