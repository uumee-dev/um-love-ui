import { useState } from "react";

/**
 * 一度出てきた選択肢を、値ごとに覚える。呼び出し側で絞り込むと options が入れ替わるので、
 * 選んだものの名前が、値（id）のまま出ないようにする
 */
export function useOptionMemory<T extends { value: string }>(options: readonly T[]) {
  const [seen] = useState(() => new Map<string, T>());
  for (const option of options) seen.set(option.value, option);
  return seen;
}
