import { useCallback, useEffect, useRef, useState } from "react";
import { readParams, type UrlValues, writeParams } from "./url-params";

/** 入力が止まってから URL に書くまでの時間 */
const WRITE_DELAY = 300;
/** 同じ項目をこの時間内に続けて変えたら、履歴を増やさずに置き換える */
const JOIN_WINDOW = 1000;

interface UrlStateOptions {
  /** false の間は URL を読み書きせず、この画面の中だけで持ちます */
  enabled?: boolean;
}

/**
 * 検索と絞り込みの値を URL に置きます。再読み込みと共有で同じ一覧が開き、ブラウザの戻る・進むで前の条件に戻ります。
 * ルーターを問いません。defaults のキーだけを読み書きします。
 * 3 つ目の戻り値は、開いたときの URL に条件が書いてあったかです
 */
export function useUrlState<Key extends string>(defaults: UrlValues<Key>, { enabled = true }: UrlStateOptions = {}) {
  const [base] = useState(defaults);
  const [isFromUrl] = useState(() => {
    const params = new URLSearchParams(enabled ? window.location.search : "");
    return Object.keys(defaults).some((key) => params.has(key));
  });
  const [values, setValues] = useState(() => (enabled ? readParams(window.location.search, base) : base));
  const now = useRef(values);
  const timer = useRef<number | undefined>(undefined);
  const last = useRef({ keys: "", time: 0 });
  const changed = useRef(new Set<string>());

  const set = useCallback(
    (patch: Partial<UrlValues<Key>>, { replace = false }: { replace?: boolean } = {}) => {
      now.current = { ...now.current, ...patch };
      setValues(now.current);
      if (!enabled) return;
      // 開いたときの表示のように、利用者の操作でない変更は、履歴を増やさずにすぐ書く
      if (replace && timer.current === undefined) {
        const { pathname, search, hash } = window.location;
        window.history.replaceState(window.history.state, "", pathname + writeParams(search, base, now.current) + hash);
        return;
      }
      for (const key of Object.keys(patch)) changed.current.add(key);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        timer.current = undefined;
        const keys = [...changed.current].sort().join(",");
        changed.current.clear();
        const { pathname, search, hash } = window.location;
        const next = writeParams(search, base, now.current);
        if (next === search) return;
        const isJoined = last.current.keys === keys && Date.now() - last.current.time < JOIN_WINDOW;
        window.history[isJoined ? "replaceState" : "pushState"](window.history.state, "", pathname + next + hash);
        last.current = { keys, time: Date.now() };
      }, WRITE_DELAY);
    },
    [base, enabled],
  );

  useEffect(() => {
    if (!enabled) return;
    const read = () => {
      clearTimeout(timer.current);
      timer.current = undefined;
      changed.current.clear();
      last.current = { keys: "", time: 0 };
      now.current = readParams(window.location.search, base);
      setValues(now.current);
    };
    window.addEventListener("popstate", read);
    return () => {
      window.removeEventListener("popstate", read);
      clearTimeout(timer.current);
      timer.current = undefined;
    };
  }, [base, enabled]);

  return [values, set, isFromUrl] as const;
}
