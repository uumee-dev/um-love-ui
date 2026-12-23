export interface HighlightPart {
  text: string;
  isHit: boolean;
  /** 元の文の中の位置 */
  start: number;
}

/** 全角と半角、大文字と小文字の違いをならした文と、その各文字が元の文のどこから来たか */
function fold(text: string) {
  let folded = "";
  const from: number[] = [];
  // 半角カナの濁点は、前の字とまとめてならす（「ﾊﾞ」を「バ」にする）
  for (const match of text.matchAll(/[\s\S][ﾞﾟ\u3099\u309A]*/gu)) {
    const piece = match[0].normalize("NFKC").toLowerCase();
    folded += piece;
    for (let index = 0; index < piece.length; index += 1) from.push(match.index);
  }
  from.push(text.length);
  return { folded, from };
}

/** 検索した語に当たる所を分けます。大文字と小文字、全角と半角は区別しません */
export function highlightParts(text: string, words: readonly string[]): HighlightPart[] {
  const used = words.map((word) => fold(word.trim()).folded).filter(Boolean);
  if (used.length === 0) return text ? [{ text, isHit: false, start: 0 }] : [];
  // 長い語を先に当てる（「喫茶」と「喫茶店」があるとき、短いほうで切れないように）
  const pattern = used
    .toSorted((a, b) => b.length - a.length)
    .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  const { folded, from } = fold(text);
  const parts: HighlightPart[] = [];
  let done = 0;
  const push = (end: number, isHit: boolean) => {
    if (end <= done) return;
    parts.push({ text: text.slice(done, end), isHit, start: done });
    done = end;
  };
  for (const match of folded.matchAll(new RegExp(pattern, "g"))) {
    push(from[match.index] ?? 0, false);
    push(from[match.index + match[0].length] ?? text.length, true);
  }
  push(text.length, false);
  return parts;
}
