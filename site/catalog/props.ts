/*
 * コンポーネントの Props の一覧を、コンポーネントのソース（src/components/ui/*.tsx を文字列として読んだもの）から作る。
 * 一覧を手で書くと実装と食い違うので、型の定義と JSDoc をそのまま表にする。
 * ソースは整形済み（oxfmt）で、次の形に決まっていることを当てにしている:
 * - コンポーネントは `function Name({ a, b = 1, ...props }: 型) {` の形で書く
 * - 型は、`interface XProps { … }`・`type XProps = { … }`・引数に直接書いた `{ … }` のどれか
 * - 関数をまとめた公開値（toast）は `export const x = { name: (…) => … }` の形で書く
 * 表が欠けていないことは、test/props.test.ts が型検査で確かめる
 */

import { DICTIONARIES } from "../../src/locale/dictionaries";
import { LOCALE } from "../locale";
import { cleanComment } from "./comment";

const SOURCES = import.meta.glob<string>(
  ["../../src/components/ui/*.tsx", "../../src/lib/*.ts", "../../src/locale/dictionaries.ts"],
  {
    query: "?raw",
    import: "default",
  },
);

interface PropRow {
  name: string;
  type: string;
  required: boolean;
  /** 既定値（無ければ空） */
  fallback: string;
  /** JSDoc の説明（無ければ空） */
  description: string;
}

export interface ComponentProps {
  component: string;
  /** rows が props ではなく、呼び出し方（toast.success など）のとき */
  isFunctions?: boolean;
  rows: PropRow[];
  /** 表に無い props の渡し先（<button> 要素・Base UI のコンポーネントなど。無ければ空） */
  passthrough: string;
}

interface Member {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

/** from の位置の開き括弧に対応する、閉じ括弧の位置（文字列の中は数えない） */
function matchBracket(code: string, from: number): number {
  const open = code[from];
  const close = { "(": ")", "{": "}", "[": "]", "<": ">" }[open] ?? "";
  let depth = 0;
  let quote = "";
  for (let index = from; index < code.length; index++) {
    const char = code[index];
    if (quote) {
      if (char === quote && code[index - 1] !== "\\") quote = "";
    } else if (char === '"' || char === "'" || char === "`") quote = char;
    else if (char === open) depth++;
    else if (char === close && code[index - 1] !== "=") {
      depth--;
      if (depth === 0) return index;
    }
  }
  return -1;
}

/** 深さ 0 の区切り文字で分ける（括弧と文字列の中は分けない） */
function splitTopLevel(code: string, separators: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote = "";
  let start = 0;
  for (let index = 0; index < code.length; index++) {
    const char = code[index];
    if (quote) {
      if (char === quote && code[index - 1] !== "\\") quote = "";
    } else if (char === '"' || char === "'" || char === "`") quote = char;
    else if ("({[<".includes(char)) depth++;
    else if (")}]".includes(char) || (char === ">" && code[index - 1] !== "=")) depth--;
    else if (depth === 0 && separators.includes(char)) {
      parts.push(code.slice(start, index));
      start = index + 1;
    }
  }
  parts.push(code.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}

/** from より後ろで、深さ 0 にある最初の ; の位置（型の別名の終わり） */
function statementEnd(code: string, from: number): number {
  let depth = 0;
  let quote = "";
  for (let index = from; index < code.length; index++) {
    const char = code[index];
    if (quote) {
      if (char === quote && code[index - 1] !== "\\") quote = "";
    } else if (char === '"' || char === "'" || char === "`") quote = char;
    else if ("({[".includes(char)) depth++;
    else if (")}]".includes(char)) depth--;
    else if (char === ";" && depth === 0) return index;
  }
  return code.length;
}

/** `{ … }` の中身（型のメンバー）を、名前・型・説明に分ける */
function parseMembers(body: string): Member[] {
  const members: Member[] = [];
  // JSDoc を目印に置き換えてから、深さ 0 の ; と改行で区切る
  const comments: string[] = [];
  const marked = body.replace(/\/\*\*[\s\S]*?\*\//g, (comment) => {
    comments.push(cleanComment(comment));
    return `@@JSDOC${comments.length - 1}@@;`;
  });
  let pending = "";
  for (const part of splitTopLevel(marked.replace(/\/\/.*$/gm, ""), ";")) {
    const marker = /^@@JSDOC(\d+)@@$/.exec(part);
    if (marker) {
      pending = comments[Number(marker[1])];
      continue;
    }
    const member = /^(?:readonly\s+)?(?:"([^"]+)"|([A-Za-z_$][\w$]*))(\?)?:\s*([\s\S]+)$/.exec(part);
    if (member) {
      members.push({
        name: member[1] ?? member[2],
        required: !member[3],
        type: member[4].replace(/\s+/g, " ").trim(),
        description: pending,
      });
    }
    pending = "";
  }
  return members;
}

interface TypeShape {
  members: Member[];
  bases: string[];
}

interface ParsedSource {
  /** 型の名前 → メンバーと、継承元（extends や & で足している型） */
  types: Map<string, TypeShape>;
  /** オブジェクトではない型の別名（"sm" | "md" など）→ 中身 */
  aliases: Map<string, string>;
  code: string;
}

/** `keyof typeof SIZES` と `(typeof TONES)[number]` は、定数の中身を並べた形にして読めるようにする */
function expandConstants(text: string, code: string): string {
  const literal = (constant: string, open: string) => {
    const at = new RegExp(`^(?:export )?const ${constant}(?::[^=]+)? = \\${open}`, "m").exec(code);
    if (!at) return null;
    const from = at.index + at[0].length - 1;
    return splitTopLevel(code.slice(from + 1, matchBracket(code, from)), ",").map((entry) =>
      entry.replace(/\/\/.*$/gm, "").trim(),
    );
  };
  return expandMessageTypes(text)
    .replace(/keyof typeof (\w+)/g, (whole, constant: string) => {
      const keys = literal(constant, "{")?.flatMap((entry) => {
        const key = /^(?:"([^"]+)"|([\w$]+))\s*(?::|$)/.exec(entry);
        return key ? [`"${key[1] ?? key[2]}"`] : [];
      });
      return keys?.length ? keys.join(" | ") : whole;
    })
    .replace(/\(typeof (\w+)\)\[number\]/g, (whole, constant: string) => literal(constant, "[")?.join(" | ") ?? whole);
}

/** サイトの言語の辞書の、`.copyButton.label` や `["form"]` で指している所 */
const wordAt = (path: string): unknown =>
  [...path.matchAll(/\w+/g)].reduce<unknown>((at, [key]) => (at as Record<string, unknown>)[key], DICTIONARIES[LOCALE]);

/** 値を、コードに書く形にする（単位の { one: "item", other: "items" } のキーに引用符を付けない） */
const literal = (value: unknown) =>
  typeof value === "object" && value !== null
    ? `{ ${Object.entries(value)
        .map(([key, item]) => `${key}: ${JSON.stringify(item)}`)
        .join(", ")} }`
    : JSON.stringify(value);

/** 辞書や言語から決まる既定値を、サイトの言語のときの値にして読めるようにする */
function expandMessages(fallback: string): string {
  return fallback
    .replace("useNumberFormat()", '(value) => value.toLocaleString("ja-JP")')
    .replace("useLengthFormat(nights)", "(count) => (nights ? `${count - 1} 泊` : `${count} 日間`)")
    .replace(
      /(=\{)?useMessages\(\)((?:\.\w+)+)(?:\((\w+)\))?(?:(?<=\{.*)\})?/g,
      (_, attribute, path: string, argument?: string) => {
        const word = wordAt(path);
        const text = typeof word === "function" ? `\`${word(`\${${argument}}`)}\`` : literal(word);
        return attribute ? `=${text}` : text;
      },
    );
}

/** 辞書の節の型（`Messages["form"]`）はキーを並べた形に、単位の型は中身にする */
const expandMessageTypes = (type: string) =>
  type
    .replace(/\bUnit\b/g, "string | { one: string; other: string }")
    .replace(/\bMessages((?:\["\w+"\])+)/g, (_, path: string) => {
      const keys = Object.keys(wordAt(path) as object).map((key) => `"${key}"`);
      return `Record<${keys.join(" | ")}, string>`;
    });

/** 交差型（A & B & { … }）を、名前で参照している型と、直接書いたメンバーに分ける */
function parseIntersection(type: string): { members: Member[]; bases: string[] } {
  const members: Member[] = [];
  const bases: string[] = [];
  for (const part of splitTopLevel(type, "&")) {
    if (part.startsWith("{")) {
      members.push(...parseMembers(part.slice(1, matchBracket(part, 0))));
    } else if (part.startsWith("(")) {
      // `({ variant: "code"; … } | { variant: "diff"; … })` のような場合分け。同じ名前は型を | でつなぎ、片方にしか無いものは省略可にする
      const branches = splitTopLevel(part.slice(1, matchBracket(part, 0)), "|").map((branch) =>
        branch.startsWith("{") ? parseMembers(branch.slice(1, matchBracket(branch, 0))) : [],
      );
      for (const branch of branches) {
        for (const member of branch) {
          const same = members.find((other) => other.name === member.name);
          if (same) same.type = [...new Set(splitTopLevel(`${same.type} | ${member.type}`, "|"))].join(" | ");
          else
            members.push({
              ...member,
              required: branches.every((b) => b.some((m) => m.name === member.name && m.required)),
            });
        }
      }
    } else {
      bases.push(part);
    }
  }
  return { members, bases };
}

function parseSource(source: string): ParsedSource {
  // `import { Input as Base } from "@base-ui/react/input"` の Base は、読む人向けの名前にしておく
  const primitives = new Map(
    [...source.matchAll(/^import \{ (\w+) as (\w+) \} from "@base-ui\/react\/[\w-]+";$/gm)].map((match) => [
      match[2],
      match[1],
    ]),
  );
  const code = source.replace(/ComponentProps<typeof (\w+)>/g, (whole, name: string) => {
    const primitive = primitives.get(name);
    return primitive ? `BaseUI.${primitive}.Props` : whole;
  });
  const types = new Map<string, TypeShape>();
  const aliases = new Map<string, string>();
  const expand = (members: Member[]) =>
    members.map((member) => ({ ...member, type: expandConstants(member.type, code) }));
  for (const match of code.matchAll(/^(?:export )?interface (\w+)(?:<[^{]*?>)?(?:\s+extends\s+([^{]+?))?\s*\{/gm)) {
    const open = match.index + match[0].length - 1;
    const close = matchBracket(code, open);
    if (close === -1) continue;
    types.set(match[1], {
      members: expand(parseMembers(code.slice(open + 1, close))),
      bases: match[2] ? splitTopLevel(match[2], ",") : [],
    });
  }
  for (const match of code.matchAll(/^(?:export )?type (\w+)(?:<[^=]*?>)? =\s*/gm)) {
    const start = match.index + match[0].length;
    const body = code.slice(start, statementEnd(code, start));
    // 型の別名のうち、オブジェクトの形（と、その交差）は Props の候補。それ以外は、型の列で中身に置き換える
    if (!/^[\w\s.<>"',|&[\]()]*\{/.test(body) && !body.startsWith("{")) {
      aliases.set(match[1], expandConstants(body.replace(/\s+/g, " ").replace(/^\| /, ""), code));
      continue;
    }
    const shape = parseIntersection(body);
    types.set(match[1], { ...shape, members: expand(shape.members) });
  }

  return { types, aliases, code };
}

/** 型の列に出す形。短い別名（ControlSize・Tone など）は中身に置き換える。オブジェクトの型は、名前のまま別の表にする */
function displayType(source: ParsedSource, text: string): string {
  return text.replace(/\b[A-Z]\w*\b/g, (name) => {
    const alias = source.aliases.get(name);
    if (!alias || alias.length > 90) return name;
    if ([...alias.matchAll(/\b[A-Z]\w*\b/g)].some(([inner]) => source.types.has(inner))) return name;
    return alias === text || !/[|(]/.test(alias) || text === name ? alias : `(${alias})`;
  });
}

/** 型の参照（React.ComponentProps<"button"> など）を、読む人向けの渡し先の名前にする */
function passthroughName(base: string): string {
  const element = /ComponentProps(?:WithoutRef)?<"(\w+)">|HTMLAttributes<HTML(\w+)Element>/.exec(base);
  if (element) return `<${(element[1] ?? element[2]).toLowerCase()}> 要素`;
  const component = /ComponentProps<typeof (\w+)>/.exec(base);
  if (component) return component[1];
  const primitive = /^BaseUI\.((?:\w+\.)*\w+)\.Props$/.exec(base.replace(/^Omit<|,[\s\S]*$/g, ""));
  if (primitive) return `Base UI の ${primitive[1]}`;
  return "";
}

/** 1 つのコンポーネントの Props。型の参照をたどってメンバーを集め、既定値を引数の書き方から拾う */
function componentProps(source: ParsedSource, component: string): ComponentProps | null {
  const at = new RegExp(`^(?:export )?function ${component}\\b`, "m").exec(source.code);
  if (!at) return null;
  let open = at.index + at[0].length;
  // 型引数（<Row extends Record<string, X>>）は入れ子になるので、対応する括弧まで飛ばす
  if (source.code[open] === "<") open = matchBracket(source.code, open) + 1;
  const close = matchBracket(source.code, open);
  if (close === -1) return null;
  const params = source.code.slice(open + 1, close).trim();
  if (!params) return { component, rows: [], passthrough: "" };

  // 引数は `{ a, b = 1, ...rest }: 型` か `props: 型`
  let destructured = "";
  let type = "";
  if (params.startsWith("{")) {
    const end = matchBracket(params, 0);
    destructured = params.slice(1, end);
    type = params.slice(end + 1).replace(/^\s*:\s*/, "");
  } else {
    type = params.replace(/^\w+\s*:\s*/, "");
  }
  type = type.replace(/,\s*$/, "").trim();

  const fallbacks = new Map<string, string>();
  for (const part of splitTopLevel(destructured, ",")) {
    const withDefault = /^(?:"([^"]+)"|([\w$]+))(?:\s*:\s*[\w$]+)?\s*=\s*([\s\S]+)$/.exec(part);
    if (withDefault)
      fallbacks.set(withDefault[1] ?? withDefault[2], expandMessages(withDefault[3].replace(/\s+/g, " ")));
  }

  const members: Member[] = [];
  const passthrough: string[] = [];
  const seen = new Set<string>();
  const visit = (reference: string, omitted: readonly string[]) => {
    const name = /^(\w+)(?:<.*>)?$/.exec(reference)?.[1];
    const known = name ? source.types.get(name) : undefined;
    if (name && known) {
      if (seen.has(name)) return;
      seen.add(name);
      members.push(...known.members.filter((member) => !omitted.includes(member.name)));
      for (const base of known.bases) visit(base, omitted);
      return;
    }
    const omit = /^Omit<([\s\S]+)>$/.exec(reference);
    if (omit) {
      const [target, keys = ""] = splitTopLevel(omit[1], ",");
      return visit(target, [...omitted, ...[...keys.matchAll(/"([^"]+)"/g)].map((key) => key[1])]);
    }
    const target = passthroughName(reference);
    if (target && !passthrough.includes(target)) passthrough.push(target);
  };
  const { members: inline, bases } = parseIntersection(type);
  members.push(...inline.map((member) => ({ ...member, type: expandConstants(member.type, source.code) })));
  for (const base of bases) visit(base, []);

  const rows = members
    .filter((member, index) => members.findIndex((other) => other.name === member.name) === index)
    .map((member) => ({
      name: member.name,
      type: displayType(source, member.type),
      required: member.required,
      fallback: fallbacks.get(member.name) ?? "",
      description: member.description,
    }));
  return { component, rows, passthrough: passthrough.join("、") };
}

/** 関数をまとめた公開値（toast）の、呼び出し方の一覧 */
function functionTable(source: ParsedSource, name: string): ComponentProps | null {
  const at = new RegExp(`^export const ${name}(?::[^=]+)? = \\{`, "m").exec(source.code);
  if (!at) return null;
  const open = at.index + at[0].length - 1;
  const body = source.code.slice(open + 1, matchBracket(source.code, open));
  const rows = splitTopLevel(body, ",").flatMap((part) => {
    const match = /^(?:(\/\*\*[\s\S]*?\*\/)\s*)?(\w+):\s*\(/.exec(part);
    if (!match) return [];
    const from = match[0].length - 1;
    return [
      {
        name: `${name}.${match[2]}`,
        type: part.slice(from, matchBracket(part, from) + 1),
        required: false,
        fallback: "",
        description: match[1] ? cleanComment(match[1]) : "",
      },
    ];
  });
  return { component: name, rows, passthrough: "", isFunctions: true };
}

/** コンポーネントのページ 1 件ぶんの Props。entryId はソースのファイル名、components は表にするコンポーネントの名前 */
export async function loadProps(entryId: string, components: readonly string[]): Promise<ComponentProps[]> {
  const files = await Promise.all(
    Object.entries(SOURCES).map(async ([path, load]) => ({ path, parsed: parseSource(await load()) })),
  );
  // 同じ名前の型があるときは、そのページのファイルのものを使う
  const own = files.find((file) => file.path.endsWith(`/ui/${entryId}.tsx`))?.parsed;
  if (!own) return [];
  const all = [own, ...files.map((file) => file.parsed)];
  const types = new Map(all.toReversed().flatMap((parsed) => [...parsed.types]));
  const aliases = new Map(all.toReversed().flatMap((parsed) => [...parsed.aliases]));
  const tables = components.flatMap((component) => {
    // 関数は、ソースがコンポーネントのファイルとは別（lib/）にある
    const from = all.find((parsed) =>
      new RegExp(`^(?:export )?(?:function|const) ${component}\\b`, "m").test(parsed.code),
    );
    if (!from) return [];
    const source = { types, aliases, code: from.code };
    const table = componentProps(source, component) ?? functionTable(source, component);
    return table && (table.rows.length > 0 || table.passthrough) ? [table] : [];
  });
  return [...tables, ...referencedTypes({ types, aliases, code: own.code }, tables)];
}

/**
 * Props の型が参照している、同じファイルの型（`items` の 1 件の形など）を表にする。
 * Props の表の後ろに並べる（`TraceStep[]` とだけ書いても、渡す値の形が分からないため）
 */
function referencedTypes(source: ParsedSource, tables: readonly ComponentProps[]): ComponentProps[] {
  const found: ComponentProps[] = [];
  // AvatarGroup の AvatarProps[] のように、表のあるコンポーネントの Props は重ねて出さない
  const seen = new Set(tables.flatMap((table) => [table.component, `${table.component}Props`]));
  const queue = tables.flatMap((table) => table.rows.map((row) => row.type));
  for (let index = 0; index < queue.length; index += 1) {
    for (const [name] of queue[index].matchAll(/\b[A-Z]\w*\b/g)) {
      if (seen.has(name)) continue;
      seen.add(name);
      // 型の別名（MenuEntry = MenuAction | …）は、中で参照している型をたどる
      const alias = source.aliases.get(name);
      if (alias) queue.push(alias);
      const known = source.types.get(name);
      if (!known) continue;
      const rows = known.members.map((member) => ({
        ...member,
        type: displayType(source, member.type),
        fallback: "",
      }));
      if (rows.length === 0) continue;
      found.push({ component: name, rows, passthrough: "" });
      queue.push(...rows.map((row) => row.type));
    }
  }
  return found;
}
