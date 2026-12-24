/*
 * 設計の記録（*.design.md）の読み取りと検査。良いデザインかどうかは機械では分からないので、
 * 「考えないと書けないことが、書いてあるか」だけを確かめる
 */
import { en } from "./en";
import { ja, type Words } from "./ja";

export interface DesignRecord {
  /** 記録のファイル */
  path: string;
  /** この記録が受け持つ画面のファイル（記録からの相対） */
  screens: string[];
  sections: Map<string, string>;
  format: Format;
}

export interface Problem {
  path: string;
  message: string;
}

/** 記録の書き方。見出しと項目の名前で見分けるので、1 つのフォルダに両方があってよい */
type Format = Words["record"];
const FORMATS: Record<"ja" | "en", Format> = { ja: ja.record, en: en.record };
const sectionsOf = (format: Format) => [...format.template("").matchAll(/^## (.+)$/gm)].map((match) => match[1]);

/** 記録がどの言語で書かれているか。見出しが多く一致するほう。どちらでもなければ日本語 */
function formatOf(text: string): Format {
  const lines = new Set(text.split("\n").map((line) => line.trim()));
  const hits = (format: Format) =>
    sectionsOf(format).filter((name) => lines.has(`## ${name}`)).length + (screensOf(format, text) ? 1 : 0);
  return hits(FORMATS.en) > hits(FORMATS.ja) ? FORMATS.en : FORMATS.ja;
}
const screensOf = (format: Format, text: string) => new RegExp(`^${format.screens}[:：](.+)$`, "m").exec(text)?.[1];

/** 見出し（level の数の #）ごとに分ける */
function split(text: string, level: number): Map<string, string> {
  const parts = text.split(new RegExp(`^${"#".repeat(level)} +(.+)$`, "m"));
  const found = new Map<string, string>();
  for (let index = 1; index < parts.length; index += 2) found.set(parts[index].trim(), parts[index + 1].trim());
  return found;
}

/** 「- 名前: 値」の行。値が次の行に続くときは、つなげる */
function fields(text: string, joiner: string): Map<string, string> {
  const found = new Map<string, string>();
  let last = "";
  for (const line of text.split("\n")) {
    const match = /^- ([^:：]+)[:：]\s*(.*)$/.exec(line);
    if (match) {
      last = match[1].trim();
      found.set(last, match[2].trim());
    } else if (last && line.trim()) found.set(last, `${found.get(last)}${joiner}${line.trim()}`);
  }
  return found;
}

export function parseRecord(path: string, text: string): DesignRecord {
  const format = formatOf(text);
  const line = screensOf(format, text) ?? "";
  return {
    path,
    format,
    screens: line
      .split(/[,、]/)
      .map((name) => name.trim())
      .filter(Boolean),
    sections: split(text, 2),
  };
}

/** どの画面にも言えてしまう語だけで済ませ、数や相手を書いていない根拠を見つける */
const isVague = (format: Format, text: string) => format.vague.test(text) && !/[0-9０-９]/.test(text);
const flat = (text: string) => text.replace(/[\s、。,.]/g, "");

/** 正直に「まだ」と書いた所。失敗にはせず、残っていることとして知らせる（失敗にすると、作り話で埋められる） */
export const findOpen = (record: DesignRecord, say: Words["problems"]): string[] =>
  [...record.sections].flatMap(([name, text]) =>
    text
      .split("\n")
      .filter((line) => record.format.open.test(line))
      .map((line) => say.open(name, line.replace(/^- /, "").trim())),
  );

/** 似たサンプルがあるときに、同じ組み立てが正しい理由を書いているか */
export function explainsRelation({ sections, format }: DesignRecord): boolean {
  const told = sections.get(format.relation) ?? "";
  return !told.includes(format.hole) && told.replace(/\s/g, "").length >= format.relationLength;
}

/** 1 つの記録を確かめる。closes は、開いて閉じる面を使っているか */
export function checkRecord(
  record: DesignRecord,
  { closes, say }: { closes: boolean; say: Words["problems"] },
): string[] {
  const problems: string[] = [];
  const { sections, format } = record;
  const isOpen = (text: string) => format.open.test(text);
  if (record.screens.length === 0) problems.push(say.noScreens(format.screens));
  for (const name of sectionsOf(format)) {
    // サンプルとの関係は、似ているときだけ必ず要る（呼ぶ側で確かめる）
    if (name === format.relation) continue;
    const text = sections.get(name);
    if (!text) problems.push(say.missing(name));
    else if (text.includes(format.hole)) problems.push(say.holeLeft(name));
    else if (!text.includes("### ") && !isOpen(text) && flat(text).length < format.short)
      problems.push(say.tooShort(name));
  }

  const counts = fields(sections.get(format.counts) ?? "", format.joiner);
  for (const name of [format.zero, format.typical, format.most]) {
    const text = counts.get(name);
    if (!text) problems.push(say.missingIn(format.counts, name));
    else if (name !== format.zero && !isOpen(text) && !/[0-9０-９]/.test(text))
      problems.push(say.noNumber(format.counts, name));
  }

  const plans = [...split(sections.get(format.plans) ?? "", 3)].map(([name, text]) => ({
    name,
    ...asPlan(format, fields(text, format.joiner)),
  }));
  if (plans.length < 2) problems.push(say.needTwo(format.plans));
  if (plans.length > 0 && plans.filter((plan) => plan.isChosen).length !== 1)
    problems.push(say.oneChosen(format.plans, format.verdict, format.chosen));
  for (const plan of plans) {
    if (!plan.layout || !plan.good || !plan.bad)
      problems.push(say.planGap(plan.name, [format.layout, format.good, format.bad]));
  }
  if (plans.length > 1 && new Set(plans.map((plan) => flat(plan.layout))).size < plans.length)
    problems.push(say.samePlans(format.plans));

  const decisions = split(sections.get(format.decisions) ?? "", 3);
  if (decisions.size < 2) problems.push(say.needTwo(format.decisions));
  if (![...decisions.keys()].some((name) => name.includes(format.focus)))
    problems.push(say.missingIn(format.decisions, format.focus));
  if (
    closes &&
    ![...decisions].some(([name, text]) => format.closing.name.test(name) || format.closing.text.test(text))
  )
    problems.push(say.noClosing(format.decisions));
  for (const [name, text] of decisions) {
    const found = fields(text, format.joiner);
    if (!found.get(format.shape)) problems.push(say.missingIn(name, format.shape));
    for (const reason of format.reasons) {
      const value = found.get(reason);
      if (!value) problems.push(say.missingIn(name, reason));
      else if (flat(value).length < format.short) problems.push(say.shortReason(name, reason, value));
      else if (isVague(format, value)) problems.push(say.vagueReason(name, reason, value));
    }
  }

  const looked = sections.get(format.looked) ?? "";
  if (looked && !isOpen(looked) && !/[0-9]{3,}/.test(looked)) problems.push(say.noWidth(format.looked));
  return problems;
}

const asPlan = (format: Format, found: Map<string, string>) => ({
  layout: found.get(format.layout) ?? "",
  good: found.get(format.good) ?? "",
  bad: found.get(format.bad) ?? "",
  isChosen: found.get(format.verdict)?.toLowerCase().startsWith(format.chosen.toLowerCase()) ?? false,
});

/** 同じ文の根拠を、別の決めごとや別の画面に使い回していないか */
export function findReused(records: readonly DesignRecord[], say: Words["problems"]): Problem[] {
  const seen = new Map<string, { path: string; name: string }>();
  const problems: Problem[] = [];
  for (const { path, sections, format } of records)
    for (const [name, text] of split(sections.get(format.decisions) ?? "", 3))
      for (const [field, value] of fields(text, format.joiner)) {
        if (!format.reasons.includes(field) || flat(value).length < format.short) continue;
        const before = seen.get(flat(value));
        if (before) problems.push({ path, message: say.reused(name, field, before.path, before.name) });
        else seen.set(flat(value), { path, name });
      }
  return problems;
}
