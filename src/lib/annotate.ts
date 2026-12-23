/** 文のどこに印を付けるか。quote はその文字列が出る所すべて、start と end は何文字目かで指します */
export type TextRange = { quote: string } | { start: number; end: number };

export interface TextSpan {
  start: number;
  end: number;
  /** 印の番号（ranges の順） */
  index: number;
}

export interface AnnotatedPart {
  /** 文の一部 */
  text: string;
  /** 文の始まりからの位置 */
  start: number;
  /** この部分に重なる印の番号。先に始まる（同じなら長い）ものから並べます。印のない部分は空 */
  indexes: number[];
}

/** 印が付く範囲の一覧。文の外にはみ出した分は切る */
export function findSpans(text: string, ranges: readonly TextRange[]): TextSpan[] {
  const spans = ranges.flatMap((range, index) => {
    if (!("quote" in range)) return [{ start: range.start, end: range.end, index }];
    const found: TextSpan[] = [];
    if (range.quote === "") return found;
    for (let at = text.indexOf(range.quote); at !== -1; at = text.indexOf(range.quote, at + range.quote.length))
      found.push({ start: at, end: at + range.quote.length, index });
    return found;
  });
  return spans
    .map((span) => ({ ...span, start: Math.max(0, span.start), end: Math.min(text.length, span.end) }))
    .filter((span) => span.end > span.start)
    .toSorted((a, b) => a.start - b.start || b.end - a.end);
}

/** 文を、印の境目で分けます。重なる所は、両方の印を持ちます */
export function annotate(text: string, ranges: readonly TextRange[]): AnnotatedPart[] {
  const spans = findSpans(text, ranges);
  const edges = [...new Set([0, text.length, ...spans.flatMap((span) => [span.start, span.end])])].toSorted(
    (a, b) => a - b,
  );
  return edges.slice(0, -1).map((start, at) => ({
    text: text.slice(start, edges[at + 1]),
    start,
    indexes: spans.filter((span) => span.start <= start && span.end >= edges[at + 1]).map((span) => span.index),
  }));
}
