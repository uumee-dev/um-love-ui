import { useEffect, useState } from "react";

/** 値の変化が delay ミリ秒止まってから、新しい値を返します。書くたびに検索しないときに使います */
export function useDebouncedValue<T>(value: T, delay = 300) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return settled;
}
