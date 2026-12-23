import { cn } from "cn";
import { type ReactNode, type RefObject, useLayoutEffect, useRef } from "react";

/** 目立たせる範囲。文字の位置（何文字目から、何文字目の前まで）で表します */
export interface TextMark {
  /** 印の始まり（この文字を含みます） */
  start: number;
  /** 印の終わり（この文字は含みません） */
  end: number;
}

interface TextMarksProps {
  /** 上に重なる入力欄。スクロールをそろえる */
  area: RefObject<HTMLTextAreaElement | null>;
  text: string;
  marks: readonly TextMark[];
  /** 入力欄と同じ、文字の大きさ・行の高さ・余白 */
  className: string;
}

/**
 * 入力欄の文の一部に付ける印。textarea は文の一部だけを飾れないので、同じ文を裏に重ね、印の所だけに背景を付ける。
 * 折り返しをそろえるため、入力欄にも [scrollbar-gutter:stable] を付けて使う
 */
export function TextMarks({ area, text, marks, className }: TextMarksProps) {
  const layer = useRef<HTMLSpanElement>(null);
  const isShown = marks.length > 0;
  useLayoutEffect(() => {
    const element = area.current;
    if (!isShown || !element) return;
    const follow = () => {
      if (layer.current) layer.current.scrollTop = element.scrollTop;
    };
    follow();
    element.addEventListener("scroll", follow);
    return () => element.removeEventListener("scroll", follow);
  }, [isShown, text, area]);
  if (!isShown) return null;
  const parts: ReactNode[] = [];
  let at = 0;
  for (const mark of marks.toSorted((a, b) => a.start - b.start)) {
    if (mark.start < at || mark.end <= mark.start) continue;
    parts.push(
      text.slice(at, mark.start),
      <mark key={mark.start} className="rounded-sm bg-primary/25 text-transparent ring-1 ring-primary/70">
        {text.slice(mark.start, mark.end)}
      </mark>,
    );
    at = mark.end;
  }
  return (
    <span ref={layer} aria-hidden className={cn(className, "pointer-events-none absolute inset-0 overflow-hidden")}>
      <span className="whitespace-pre-wrap text-transparent">
        {parts}
        {text.slice(at)}
      </span>
    </span>
  );
}
