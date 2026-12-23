import { cn } from "cn";
import { type ReactNode, useState } from "react";
import { annotate, findSpans, type TextRange } from "../../lib/annotate";
import type { StatusTone, Tone } from "../../lib/tone";
import { type Unit, unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";

export interface AnnotationCategory {
  /** 分類を見分ける id。annotations から参照します */
  id: string;
  /** 分類の名前 */
  label: string;
  tone: Tone | StatusTone;
}

export type Annotation = TextRange & {
  /** 分類（categories の id） */
  category: string;
  /** この印の説明（指摘の内容・直し方・出典の名前）。渡した印は、文の下に一覧で出ます */
  note?: ReactNode;
  /** 一覧の右に置く操作（「直す」「隠す」など） */
  action?: ReactNode;
};

interface AnnotatedTextProps {
  /** 印を付ける文 */
  text: string;
  /** 文のどこに、どの分類の印を付けるか */
  annotations: readonly Annotation[];
  /** 分類の一覧 */
  categories: readonly AnnotationCategory[];
  /** 分類の横に出す量。count は件数、share は文全体に占める割合です */
  summary?: "count" | "share";
  /** 件数の数え方（「か所」「語」など） */
  unit?: Unit;
  /** 分類の並びの名前（読み上げ用） */
  label?: string;
  /** 文の高さの上限。超える分は中でスクロールします */
  maxHeight?: string;
}

/** 文の中の範囲に印を付け、分類ごとに見せます。重なる所は下線を重ねます。分類をクリックすると、その分類だけが残ります */
export function AnnotatedText({
  text,
  annotations,
  categories,
  summary = "count",
  unit = useMessages().unit,
  label = useMessages().annotatedText.label,
  maxHeight = "24rem",
}: AnnotatedTextProps) {
  const words = useMessages();
  const [focus, setFocus] = useState<string | null>(null);
  const parts = annotate(text, annotations);
  const categoryOf = (index: number) => categories.find((item) => item.id === annotations[index].category);
  const spans = findSpans(text, annotations);
  const amount = (id: string) => {
    const mine = (index: number) => annotations[index].category === id;
    if (summary === "count") {
      const count = spans.filter((span) => mine(span.index)).length;
      return words.count(count, unitFor(unit, count));
    }
    const length = parts.filter((part) => part.indexes.some(mine)).reduce((sum, part) => sum + part.text.length, 0);
    return `${text.length === 0 ? 0 : Math.round((length / text.length) * 100)}%`;
  };
  const noted = annotations
    .map((annotation, index) => ({ ...annotation, index }))
    .filter((item) => (item.note || item.action) && (focus === null || item.category === focus));
  return (
    <div className="surface w-full min-w-0 overflow-hidden">
      <div role="group" aria-label={label} className="flex flex-wrap gap-1 border-b bg-head p-2">
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            data-tone={category.tone}
            aria-pressed={focus === category.id}
            onClick={() => setFocus((now) => (now === category.id ? null : category.id))}
            className={cn(
              "tone-tile focus-ring inline-flex h-7 items-center gap-2 rounded-md px-2.5 font-bold text-xs transition-[background-color,box-shadow] duration-(--duration-fast)",
              focus === category.id && "tone-picked",
            )}
          >
            {category.label}
            <span className="count-chip">{amount(category.id)}</span>
          </button>
        ))}
      </div>
      <p style={{ maxHeight }} className="overflow-y-auto whitespace-pre-wrap p-4 text-sm leading-[1.9] wrap-anywhere">
        {parts.map((part) => {
          const shown = part.indexes
            .map(categoryOf)
            .filter((category) => category !== undefined && (focus === null || category.id === focus));
          const [first, ...others] = shown;
          if (!first)
            return (
              <span key={part.start} className={cn(focus !== null && "text-muted-foreground")}>
                {part.text}
              </span>
            );
          return (
            <mark
              key={part.start}
              data-tone={first.tone}
              title={words.list(shown.flatMap((category) => category?.label ?? []))}
              className="tone-tile box-decoration-clone rounded-sm px-0.5 text-foreground!"
            >
              {/* 2 つめからの分類は、色の違う下線を下へ重ねる */}
              {others.reduce<ReactNode>(
                (inner, category) => (
                  <span data-tone={category?.tone} className="box-decoration-clone border-tone border-b-2 pb-0.5">
                    {inner}
                  </span>
                ),
                part.text,
              )}
            </mark>
          );
        })}
      </p>
      {noted.length > 0 && (
        <ul className="flex flex-col border-t px-4">
          {noted.map((item) => {
            const category = categoryOf(item.index);
            const span = spans.find((found) => found.index === item.index);
            const quote = span && text.slice(span.start, span.end);
            return (
              <li
                key={item.index}
                data-tone={category?.tone ?? "neutral"}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b py-2 text-sm last:border-b-0"
              >
                <span className="shrink-0 font-bold text-tone-ink text-xs">{category?.label}</span>
                <span className="min-w-0 flex-1 basis-48 wrap-anywhere">
                  {quote && <b className="pr-2">{quote}</b>}
                  <span className="text-muted-foreground">{item.note}</span>
                </span>
                {item.action && <span className="ml-auto flex shrink-0 gap-1">{item.action}</span>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
