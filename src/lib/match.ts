/** 検索で見比べる形にします。全角と半角、大文字と小文字の違いは同じ扱いです */
export const normalizeText = (text: string) => text.normalize("NFKC").toLowerCase();

/** 空白で区切った言葉が、どれかの文字にすべて含まれるか。何も書いていないときは、すべて当てはまる */
export function matchesQuery(query: string, texts: readonly unknown[]) {
  const targets = texts.filter((text) => typeof text === "string" || typeof text === "number");
  const haystack = normalizeText(targets.join("\n"));
  return normalizeText(query)
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}
