import { useState } from "react";
import { clampPage } from "./page";

interface PagingOptions {
  /** 絞り込んだ後の件数 */
  total: number;
  pageSize: number;
  /** 検索・絞り込み・並び順をまとめた文字。変わったら最初のページに戻ります */
  resetKey: string;
  /** 最初に開くページに入れたい行の位置。詳細から戻ったとき、最後に開いた行を渡します（無ければ -1） */
  focusIndex?: number;
}

/** 一覧のページ（0 から）と、ページを変える関数を返します */
export function usePaging({ total, pageSize, resetKey, focusIndex = -1 }: PagingOptions) {
  const [state, setState] = useState(() => ({
    page: focusIndex > 0 ? Math.floor(focusIndex / pageSize) : 0,
    resetKey,
  }));
  if (state.resetKey !== resetKey) setState({ page: 0, resetKey });
  const page = clampPage(state.resetKey === resetKey ? state.page : 0, total, pageSize);
  const setPage = (next: number) => setState({ page: next, resetKey });
  return [page, setPage] as const;
}
