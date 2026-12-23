import { ja, type Messages } from "../locale/ja";
import { type Unit, unitFor } from "../locale/unit";

/** 受け取るファイルを選り分ける関数。受け取れないものは、理由を付けて返す */

export interface FileLike {
  name: string;
  size: number;
  type?: string;
  lastModified?: number;
}

export interface FileRules {
  /** input の accept と同じ書き方（".pdf,image/*"） */
  accept?: string;
  /** 1 件の大きさの上限（バイト） */
  maxSize?: number;
  /** 件数の上限 */
  maxFiles?: number;
  /** ファイルの数え方（「枚」「本」など）。上限の文に使います */
  unit?: Unit;
}

/** isFixed を指定すると、KB 以上はいつも小数 1 桁にする（値を並べて、桁をそろえる場所） */
export function formatBytes(bytes: number, isFixed = false): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes;
  let unit = -1;
  do {
    value /= 1024;
    unit += 1;
  } while (value >= 1024 && unit < units.length - 1);
  const text = isFixed ? value.toFixed(1) : value >= 100 ? Math.round(value) : Math.round(value * 10) / 10;
  return `${text} ${units[unit]}`;
}

/** React の外の関数なので、文言は呼び出し側から受け取る */
type Words = Pick<Messages, "file" | "list">;

/** accept を、画面に出す言葉にする（"image/*,.pdf" は「画像、.pdf」） */
export function acceptLabel(accept: string, words: Words = ja): string {
  const { image, video, audio } = words.file.kinds;
  const kinds: Record<string, string> = { "image/*": image, "video/*": video, "audio/*": audio };
  return words.list(
    accept
      .split(",")
      .map((rule) => kinds[rule.trim()] ?? rule.trim())
      .filter(Boolean),
  );
}

export function matchesAccept(file: FileLike, accept: string): boolean {
  const rules = accept
    .split(",")
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = (file.type ?? "").toLowerCase();
  return rules.some((rule) =>
    rule.startsWith(".")
      ? name.endsWith(rule)
      : rule.endsWith("/*")
        ? type.startsWith(rule.slice(0, -1))
        : type === rule,
  );
}

const isSame = (a: FileLike, b: FileLike) =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

/** incoming を、受け取るものと受け取らないものに分ける。held は、すでに持っているファイル */
export function sortFiles<T extends FileLike>(
  incoming: readonly T[],
  held: readonly FileLike[],
  { accept, maxSize, maxFiles, unit }: FileRules,
  words: Words = ja,
): { accepted: T[]; rejected: { file: T; reason: string }[] } {
  const accepted: T[] = [];
  const rejected: { file: T; reason: string }[] = [];
  for (const file of incoming) {
    const reason =
      accept && !matchesAccept(file, accept)
        ? words.file.wrongType(acceptLabel(accept, words))
        : maxSize !== undefined && file.size > maxSize
          ? words.file.tooLarge(formatBytes(file.size), formatBytes(maxSize))
          : [...held, ...accepted].some((other) => isSame(other, file))
            ? words.file.duplicate
            : maxFiles !== undefined && held.length + accepted.length >= maxFiles
              ? words.file.tooMany(maxFiles, unitFor(unit ?? words.file.unit, maxFiles))
              : null;
    if (reason) rejected.push({ file, reason });
    else accepted.push(file);
  }
  return { accepted, rejected };
}
