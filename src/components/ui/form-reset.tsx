import { useEffect, useRef, useState } from "react";
import { useValue } from "../../lib/use-value";

/** <form> が reset されたら呼びます。置いた場所を囲む form を見ます */
function FormReset({ onReset }: { onReset: () => void }) {
  const marker = useRef<HTMLSpanElement>(null);
  const latest = useRef(onReset);
  useEffect(() => {
    latest.current = onReset;
  });
  useEffect(() => {
    const form = marker.current?.closest("form");
    if (!form) return;
    let timer = 0;
    // ブラウザが input を戻し終えてから戻す。アプリが reset を取り消したときは、何もしない
    const listen = (event: Event) => {
      timer = window.setTimeout(() => !event.defaultPrevented && latest.current());
    };
    form.addEventListener("reset", listen);
    return () => {
      form.removeEventListener("reset", listen);
      window.clearTimeout(timer);
    };
  }, []);
  return <span ref={marker} hidden />;
}

const isSame = (a: unknown, b: unknown) =>
  Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((item, index) => item === b[index]) : a === b;

/**
 * useValue に、<form> の reset を足したもの。公開しません。
 * 戻る先は defaultValue。省いて value を渡したときは、最初に出したときの value。
 * 返した reset は、同じ form の中に置く
 */
export function useFormValue<T>(
  value: T | undefined,
  defaultValue: T | undefined,
  empty: T,
  onValueChange?: (value: T) => void,
  /** 書きかけの文字など、値のほかに戻すもの */
  onReset?: () => void,
) {
  const [first] = useState(() => (defaultValue !== undefined ? defaultValue : value !== undefined ? value : empty));
  const [now, set] = useValue<T>(value, first, onValueChange);
  const reset = (
    <FormReset
      onReset={() => {
        onReset?.();
        if (!isSame(now, first)) set(first);
      }}
    />
  );
  return [now, set, reset] as const;
}
