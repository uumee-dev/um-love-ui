/*
 * 設計の記録（*.design.md）の読み取りと検査。良いデザインかどうかは機械では分からないので、
 * 「考えないと書けないことが、書いてあるか」だけを確かめる
 */

export interface DesignRecord {
  /** 記録のファイル */
  path: string;
  /** この記録が受け持つ画面のファイル（記録からの相対） */
  screens: string[];
  sections: Map<string, string>;
}

export interface Problem {
  path: string;
  message: string;
}

const REASONS = ["機能の根拠", "デザインの根拠", "変える条件"] as const;

export const TEMPLATE = (screen: string) => `# 〈画面の名前〉

画面: ${screen}

〈…〉 をすべて書き換える。書き方は npx um-love-ui design。
確かめていないことを、事実のように書かない。分からないことは「未確認: 〈だれに何を聞くか〉」と書く。

## 使う人と場面

〈だれが、どんな状態で、1 日に何回使うか〉

## ここで決めること

〈画面を見て、何を決めるか。決めた後、次に何をするか〉

## 件数

- 0 件: 〈何を出すか〉
- ふつう: 〈何件か。どう見えるか〉
- 最大: 〈何件か。どう見えるか〉

## 比べた案

### 〈案の名前〉

- 組み立て: 〈主役と、並び方〉
- 良い所: 〈いちばん多い操作で、何が楽になるか〉
- 困る所: 〈だれが、いつ困るか〉
- 判定: 〈採用か見送り〉

### 〈組み立ての違う、別の案の名前〉

- 組み立て: 〈主役と、並び方〉
- 良い所: 〈〉
- 困る所: 〈〉
- 判定: 〈採用か見送り〉

## 決めたこと

### 主役

- 形: 〈何を、どこに、どの大きさで〉
- 機能の根拠: 〈だれの、どの操作が、どれだけ減るか〉
- デザインの根拠: 〈目がどこから入り、次にどこへ行くか。強弱、そろえ、間隔で説明する〉
- 変える条件: 〈何がどうなったら、別の形にするか〉

### 〈ほかの決めごと。並び順、詳しい中身の出し方、閉じ方、絞り込みの場所など〉

- 形: 〈〉
- 機能の根拠: 〈〉
- デザインの根拠: 〈〉
- 変える条件: 〈〉

## この題材だけの工夫

〈題材の名前を入れ替えると、成り立たなくなる所〉

## サンプルとの関係

〈サンプルと同じ所と、それがこの題材でも正しい理由。違う所〉

## 見て直したこと

〈実際に撮って見た幅と件数、気づいたこと、直したこと。まだなら「まだ見ていない」とだけ書く〉
`;

const SECTIONS = [...TEMPLATE("").matchAll(/^## (.+)$/gm)].map((match) => match[1]);

/** 見出し（level の数の #）ごとに分ける */
function split(text: string, level: number): Map<string, string> {
  const parts = text.split(new RegExp(`^${"#".repeat(level)} +(.+)$`, "m"));
  const found = new Map<string, string>();
  for (let index = 1; index < parts.length; index += 2) found.set(parts[index].trim(), parts[index + 1].trim());
  return found;
}

/** 「- 名前: 値」の行。値が次の行に続くときは、つなげる */
function fields(text: string): Map<string, string> {
  const found = new Map<string, string>();
  let last = "";
  for (const line of text.split("\n")) {
    const match = /^- ([^:：]+)[:：]\s*(.*)$/.exec(line);
    if (match) {
      last = match[1].trim();
      found.set(last, match[2].trim());
    } else if (last && line.trim()) found.set(last, `${found.get(last)}${line.trim()}`);
  }
  return found;
}

export function parseRecord(path: string, text: string): DesignRecord {
  const line = /^画面[:：](.+)$/m.exec(text)?.[1] ?? "";
  return {
    path,
    screens: line
      .split(/[,、]/)
      .map((name) => name.trim())
      .filter(Boolean),
    sections: split(text, 2),
  };
}

/** どの画面にも言えてしまう語。数や相手を書かずに、これだけで済ませた根拠を見つける */
const VAGUE =
  /一般的|よくある|定番|標準的|慣れ|使いやす|見やす|(?:分|わ)かりやす|モダン|シンプル|直感的|スッキリ|すっきり|きれい|おしゃれ|統一感|サンプル/;
const isVague = (text: string) => VAGUE.test(text) && !/[0-9０-９]/.test(text);
/** 考えずに書ける長さ。日本語の 1 文は、ふつうこれより長い */
const SHORT = 14;
const flat = (text: string) => text.replace(/[\s、。,.]/g, "");

/** 正直に「まだ」と書いた所。失敗にはせず、残っていることとして知らせる（失敗にすると、作り話で埋められる） */
const OPEN = /未確認|まだ見ていない/;
export const findOpen = (record: DesignRecord): string[] =>
  [...record.sections].flatMap(([name, text]) =>
    text
      .split("\n")
      .filter((line) => OPEN.test(line))
      .map((line) => `「${name}」: ${line.replace(/^- /, "").trim()}`),
  );

/** 1 つの記録を確かめる。closes は、開いて閉じる面を使っているか */
export function checkRecord(record: DesignRecord, { closes }: { closes: boolean }): string[] {
  const problems: string[] = [];
  const { sections } = record;
  const isOpen = (text: string) => OPEN.test(text);
  if (record.screens.length === 0) problems.push("「画面:」に、受け持つファイルが書かれていません");
  for (const name of SECTIONS) {
    // サンプルとの関係は、似ているときだけ必ず要る（呼ぶ側で確かめる）
    if (name === "サンプルとの関係") continue;
    const text = sections.get(name);
    if (!text) problems.push(`「${name}」がありません`);
    else if (text.includes("〈")) problems.push(`「${name}」に、書き換えていない 〈…〉 が残っています`);
    else if (!text.includes("### ") && !isOpen(text) && flat(text).length < SHORT)
      problems.push(`「${name}」が短すぎます`);
  }

  const counts = fields(sections.get("件数") ?? "");
  for (const name of ["0 件", "ふつう", "最大"]) {
    const text = counts.get(name);
    if (!text) problems.push(`「件数」に「${name}」がありません`);
    else if (name !== "0 件" && !isOpen(text) && !/[0-9０-９]/.test(text))
      problems.push(`「件数」の「${name}」に、数がありません`);
  }

  const plans = [...split(sections.get("比べた案") ?? "", 3)].map(([name, text]) => ({
    name,
    ...asPlan(fields(text)),
  }));
  if (plans.length < 2) problems.push("「比べた案」が 2 つ以上ありません");
  if (plans.length > 0 && plans.filter((plan) => plan.isChosen).length !== 1)
    problems.push("「比べた案」の「判定: 採用」は、1 つだけにします");
  for (const plan of plans) {
    if (!plan.shape || !plan.good || !plan.bad)
      problems.push(`案「${plan.name}」に、組み立て・良い所・困る所のどれかがありません`);
  }
  if (plans.length > 1 && new Set(plans.map((plan) => flat(plan.shape))).size < plans.length)
    problems.push("「比べた案」に、組み立てが同じものがあります。主役か、見せる数か、並びの軸を変えます");

  const decisions = split(sections.get("決めたこと") ?? "", 3);
  if (decisions.size < 2) problems.push("「決めたこと」が 2 つ以上ありません");
  if (![...decisions.keys()].some((name) => name.includes("主役")))
    problems.push("「決めたこと」に「主役」がありません");
  if (closes && ![...decisions].some(([name, text]) => /閉じ|開き方|出し方/.test(name) || /閉じ/.test(text)))
    problems.push("開いて閉じる面を使っていますが、「決めたこと」に、開き方と閉じ方がありません");
  for (const [name, text] of decisions) {
    const found = fields(text);
    if (!found.get("形")) problems.push(`「${name}」に「形」がありません`);
    for (const reason of REASONS) {
      const value = found.get(reason);
      if (!value) problems.push(`「${name}」に「${reason}」がありません`);
      else if (flat(value).length < SHORT) problems.push(`「${name}」の「${reason}」が短すぎます: ${value}`);
      else if (isVague(value))
        problems.push(
          `「${name}」の「${reason}」は、どの画面にも言えます。だれが、何を、どれだけ、まで書きます: ${value}`,
        );
    }
  }

  const looked = sections.get("見て直したこと") ?? "";
  if (looked && !isOpen(looked) && !/[0-9]{3,}/.test(looked))
    problems.push("「見て直したこと」に、撮った幅（390 など）がありません");
  return problems;
}

const asPlan = (found: Map<string, string>) => ({
  shape: found.get("組み立て") ?? "",
  good: found.get("良い所") ?? "",
  bad: found.get("困る所") ?? "",
  isChosen: found.get("判定")?.startsWith("採用") ?? false,
});

/** 同じ文の根拠を、別の決めごとや別の画面に使い回していないか */
export function findReused(records: readonly DesignRecord[]): Problem[] {
  const seen = new Map<string, string>();
  const problems: Problem[] = [];
  for (const record of records)
    for (const [name, text] of split(record.sections.get("決めたこと") ?? "", 3))
      for (const [field, value] of fields(text)) {
        if (!(REASONS as readonly string[]).includes(field) || flat(value).length < SHORT) continue;
        const at = `${record.path} の「${name}」`;
        const before = seen.get(flat(value));
        if (before)
          problems.push({
            path: record.path,
            message: `「${name}」の「${field}」が、${before}と同じ文です。この画面の理由を書きます`,
          });
        else seen.set(flat(value), at);
      }
  return problems;
}
