/**
 * 字を出すのに使う書体を選ぶ。日本語の書体は、字の範囲ごとに 100 ほどのファイルに分かれている。
 * 範囲が重なる字は、ブラウザと同じように、後に書かれた方だけを選ぶ。
 * `document.fonts.check()` と `load()` は、重なる書体をすべて求めるので、使わないファイルまで待つことになる
 */
export function facesFor<T extends { unicodeRange: string }>(text: string, faces: T[]): T[] {
  const parsed = faces.map((face) => ({
    face,
    ranges: face.unicodeRange.split(",").map((range) =>
      range
        .trim()
        .slice(2)
        .split("-")
        .map((code) => Number.parseInt(code, 16)),
    ),
  }));
  const found = [...text].flatMap((char) => {
    const code = char.codePointAt(0) ?? 0;
    return parsed.findLast(({ ranges }) => ranges.some(([from, to = from]) => code >= from && code <= to))?.face ?? [];
  });
  return [...new Set(found)];
}
