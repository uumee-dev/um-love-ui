import type { KeyboardEvent } from "react";
import { isImeComposing } from "../../lib/ime";

/** Input と Textarea の、決めるキーとやめるキー */
export function commitKeys<E extends KeyboardEvent<Element>>({
  onKeyDown,
  onCommit,
  onCancel,
}: {
  onKeyDown?: (event: E) => void;
  onCommit?: () => void;
  onCancel?: () => void;
}) {
  return (event: E) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || isImeComposing(event.nativeEvent as globalThis.KeyboardEvent)) return;
    if (onCommit && event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      onCommit();
    }
    if (onCancel && event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onCancel();
    }
  };
}
