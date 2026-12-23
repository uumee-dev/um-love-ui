import { type Ref, useEffect, useImperativeHandle, useRef } from "react";
import { useMessages } from "../../locale/use-messages";

/** 絵文字なども 1 字として数えます */
export const countChars = (text: string) => [...text].length;

/**
 * 上限に対する文字数。超えた分は消さずに赤くし、<form> では送れないようにします。
 * 返す ref を、数える入力に付けます。呼び出し側の ref を渡すと、同じ要素が入ります
 */
export function useCharLimit<T extends HTMLInputElement | HTMLTextAreaElement>(
  text: string,
  limit?: number,
  outer?: Ref<T>,
) {
  const words = useMessages();
  const ref = useRef<T>(null);
  useImperativeHandle(outer, () => ref.current as T, []);
  const count = countChars(text);
  const isOver = limit !== undefined && count > limit;
  useEffect(() => {
    if (limit === undefined) return;
    ref.current?.setCustomValidity(isOver ? words.charCount.over(limit) : "");
  }, [isOver, limit, words]);
  const counter = limit !== undefined && (
    <span aria-live={isOver ? "polite" : "off"} className={isOver ? "text-danger-ink tabular-nums" : "tabular-nums"}>
      {count} / {limit}
      <span className="sr-only">{isOver ? words.charCount.countOver : words.charCount.count}</span>
    </span>
  );
  return { ref, counter, isOver };
}
