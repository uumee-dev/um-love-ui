import { useLayoutEffect, useRef, useState } from "react";
import { openingView, sameState, type SavedView } from "./saved-views";
import { useStoredState } from "./use-stored-state";

interface SavedViewsOptions<State> {
  /** 端末に残すときの名前。アプリと一覧の名前を入れます */
  key: string;
  /** いまのビュー（検索・絞り込み・並び順・表示形） */
  current: State;
  /** ビューを画面に当てます。isOpening は、開いたときの表示を当てる呼び出しで、URL の履歴を増やさないようにします */
  apply: (state: State, options: { isOpening: boolean }) => void;
  /** 開いた URL に条件が書いてあったか（useUrlState の 3 つ目の値）。true なら、開いたときの表示を当てません */
  isFromUrl?: boolean;
  /** 初めて開いたときから置いておくビュー */
  initial?: readonly SavedView<State>[];
}

/**
 * 保存したビューを端末に残し、開いたときの表示を当てます。返した値は、そのまま SavedViews に渡せます。
 * サーバーに保存するアプリは、SavedViews の props を直に使います
 */
export function useSavedViews<State>({
  key,
  current,
  apply,
  isFromUrl = false,
  initial = [],
}: SavedViewsOptions<State>) {
  const [stored, setStored] = useStoredState(key, {
    views: initial as SavedView<State>[],
    defaultId: null as string | null,
  });
  const [chosen, setChosen] = useState<string | null>(
    () => openingView(stored.views, stored.defaultId, isFromUrl)?.id ?? null,
  );
  const isOpened = useRef(false);
  useLayoutEffect(() => {
    if (isOpened.current) return;
    isOpened.current = true;
    const view = openingView(stored.views, stored.defaultId, isFromUrl);
    if (view) apply(view.state, { isOpening: true });
  });
  const select = (id: string) => {
    const view = stored.views.find((item) => item.id === id);
    if (!view) return;
    setChosen(id);
    apply(view.state, { isOpening: false });
  };
  // 選んでいなくても、いまのビューと同じものがあれば、その名前を出す
  const value = chosen ?? stored.views.find((view) => sameState(view.state, current))?.id ?? null;
  const active = stored.views.find((view) => view.id === value);
  const change = (id: string, patch: Partial<SavedView<State>>) =>
    setStored((now) => ({
      ...now,
      views: now.views.map((view) => (view.id === id ? { ...view, ...patch } : view)),
    }));
  return {
    views: stored.views,
    value,
    modified: active !== undefined && !sameState(active.state, current),
    defaultId: stored.defaultId,
    onValueChange: select,
    onDefaultChange: (defaultId: string | null) => setStored((now) => ({ ...now, defaultId })),
    onCreate: (name: string) => {
      const id = `view-${Date.now().toString(36)}`;
      setStored((now) => ({ ...now, views: [...now.views, { id, name, state: current }] }));
      setChosen(id);
    },
    onOverwrite: (id: string) => change(id, { state: current }),
    onRename: (id: string, name: string) => change(id, { name }),
    onDelete: (id: string) => {
      setStored((now) => ({
        views: now.views.filter((view) => view.id !== id),
        defaultId: now.defaultId === id ? null : now.defaultId,
      }));
      setChosen(null);
    },
  };
}
