import { type Change, diffArrays, diffLines } from "diff";

interface DiffPiece {
  text: string;
  changed: boolean;
}

export interface DiffLine {
  kind: "same" | "add" | "remove";
  /** 変わった語が分かるように分けた、1 行の中身 */
  pieces: DiffPiece[];
  /** その行の番号。変更後（消した行は変更前）の文で数えます */
  line: number;
}

/** 日本語は空白で区切れないので、語の区切りは Intl.Segmenter に任せる */
const segmenter = new Intl.Segmenter("ja", { granularity: "word" });
const wordsOf = (text: string) => Array.from(segmenter.segment(text), (part) => part.segment);
/**
 * 比べる手間の上限。超えたら、違う部分をまるごと消して足したものとして扱う。
 * 長い文を丸ごと書き換えたときに、画面が固まらないようにする（手間は、文の長さと違いの量の積で増える）
 */
const MAX_EDITS = 1000;

const linesOf = (text: string) => (text.endsWith("\n") ? text.slice(0, -1) : text).split("\n");

/** 消した行と足した行を比べ、変わった語に印を付けます。ほとんど違う行は、印だらけで読めないので分けません */
function compareLine(before: string, after: string): [DiffPiece[], DiffPiece[]] {
  const parts = diffArrays(wordsOf(before), wordsOf(after), { maxEditLength: MAX_EDITS })?.map((part) => ({
    ...part,
    text: part.value.join(""),
  }));
  if (!parts) return [[{ text: before, changed: false }], [{ text: after, changed: false }]];
  const same = parts.reduce((sum, part) => sum + (part.added || part.removed ? 0 : part.text.length), 0);
  if ((same * 2) / Math.max(before.length + after.length, 1) < 0.4)
    return [[{ text: before, changed: false }], [{ text: after, changed: false }]];
  const side = (skip: "added" | "removed") =>
    parts.filter((part) => !part[skip]).map((part) => ({ text: part.text, changed: part.added || part.removed }));
  return [side("added"), side("removed")];
}

type LinePart = Pick<Change, "value" | "added" | "removed">;

/** 前後の同じ行は先に除き、間だけを比べる。間が違いすぎて比べきれなくても、前後の同じ行は残す */
function compareLines(before: string, after: string): LinePart[] {
  const from = before.split(/(?<=\n)/);
  const to = after.split(/(?<=\n)/);
  const shorter = Math.min(from.length, to.length);
  let head = 0;
  while (head < shorter && from[head] === to[head]) head += 1;
  let tail = 0;
  while (tail < shorter - head && from[from.length - 1 - tail] === to[to.length - 1 - tail]) tail += 1;
  const same = (lines: string[]): LinePart => ({ value: lines.join(""), added: false, removed: false });
  const removed = from.slice(head, from.length - tail).join("");
  const added = to.slice(head, to.length - tail).join("");
  const middle: LinePart[] = diffLines(removed, added, { maxEditLength: MAX_EDITS }) ?? [
    { value: removed, added: false, removed: true },
    { value: added, added: true, removed: false },
  ];
  return [same(from.slice(0, head)), ...middle, same(from.slice(from.length - tail))].filter(
    (part) => part.value !== "",
  );
}

/** 改行の書き方の違い（CRLF と LF）は、行が変わったことにしない */
const unify = (text: string) => text.replaceAll("\r\n", "\n");

/** 2 つの文の、足した行と消した行の数です。TextDiff を開く前に、変わった量を見せるときに使います */
export function countTextDiff(before: string, after: string): { added: number; removed: number } {
  const count = { added: 0, removed: 0 };
  for (const line of diffText(before, after)) {
    if (line.kind === "add") count.added += 1;
    else if (line.kind === "remove") count.removed += 1;
  }
  return count;
}

/** 2 つの文を行ごとに比べます。同じ場所で変わった行は、消した行・足した行の順に並びます */
export function diffText(beforeText: string, afterText: string): DiffLine[] {
  const before = unify(beforeText);
  const after = unify(afterText);
  const result: DiffLine[] = [];
  const count = { before: 0, after: 0 };
  // 最後の改行の有無だけで、行が変わったことにしない
  // 空の文は 0 行（新規作成と全削除）
  const lines = (text: string) => (text === "" ? "" : `${text}\n`);
  const parts =
    before !== after
      ? compareLines(lines(before), lines(after))
      : after === ""
        ? []
        : [{ value: after, added: false, removed: false }];
  for (let index = 0; index < parts.length; index += 1) {
    const part = parts[index];
    const next = parts[index + 1];
    if (part.removed && next?.added) {
      const removed = linesOf(part.value);
      const added = linesOf(next.value);
      const pairs = removed.map((text, at) => (added[at] === undefined ? undefined : compareLine(text, added[at])));
      removed.forEach((text, at) =>
        result.push({
          kind: "remove",
          pieces: pairs[at]?.[0] ?? [{ text, changed: false }],
          line: ++count.before,
        }),
      );
      added.forEach((text, at) =>
        result.push({ kind: "add", pieces: pairs[at]?.[1] ?? [{ text, changed: false }], line: ++count.after }),
      );
      index += 1;
      continue;
    }
    for (const text of linesOf(part.value)) {
      if (!part.added) count.before += 1;
      if (!part.removed) count.after += 1;
      result.push({
        kind: part.added ? "add" : part.removed ? "remove" : "same",
        pieces: [{ text, changed: false }],
        line: part.removed ? count.before : count.after,
      });
    }
  }
  return result;
}
