import { useRef, useState } from "react";
import { useMessages } from "../locale/use-messages";

/**
 * 決める操作の処理中と失敗です。操作が Promise を返すと終わるまで処理中にし、失敗（reject）したら理由を持ちます。
 * busy は処理中だけ true です。閉じる操作を止めるときに、描き直しを待たずに読みます
 */
export function usePending() {
  const { tryAgain } = useMessages();
  const [isPending, setIsPending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const busy = useRef(false);
  const run = async <T>(action: () => T | Promise<T>, done: (result: T) => void) => {
    if (busy.current) return;
    busy.current = true;
    setFailure(null);
    try {
      let result = action();
      if (result instanceof Promise) {
        setIsPending(true);
        result = await result;
      }
      // 閉じる操作が止まらないように、先に外す
      busy.current = false;
      done(result as T);
    } catch (error) {
      setFailure(error instanceof Error && error.message ? error.message : tryAgain);
    } finally {
      busy.current = false;
      setIsPending(false);
    }
  };
  return { isPending, failure, busy, run, clear: () => setFailure(null) };
}
