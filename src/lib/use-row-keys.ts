import { useState } from "react";
import { fitKeys } from "./row-keys";

/**
 * id を持たない行（入力欄の並びなど）に、変わらない key を振ります。
 * 途中の行を消すときと並べ替えるときは、値を変えるのと一緒に remove と move を呼ぶと、入力欄の中身がずれません
 */
export function useRowKeys(length: number) {
  const [state, setState] = useState(() => fitKeys([], length, 0));
  const fitted = state.keys.length === length ? state : fitKeys(state.keys, length, state.next);
  if (fitted !== state) setState(fitted);
  return {
    keys: fitted.keys,
    remove: (index: number) => setState((now) => ({ ...now, keys: now.keys.toSpliced(index, 1) })),
    move: (from: number, to: number) =>
      setState((now) => {
        const keys = [...now.keys];
        keys.splice(to, 0, ...keys.splice(from, 1));
        return { ...now, keys };
      }),
  };
}
