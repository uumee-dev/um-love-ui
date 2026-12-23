import { useState } from "react";

/** localStorage から読む。使えない設定や壊れた値では undefined（失敗にしない） */
export function readStored(key: string | null, storage?: Pick<Storage, "getItem">): unknown {
  if (key === null) return undefined;
  try {
    const raw = (storage ?? localStorage).getItem(key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

/**
 * 値を localStorage に覚える state です。key が null のときは覚えません。
 * 読み書きできないブラウザの設定でも、画面を使っている間は変えた値が残ります
 */
export function useStored<T>(key: string | null, read: (value: unknown) => T) {
  const [value, setValue] = useState(() => read(readStored(key)));
  const save = (next: T) => {
    setValue(next);
    if (key === null) return;
    try {
      if (next === undefined || next === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // 覚えられなくても使える
    }
  };
  return [value, save] as const;
}
