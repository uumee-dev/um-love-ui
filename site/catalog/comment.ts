/** JSDoc の印と字下げを外した中身。Props の表の説明にする（英語版の辞書のキーにもなる） */
export const cleanComment = (comment: string) =>
  comment
    .replace(/^\/\*\*|\*\/$/g, "")
    .split("\n")
    .map((line) => line.replace(/^\s*\*\s?/, "").trim())
    .filter(Boolean)
    // 行の継ぎ目は、英数字どうしのときだけ空白を入れる（日本語の文の途中に空白を入れない）
    .reduce((text, line) => (/[\w.,)]$/.test(text) && /^[\w(]/.test(line) ? `${text} ${line}` : text + line), "");
