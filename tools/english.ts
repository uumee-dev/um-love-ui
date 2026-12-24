/*
 * サイト（site/）の英語版を、日本語のソースから作る。
 * デモは「コードを表示」で原文のまま見せるので、文を辞書のキーに置き換えて書くと、読む人の役に立たないコードになる。
 * そこで、ソースには日本語を直に書いたままにし、ビルドのときに、文だけを site/english/ の辞書で英語に置き換える。
 * 辞書は、ソースのファイルごとの JSON（日本語 → 英語）。訳す単位は次の 4 つ:
 * - 文字列: 中身（正規表現は、/ で囲んだ原文）
 * - テンプレートリテラル: バッククォートの中の原文（`${count} 件`）。語順と単数・複数を変えられるように、英語も式ごと書く
 * - JSX の文: 文だけなら文。式や要素が混ざるときは、親の要素の中身をまとめて 1 つ（空白は 1 つに詰める）
 * - コメント: 画面に出るもの（デモのコードと、Props の説明）だけ
 */
import { existsSync, readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { parseSync } from "vite";
import { cleanComment } from "../site/catalog/comment";

export const ROOT = resolve(import.meta.dirname, "..");
export const JAPANESE = /[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]/;

/** 英語。件数で形が変わる単位（unit="件"）は、単数と複数を書く */
type English = string | { one: string; other: string };
export type Dictionary = Record<string, English>;

/** 訳さないファイル。日本の街の絵に描いた看板の文字で、英語にすると絵が変わる */
const AS_IS = ["site/sample/night/art.ts", "site/sample/night/glyphs.ts", "site/sample/night/scenes.ts"];

/** ソースのファイル（絶対パス）の辞書の場所。site/ の外（src/）のものは、Props の説明として 1 つにまとめる */
export function dictionaryFile(file: string): string {
  const path = relative(ROOT, file);
  return resolve(
    ROOT,
    "site/english",
    path.startsWith("site/") ? path.slice(5).replace(/\.tsx?$/, ".json") : "props.json",
  );
}

export function readDictionary(file: string): Dictionary {
  const path = dictionaryFile(file);
  return existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as Dictionary) : {};
}

interface Node {
  type: string;
  start: number;
  end: number;
  [key: string]: unknown;
}

const isNode = (value: unknown): value is Node =>
  typeof value === "object" && value !== null && typeof (value as Node).type === "string";

const childrenOf = (node: Node): Node[] => Object.values(node).flat().filter(isNode);

const squeeze = (text: string) => text.replace(/\s+/g, " ").trim();

const commentText = (text: string) => cleanComment(text.replace(/^\/\/|^\/\*(?!\*)/, "").trim());

/** 名前だけを「・」で並べたもの（Panel・PanelRow）は、訳さずに、区切りだけを替える */
const isOnlyNames = (text: string) => !JAPANESE.test(text.replaceAll("・", ""));

interface Unit {
  key: string;
  start: number;
  end: number;
  /** 英語を、その場所の書き方にする */
  write: (english: English) => string;
}

/** 語の形が 1 つの文。{ one, other } は、文字列の場所（unit="…"）でしか使えない */
const asText = (english: English) => {
  if (typeof english !== "string") throw new Error(`単数と複数は、文字列にだけ書けます: ${english.one}`);
  return english;
};
const asUnit = ({ one, other }: { one: string; other: string }) =>
  `{ one: ${JSON.stringify(one)}, other: ${JSON.stringify(other)} }`;

/** 訳す文を、書かれている順に取り出す */
function unitsOf(file: string, code: string, dictionary: Dictionary): Unit[] {
  const { program, comments, errors } = parseSync(file, code);
  if (errors.length > 0) throw new Error(`${file} を読めません: ${errors[0].message}`);
  const units: Unit[] = [];
  const has = (text: string) => JAPANESE.test(text) || Object.hasOwn(dictionary, text);

  const visit = (node: Node, parent?: Node) => {
    if (node.type === "Literal" && typeof node.value === "string") {
      if (!has(node.value)) return;
      const isAttribute = parent?.type === "JSXAttribute";
      units.push({
        key: node.value,
        start: node.start,
        end: node.end,
        write: (english) => {
          const value = typeof english === "string" ? JSON.stringify(english) : asUnit(english);
          if (!isAttribute) return value;
          if (typeof english !== "string") return `{${value}}`;
          return english.includes('"') || english.includes("\n") ? `{${value}}` : `"${english}"`;
        },
      });
      return;
    }
    // 文章の中の語を探す正規表現。キーも英語も、/ で囲んだ原文のまま書く
    if (node.type === "Literal" && node.regex) {
      const text = code.slice(node.start, node.end);
      if (has(text)) units.push({ key: text, start: node.start, end: node.end, write: asText });
      return;
    }
    if (node.type === "TemplateLiteral") {
      const text = code.slice(node.start + 1, node.end - 1);
      const quasis = node.quasis as { value: { raw: string } }[];
      if (quasis.some(({ value }) => JAPANESE.test(value.raw)) || Object.hasOwn(dictionary, text)) {
        units.push({ key: text, start: node.start, end: node.end, write: (english) => `\`${asText(english)}\`` });
        return;
      }
    }
    // 日本語のキー（{ 受付: … }）
    if (node.type === "Property" && !node.computed) {
      const key = node.key as Node;
      if (key.type === "Identifier" && JAPANESE.test(key.name as string)) {
        units.push({
          key: key.name as string,
          start: key.start,
          end: key.end,
          write: (english) => JSON.stringify(asText(english)),
        });
        visit(node.value as Node, node);
        return;
      }
    }
    if (node.type === "JSXElement" || node.type === "JSXFragment") {
      const children = node.children as Node[];
      const texts = children.filter((child) => child.type === "JSXText" && JAPANESE.test(child.value as string));
      const others = children.filter((child) => child.type !== "JSXText");
      // 文の途中に式や語の入った要素があると、英語では語順が変わるので、まとめて訳す。アイコンのような、文字のない要素は数えない
      const isMixed = others.some(
        (child) => child.type !== "JSXElement" || ((child.children as Node[]) ?? []).length > 0,
      );
      if (texts.length > 0) {
        const spans = isMixed ? [{ start: children[0].start, end: children[children.length - 1].end }] : texts;
        for (const { start, end } of spans) {
          const text = code.slice(start, end);
          const from = start + (/^\s*/.exec(text)?.[0].length ?? 0);
          units.push({ key: squeeze(text), start: from, end: from + text.trim().length, write: asText });
        }
        for (const child of childrenOf(node)) if (!children.includes(child)) visit(child, node);
        if (!isMixed) for (const child of others) visit(child, node);
        return;
      }
    }
    for (const child of childrenOf(node)) visit(child, node);
  };
  visit(program as unknown as Node);

  for (const comment of comments) {
    const text = code.slice(comment.start, comment.end);
    const key = commentText(text);
    if (units.some((unit) => unit.start <= comment.start && comment.end <= unit.end)) continue;
    if (!has(key)) continue;
    const [open, close] = text.startsWith("//") ? ["// ", ""] : [text.startsWith("/**") ? "/** " : "/* ", " */"];
    units.push({ key, start: comment.start, end: comment.end, write: (english) => open + asText(english) + close });
  }
  return units.toSorted((a, b) => a.start - b.start);
}

const isComment = (code: string, unit: Unit) => /^\/[/*]/.test(code.slice(unit.start, unit.start + 2));

export interface Translated {
  code: string;
  /** 辞書にない文 */
  missing: string[];
  /** 辞書にない、コメントの文。画面に出ないコメントは訳さなくてよいので、分けて返す */
  missingComments: string[];
  /** 使った文 */
  used: string[];
}

/** ソースの日本語を、辞書の英語に置き換える */
export function translate(file: string, code: string, dictionary: Dictionary = readDictionary(file)): Translated {
  const result: Translated = { code: "", missing: [], missingComments: [], used: [] };
  if (AS_IS.includes(relative(ROOT, file))) return { ...result, code };
  let at = 0;
  for (const unit of unitsOf(file, code, dictionary)) {
    const isNames = isOnlyNames(unit.key) && unit.key.includes("・");
    const english = isNames ? unit.key.replaceAll("・", ", ") : dictionary[unit.key];
    if (english === undefined) {
      (isComment(code, unit) ? result.missingComments : result.missing).push(unit.key);
      continue;
    }
    if (!isNames) result.used.push(unit.key);
    result.code += code.slice(at, unit.start) + unit.write(english);
    at = unit.end;
  }
  result.code += code.slice(at);
  return result;
}
