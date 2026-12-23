import { useCallback, useRef, useState } from "react";
import { restore } from "./stored";

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

interface StoredStateOptions {
  /** false の間は保存せず、この画面の中だけで持ちます */
  enabled?: boolean;
}

/**
 * useState と同じ使い方で、値を端末（localStorage）に残します。表示の形・並び順・1 ページの件数・列の表示のような、
 * 利用者の好みに使います。key は、アプリと一覧の名前を入れて重ならないようにします
 */
export function useStoredState<T>(key: string, initial: T, { enabled = true }: StoredStateOptions = {}) {
  const [value, setValue] = useState<T>(() => (enabled ? restore(read(key), initial) : initial));
  const now = useRef(value);
  const set = useCallback(
    (next: T | ((current: T) => T)) => {
      now.current = typeof next === "function" ? (next as (current: T) => T)(now.current) : next;
      setValue(now.current);
      if (!enabled) return;
      try {
        localStorage.setItem(key, JSON.stringify(now.current));
      } catch {
        // 保存できない端末（容量の不足・プライベートブラウズ）でも、画面の上では使える
      }
    },
    [key, enabled],
  );
  return [value, set] as const;
}
