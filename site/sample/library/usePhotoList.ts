import { type ColumnVisibility, type DateRange, type TableSort, useStoredState, useUrlState } from "@uumee/um-love-ui";
import { useState } from "react";
import { isIn, type Photo } from "./data";

const COMPARE: Record<string, (a: Photo, b: Photo) => number> = {
  date: (a, b) => a.date.localeCompare(b.date),
  title: (a, b) => a.title.localeCompare(b.title, "ja"),
  size: (a, b) => a.size - b.size,
};

/**
 * 一覧の絞り込みと並び順。詳細の「次の写真」も同じ並びを使うので、サンプルの上で持つ。
 * 絞り込みは URL に、並び順と見せ方は端末に残す。ホームに埋め込むときは、ホームの URL を汚さないように残さない
 */
export function usePhotoList(photos: readonly Photo[], { persist }: { persist: boolean }) {
  const [{ folder, q: query, tag: tagText, from, to }, setUrl] = useUrlState(
    { folder: "all", q: "", tag: "", from: "", to: "" },
    { enabled: persist },
  );
  const [prefs, setPrefs] = useStoredState(
    "um-love-ui-sample:photos",
    {
      sort: { key: "date", direction: "desc" } as TableSort,
      view: "card",
      columns: {} as ColumnVisibility,
      widths: {} as Readonly<Record<string, number>>,
    },
    { enabled: persist },
  );
  const { sort, view } = prefs;
  const tag = tagText || null;
  const period: DateRange | null = from && to ? { start: from, end: to } : null;
  const [selected, setSelected] = useState<string[]>([]);
  const shown = photos
    .filter((photo) => isIn(photo, folder))
    .filter((photo) => `${photo.title} ${photo.note}`.includes(query) && (tag === null || photo.tags.includes(tag)))
    .filter((photo) => !period || (photo.taken >= period.start && photo.taken <= period.end))
    .toSorted((a, b) => COMPARE[sort.key](a, b) * (sort.direction === "asc" ? 1 : -1));
  const setFolder = (next: string) => setUrl({ folder: next });
  const setQuery = (next: string) => setUrl({ q: next });
  const setTag = (next: string | null) => setUrl({ tag: next ?? "" });
  const setPeriod = (next: DateRange | null) => setUrl({ from: next?.start ?? "", to: next?.end ?? "" });
  const setSort = (next: TableSort) => setPrefs((now) => ({ ...now, sort: next }));
  const setView = (next: string) => setPrefs((now) => ({ ...now, view: next }));
  const clear = () => setUrl({ folder: "all", q: "", tag: "", from: "", to: "" });
  /** 追加した写真が見えるようにする。開いているフォルダの中なら、フォルダは移らない */
  const reveal = (added: readonly Photo[]) =>
    setUrl({
      folder: added.every((photo) => isIn(photo, folder)) ? folder : "all",
      q: "",
      tag: "",
      from: "",
      to: "",
    });
  return {
    shown,
    folder,
    setFolder,
    query,
    setQuery,
    tag,
    setTag,
    period,
    setPeriod,
    sort,
    setSort,
    view,
    setView,
    columns: prefs.columns,
    setColumns: (columns: ColumnVisibility) => setPrefs((now) => ({ ...now, columns })),
    widths: prefs.widths,
    setWidths: (widths: Readonly<Record<string, number>>) => setPrefs((now) => ({ ...now, widths })),
    selected,
    setSelected,
    clear,
    /** 当てている絞り込みの数。フォルダは、ボタンの名前で分かるので数えない */
    applied: [query !== "", tag !== null, period !== null].filter(Boolean).length,
    reveal,
  };
}
