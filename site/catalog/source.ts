/*
 * デモのコードを、デモのファイルそのもの（catalog/*.tsx を文字列として読んだもの）から切り出す。
 * デモとコードを別々に書くと食い違うので、動いているデモの原文を見せる。
 * デモのファイルは整形済み（oxfmt）で、次の形に決まっていることを当てにしている:
 * - ファイル直下の宣言は行頭から始まり、中身は字下げされ、行頭の閉じ括弧で終わる
 * - デモの行は <DemoRow label="…">…</DemoRow>（入れ子にしない）
 */

export type FileKey =
  | "records"
  | "media"
  | "compare"
  | "browse"
  | "tree"
  | "frame"
  | "action"
  | "input"
  | "display"
  | "overlay";

const LOADERS: Record<FileKey, () => Promise<{ default: string }>> = {
  records: () => import("./records.tsx?raw"),
  media: () => import("./media.tsx?raw"),
  compare: () => import("./compare.tsx?raw"),
  browse: () => import("./browse.tsx?raw"),
  tree: () => import("./tree.tsx?raw"),
  frame: () => import("./frame.tsx?raw"),
  action: () => import("./action.tsx?raw"),
  input: () => import("./input.tsx?raw"),
  display: () => import("./display.tsx?raw"),
  overlay: () => import("./overlay.tsx?raw"),
};

/** コードに出す import の出どころ（これ以外は、デモのための内輪のもの） */
const PACKAGES = ["react", "@uumee/um-love-ui", "lucide-react"];

export interface Decl {
  name: string;
  code: string;
  /** ファイルの中の順番（コードに出すとき、元の順に並べる） */
  order: number;
}

interface ImportedName {
  /** import に書く形（型は "type X"） */
  spec: string;
  from: string;
}

interface ParsedFile {
  decls: Map<string, Decl>;
  imports: Map<string, ImportedName>;
  /** コンポーネントの id → デモの関数の名前 */
  demoOf: Map<string, string>;
}

export interface EntrySource {
  /** コンポーネントそのものの import 文（名前から分かるものだけ） */
  importLine: string;
  /** そのページで説明するコンポーネントの名前（Props の表を作る対象） */
  components: string[];
  /** デモの行の label → その行のコード */
  rows: Map<string, string>;
}

const DECL_START = /^(?:export )?(?:async )?(?:function|const|let|interface|type|enum) ([A-Za-z_$][\w$]*)/;
const CLOSER = /^[}\])]/;
const IDENTIFIER = /[A-Za-z_$][\w$]*/g;

const identifiersIn = (code: string) => new Set(code.match(IDENTIFIER) ?? []);

/** 行の中のバッククォートの数（エスケープしたものは数えない）。奇数なら、テンプレートリテラルが開いたまま次の行へ続く */
const backticksIn = (line: string) => (line.replace(/\\`/g, "").match(/`/g) ?? []).length;

/**
 * start 行から始まる宣言の、最後の行。字下げの行と空行は中身、行頭の閉じ括弧で終わる。
 * ただし、行頭の閉じ括弧でも `) {` のように続くもの（引数を折り返した関数）は終わりにしない。
 * 複数行のテンプレートリテラルの中は、字下げに関係なく中身として読む
 */
function declEnd(lines: string[], start: number): number {
  let isInTemplate = backticksIn(lines[start]) % 2 === 1;
  if (!isInTemplate && lines[start].endsWith(";")) return start;
  let lastContent = start;
  for (let index = start + 1; index < lines.length; index++) {
    const line = lines[index];
    if (isInTemplate) {
      lastContent = index;
      isInTemplate = backticksIn(line) % 2 === 0;
      if (!isInTemplate && line.endsWith(";")) return index;
      continue;
    }
    if (line === "") continue;
    if (CLOSER.test(line)) {
      if (/[;}]$/.test(line)) return index;
      lastContent = index;
      continue;
    }
    if (!/^\s/.test(line)) return lastContent;
    lastContent = index;
    if (backticksIn(line) % 2 === 1) isInTemplate = true;
  }
  return lastContent;
}

function parseImports(raw: string): Map<string, ImportedName> {
  const imports = new Map<string, ImportedName>();
  for (const match of raw.matchAll(/^import (type )?\{([^}]*)\} from "([^"]+)";$/gm)) {
    const [, typeOnly, specs, from] = match;
    if (!PACKAGES.includes(from)) continue;
    for (const part of specs.split(",")) {
      const spec = part.trim();
      if (!spec) continue;
      // コードの中で使う名前は、別名（X as Y）なら Y
      const name =
        spec
          .replace(/^type /, "")
          .split(/\s+as\s+/)
          .pop() ?? spec;
      imports.set(name, { spec: typeOnly ? `type ${spec}` : spec, from });
    }
  }
  return imports;
}

/** ファイル直下の宣言（名前 → 原文）。単体テストからも使う */
export function declarationsIn(raw: string): Map<string, Decl> {
  const lines = raw.split("\n");
  const decls = new Map<string, Decl>();
  for (let index = 0; index < lines.length; index++) {
    const name = DECL_START.exec(lines[index])?.[1];
    if (!name) continue;
    const end = declEnd(lines, index);
    decls.set(name, { name, code: lines.slice(index, end + 1).join("\n"), order: index });
    index = end;
  }
  return decls;
}

function parseFile(raw: string): ParsedFile {
  const decls = declarationsIn(raw);
  const demoOf = new Map<string, string>();
  for (const match of (decls.get("demos")?.code ?? "").matchAll(/^ {2}"?([\w-]+)"?: (\w+),$/gm)) {
    demoOf.set(match[1], match[2]);
  }
  return { decls, imports: parseImports(raw), demoOf };
}

/** code が使っている、ファイル直下の宣言（その宣言が使うものも、たどって集める）。元の順に並べて返す */
function dependencies(file: ParsedFile, code: string, skip: ReadonlySet<string>): Decl[] {
  const found = new Map<string, Decl>();
  const visit = (text: string) => {
    for (const name of identifiersIn(text)) {
      const decl = file.decls.get(name);
      if (!decl || found.has(name) || skip.has(name)) continue;
      found.set(name, decl);
      visit(decl.code);
    }
  };
  visit(code);
  return [...found.values()].sort((a, b) => a.order - b.order);
}

/** code が使っている名前の import を、出どころごとに 1 行ずつ */
function importLines(file: ParsedFile, code: string): string[] {
  const used = identifiersIn(code);
  const byPackage = new Map<string, string[]>();
  for (const [name, imported] of file.imports) {
    if (!used.has(name)) continue;
    byPackage.set(imported.from, [...(byPackage.get(imported.from) ?? []), imported.spec]);
  }
  return PACKAGES.flatMap((from) => {
    const specs = byPackage.get(from);
    return specs ? [`import { ${specs.join(", ")} } from "${from}";`] : [];
  });
}

/** 共通の字下げを取る */
function dedent(text: string): string {
  const lines = text.replace(/^\n+|\s+$/g, "").split("\n");
  const indents = lines.filter((line) => line.trim() !== "").map((line) => /^ */.exec(line)?.[0].length ?? 0);
  const indent = indents.length > 0 ? Math.min(...indents) : 0;
  return lines.map((line) => line.slice(indent)).join("\n");
}

const indentBy = (text: string, spaces: number) =>
  text
    .split("\n")
    .map((line) => (line === "" ? line : " ".repeat(spaces) + line))
    .join("\n");

/** 開きタグの終わり（>）の位置。{} と文字列の中の > は数えない */
function openTagEnd(code: string, from: number): number {
  let depth = 0;
  let quote = "";
  for (let index = from; index < code.length; index++) {
    const char = code[index];
    if (quote) {
      if (char === quote && code[index - 1] !== "\\") quote = "";
    } else if (char === '"' || char === "'" || char === "`") quote = char;
    else if (char === "{") depth++;
    else if (char === "}") depth--;
    else if (char === ">" && depth === 0) return index;
  }
  return -1;
}

interface Row {
  label: string;
  jsx: string;
}

/** 関数の中の <DemoRow label="…">…</DemoRow> を、label と中身に分ける（label が式のものは飛ばす） */
function rowsIn(code: string): Row[] {
  const rows: Row[] = [];
  let cursor = code.indexOf("<DemoRow");
  while (cursor !== -1) {
    const tagEnd = openTagEnd(code, cursor);
    const close = code.indexOf("</DemoRow>", tagEnd);
    if (tagEnd === -1 || close === -1) break;
    const openTag = code.slice(cursor, tagEnd);
    const label = /label=(?:"([^"]*)"|'([^']*)'|\{"([^"]*)"\}|\{'([^']*)'\})/.exec(openTag);
    const text = label?.slice(1).find((value) => value !== undefined);
    if (text !== undefined) rows.push({ label: text, jsx: dedent(code.slice(tagEnd + 1, close)) });
    cursor = code.indexOf("<DemoRow", close);
  }
  return rows;
}

/**
 * 関数の本体のうち return より前の文（state など）から、jsx が使うものだけを残す。
 * 文は 2 字下げの行から始まり、より深い字下げと閉じ括弧の行が続く
 */
function bodyStatements(fn: string, jsx: string): string[] {
  const lines = fn.split("\n");
  const returnAt = lines.findIndex((line) => /^ {2}return\b/.test(line));
  if (returnAt <= 1) return [];
  const statements: { code: string; declares: string[] }[] = [];
  for (const line of lines.slice(1, returnAt)) {
    const startsStatement = /^ {2}[^\s})\]]/.test(line);
    if (startsStatement || statements.length === 0) {
      const head = /^ {2}(?:const|let|function) (?:\[([^\]]+)\]|\{([^}]+)\}|([A-Za-z_$][\w$]*))/.exec(line);
      const declares = (head?.[1] ?? head?.[2] ?? head?.[3] ?? "")
        .split(",")
        .map((name) => name.split(":").pop()?.trim() ?? "")
        .filter(Boolean);
      statements.push({ code: line, declares });
    } else {
      statements[statements.length - 1].code += `\n${line}`;
    }
  }
  // jsx から使う名前をたどり、要る文を決める。名前を宣言しない文（effect など）は、残す名前を使っていれば残す
  const needed = identifiersIn(jsx);
  const kept = new Set<number>();
  for (let changed = true; changed;) {
    changed = false;
    statements.forEach((statement, index) => {
      if (kept.has(index)) return;
      const names = identifiersIn(statement.code);
      const isNeeded =
        statement.declares.length > 0
          ? statement.declares.some((name) => needed.has(name))
          : statements.some((other, at) => kept.has(at) && other.declares.some((name) => names.has(name)));
      if (!isNeeded) return;
      kept.add(index);
      for (const name of names) needed.add(name);
      changed = true;
    });
  }
  return statements.filter((_, index) => kept.has(index)).map((statement) => statement.code.replace(/\s+$/, ""));
}

/** デモの 1 行を、そのまま写して動かせる形のコードにする */
function rowCode(file: ParsedFile, host: Decl, row: Row): string {
  const statements = bodyStatements(host.code, row.jsx);
  const single = /^<([A-Z]\w*) \/>$/.exec(row.jsx)?.[1];
  // 中身がデモ用のコンポーネント 1 つだけなら、そのコンポーネントの定義がそのままコード
  const isWrapperOnly = single !== undefined && file.decls.has(single) && statements.length === 0;
  const example = isWrapperOnly
    ? ""
    : [
        "export function Example() {",
        ...statements,
        "  return (",
        "    <>",
        indentBy(row.jsx, 6),
        "    </>",
        "  );",
        "}",
      ].join("\n");
  const helpers = dependencies(file, example || row.jsx, new Set([host.name]));
  // 読む人が見たいのはデモそのものなので先に置き、デモの中だけで使うコンポーネントと値は後ろに回す
  const main = isWrapperOnly ? helpers.filter((decl) => decl.name === single) : [];
  const rest = helpers.filter((decl) => !main.includes(decl)).map((decl) => decl.code);
  const body = [
    example,
    ...main.map((decl) => decl.code),
    ...(rest.length > 0
      ? [`// ── 以下は、このデモの中だけで使っているコンポーネントと値 ──\n\n${rest.join("\n\n")}`]
      : []),
  ]
    .filter(Boolean)
    .join("\n\n");
  const imports = importLines(file, body).join("\n");
  return [imports, body].filter(Boolean).join("\n\n");
}

const parsed = new Map<FileKey, Promise<ParsedFile>>();

function loadFile(key: FileKey): Promise<ParsedFile> {
  let file = parsed.get(key);
  if (!file) {
    file = LOADERS[key]().then((module) => parseFile(module.default));
    parsed.set(key, file);
  }
  return file;
}

/** コンポーネント 1 件ぶんのコード（import の 1 行と、デモの行ごとのコード） */
export async function loadEntrySource(key: FileKey, entryId: string, entryName: string): Promise<EntrySource> {
  const file = await loadFile(key);
  const demo = file.decls.get(file.demoOf.get(entryId) ?? "");
  if (!demo) return { importLine: "", components: [], rows: new Map() };

  // デモの関数と、そこから使うデモ用のコンポーネントの中の行を集める
  const hosts = [demo, ...dependencies(file, demo.code, new Set([demo.name]))];
  const rows = new Map<string, string>();
  for (const host of hosts) {
    for (const row of rowsIn(host.code)) {
      if (!rows.has(row.label)) rows.set(row.label, rowCode(file, host, row));
    }
  }

  // コンポーネントそのものの import。デモが使う um-love-ui の名前のうち、ページの見出しにあるもの
  const closure = hosts.map((host) => host.code).join("\n");
  const used = identifiersIn(closure);
  const names = entryName.split("・");
  const byPackage = new Map<string, string[]>();
  for (const [name, imported] of file.imports) {
    if (!imported.from.startsWith("@uumee/um-love-ui") || !used.has(name) || imported.spec.startsWith("type "))
      continue;
    if (!names.includes(name)) continue;
    byPackage.set(imported.from, [...(byPackage.get(imported.from) ?? []), name]);
  }
  const importLine = [...byPackage].map(([from, found]) => `import { ${found.join(", ")} } from "${from}";`).join("\n");
  // 関数（toast・showUndoToast など）も入れる。引数がオプションのオブジェクトなら、その形を Props の表に出す
  const components = [...byPackage.values()].flat();
  return { importLine, components, rows };
}
