import { useState } from "react";

/** value を渡されたらそれを使い、渡されないときは自分で持ちます。どのコンポーネントも、この 1 つで値を扱います */
export function useValue<T>(value: T | undefined, defaultValue: T, onValueChange?: (value: T) => void) {
  const [own, setOwn] = useState(defaultValue);
  const set = (next: T) => {
    if (value === undefined) setOwn(next);
    onValueChange?.(next);
  };
  return [value === undefined ? own : value, set] as const;
}
