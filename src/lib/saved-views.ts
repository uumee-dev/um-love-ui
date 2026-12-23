/** 保存した見え方 1 件。state は、検索・絞り込み・並び順・表示形など、アプリが決める形（JSON にできる値） */
export interface SavedView<State> {
  id: string;
  name: string;
  state: State;
}

/** キーの並び順に左右されない比較。値が undefined のキーは、無いものとして扱います */
export function sameState(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  return [...new Set([...Object.keys(left), ...Object.keys(right)])].every((key) => sameState(left[key], right[key]));
}

/** 開いたときに当てる見え方。URL に条件があるときは URL を使うので、当てません */
export const openingView = <State>(views: readonly SavedView<State>[], defaultId: string | null, isFromUrl: boolean) =>
  isFromUrl ? undefined : views.find((view) => view.id === defaultId);
