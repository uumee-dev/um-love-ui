import { useEffect, useRef } from "react";
import { matchesHotkey } from "./hotkey";
import { isImeComposing } from "./ime";

const TEXT_ENTRY = 'input:not([type="checkbox"], [type="radio"]), textarea, select, [contenteditable="true"]';

/**
 * 画面のどこからでも効くショートカットを登録します。keys は "mod+k" の形（mod は Ctrl か ⌘）。
 * 日本語入力の変換中と、ほかの操作が先に受け取ったキーでは呼びません。
 * mod の付かないキーは、文字を入力する欄の中では呼びません
 */
export function useHotkey(keys: string, onPress: () => void, { enabled = true }: { enabled?: boolean } = {}) {
  const latest = useRef(onPress);
  useEffect(() => {
    latest.current = onPress;
  });
  useEffect(() => {
    if (!enabled) return;
    const listen = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || isImeComposing(event) || !matchesHotkey(event, keys)) return;
      const isTyping = event.target instanceof Element && event.target.matches(TEXT_ENTRY);
      if (isTyping && !keys.toLowerCase().includes("mod+")) return;
      event.preventDefault();
      latest.current();
    };
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, [keys, enabled]);
}
