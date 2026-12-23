/** タグの区切り。読点と、表計算から貼り付けたときの改行とタブも区切る */
export const TAG_SEPARATOR = /[,、，\n\r\t]/;

/** 区切りで分けて、空のものを除きます */
export const splitTags = (text: string) =>
  text
    .split(TAG_SEPARATOR)
    .map((part) => part.trim())
    .filter(Boolean);

interface TagLimits {
  /** 付けられる数 */
  maxTags?: number;
  /** 1 つの文字数 */
  maxLength?: number;
}

/** added を順に足します。重なるものは飛ばし、上限で足せなかったものと、その理由を返します */
export function addTags(current: readonly string[], added: readonly string[], { maxTags, maxLength }: TagLimits) {
  const tags = [...current];
  const rejected: string[] = [];
  let over: "count" | "length" | undefined;
  for (const tag of added) {
    if (tags.includes(tag)) continue;
    const reason =
      maxLength !== undefined && [...tag].length > maxLength
        ? "length"
        : maxTags !== undefined && tags.length >= maxTags
          ? "count"
          : undefined;
    if (reason) {
      over = reason;
      rejected.push(tag);
    } else tags.push(tag);
  }
  return { tags, rejected, over };
}

/**
 * 書いた文字（区切った後）を、付けるタグの値にする。無効の候補と、
 * canCreate でないときの候補にない文字は、refused に残して、黙って捨てない
 */
export function resolveTags(
  parts: readonly string[],
  find: (text: string) => { value: string; disabled?: boolean } | undefined,
  canCreate: boolean,
) {
  const added: string[] = [];
  const refused: string[] = [];
  for (const part of parts) {
    const option = find(part);
    if (option?.disabled || (!option && !canCreate)) refused.push(part);
    else added.push(option?.value ?? part);
  }
  return { added, refused };
}
