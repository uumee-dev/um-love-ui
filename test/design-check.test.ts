import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkDesign } from "../src/cli/check";
import { en } from "../src/cli/en";
import { ja } from "../src/cli/ja";
import samples from "../src/cli/samples.json";
import { nearest, usedParts } from "../src/cli/shape";

const SCREEN = `import { ListItem, PageHeader } from "@uumee/um-love-ui";
export const Loan = () => <><PageHeader title="貸出" /><ListItem title="本" /></>;`;
const COPIED = `import { DataTable, DetailPane, ListDetail, ListToolbar, SidePanel } from "@uumee/um-love-ui";
export const Loan = () => <SidePanel panel={<ListToolbar />}><ListDetail list={<DataTable />}><DetailPane /></ListDetail></SidePanel>;`;
const RECORD = `# 本を渡す

画面: Loan.tsx

## 使う人と場面

窓口の職員が、列を待たせながら 1 日に 80 回使う。

## ここで決めること

どの棚の、どの本を渡すか。渡したら次の人に移る。

## 件数

- 0 件: 予約がないことを伝える
- ふつう: 1 人に 2 冊
- 最大: 1 人に 10 冊

## 比べた案

### 番号を入れて 1 人を出す

- 組み立て: 主役は入力欄と、その人の本
- 良い所: 番号を入れるだけで本が出る
- 困る所: 番号を忘れた人は名前で引く
- 判定: 採用

### 全員を並べて選ぶ

- 組み立て: 主役は 180 件の表
- 良い所: 全体が見える
- 困る所: 1 人ごとに探す
- 判定: 見送り

## 決めたこと

### 主役

- 形: 棚の番号を大きく出す
- 機能の根拠: 職員は番号を覚えて棚まで歩くので、1 回で読めないと戻ることになる
- デザインの根拠: 番号だけを太く大きくし、題名は小さくして、目が最初に番号へ入るようにする
- 変える条件: 本を機械が運ぶようになったら、棚の番号は要らない

### 渡した後

- 形: 入力欄に戻る
- 機能の根拠: 次の人がすぐ前に立つので、押す回数を 0 回にする
- デザインの根拠: 入力欄の位置を動かさず、渡した結果はその下に 1 行で残す
- 変える条件: 1 日の人数が数人なら、結果を大きく出してよい

## この題材だけの工夫

棚の並びの順に本を出し、歩く道を 1 本にする。

## 見て直したこと

1280 と 390 で、2 冊と 10 冊を撮って見た。番号が折れたので幅を広げた。
`;

let folder = "";
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "um-love-ui-design-"));
});
afterEach(() => rmSync(folder, { recursive: true }));

const messages = (screen: string, record?: string) => {
  writeFileSync(join(folder, "Loan.tsx"), screen);
  if (record !== undefined) writeFileSync(join(folder, "Loan.design.md"), record);
  return checkDesign(folder, samples).problems.map((problem) => problem.message);
};

describe("設計の検査", () => {
  it("根拠のそろった記録は通る", () => expect(messages(SCREEN, RECORD)).toEqual([]));

  it("記録のない画面を見つける", () => expect(messages(SCREEN).join()).toContain("設計の記録がありません"));

  it("ひな形のままでは通らない", () =>
    expect(messages(SCREEN, ja.record.template("Loan.tsx")).join()).toContain("書き換えていない"));

  it("どの画面にも言える根拠を断る", () => {
    const record = RECORD.replace(/機能の根拠: 職員は.*/, "機能の根拠: 一般的な並びで、とても見やすく使いやすいから");
    expect(messages(SCREEN, record).join()).toContain("どの画面にも言えます");
  });

  it("デザインの根拠がない決めごとを見つける", () =>
    expect(messages(SCREEN, RECORD.replace(/- デザインの根拠: 番号だけ.*\n/, "")).join()).toContain(
      "「主役」に「デザインの根拠」がありません",
    ));

  it("案が 1 つしかないものを見つける", () =>
    expect(messages(SCREEN, RECORD.replace(/### 全員を並べて[\s\S]*?(?=## 決めたこと)/, "")).join()).toContain(
      "2 つ以上",
    ));

  it("根拠の使い回しを見つける", () => {
    const text = /デザインの根拠: (番号だけ.*)/.exec(RECORD)?.[1] ?? "";
    expect(messages(SCREEN, RECORD.replace(/デザインの根拠: 入力欄.*/, `デザインの根拠: ${text}`)).join()).toContain(
      "同じ文です",
    );
  });

  it("サンプルと同じ組み立ては、理由がなければ通さない", () => {
    const record = RECORD.replace("### 渡した後", "### 閉じ方と、渡した後");
    expect(messages(COPIED, record).join()).toContain("問い合わせの一覧と 1 件");
    const told = `${record}\n## サンプルとの関係\n\n職員が期限と棚の 2 つの条件を組み合わせて探し、開いた後も次の候補を見続けるので、180 件の表と条件を並べる形が要る。\n`;
    expect(messages(COPIED, told)).toEqual([]);
  });

  it("開いて閉じる面があるのに、閉じ方を決めていないものを見つける", () =>
    expect(messages(COPIED, RECORD).join()).toContain("開き方と閉じ方がありません"));

  it("まだ確かめていないことは、失敗にせず知らせる", () => {
    const record = RECORD.replace(/1280 と 390 で、.*/, "まだ見ていない");
    expect(messages(SCREEN, record)).toEqual([]);
    expect(checkDesign(folder, samples).open).toHaveLength(1);
  });
});

describe("組み立ての読み取り", () => {
  it("別名と型だけの import を見分ける", () =>
    expect([
      ...usedParts('import { type Tone, DataTable as Table, ListItem } from "@uumee/um-love-ui"; <Table rows={[]} />'),
    ]).toEqual(["DataTable"]));

  it("部品が 2 つ重なるだけでは、写しとしない", () =>
    expect(nearest(["DataTable", "ListToolbar"], samples)).toBeNull());
});

const ENGLISH = `# Handing over books

Screen: Loan.tsx

## Who uses it, and when

Desk staff use it 80 times a day while people wait in line.

## What they decide here

Which book to hand over and from which shelf. Then they move on to the next person.

## How many

- None: say that there is no reservation
- Typical: 2 books per person
- Most: 10 books per person

## Ideas compared

### Type a number and show one person

- Layout: the focus is the input and that person’s books
- Good: typing the number is enough
- Bad: people who forgot their number are looked up by name
- Verdict: Chosen

### List everyone and pick

- Layout: the focus is a table of 180 rows
- Good: everything is visible
- Bad: staff search again for each person
- Verdict: Dropped

## Decisions

### Focus

- Shape: the shelf number, large
- Functional reason: staff memorize the number and walk to the shelf, so a misread number
  means a second trip
- Visual reason: only the number is bold and large, and the title is small, so the eye lands on the number first
- When to change it: once a machine carries the books, the shelf number is no longer needed

### After handing over

- Shape: back to the input
- Functional reason: the next person is already at the desk, so the number of clicks in between is 0
- Visual reason: the input stays where it was, and the result is left below it as a single line
- When to change it: with only a few people a day, the result can be shown large

## Only for this subject

Books appear in shelf order, so staff walk a single route.

## Looked at and fixed

Took screenshots at 1280 and 390 with 2 and 10 books. The number wrapped, so it got more room.
`;

describe("英語の設計の記録", () => {
  it("英語で書いた記録も、同じように検査する", () => {
    expect(messages(SCREEN, ENGLISH)).toEqual([]);
    expect(messages(SCREEN, en.record.template("Loan.tsx")).join()).toContain("書き換えていない");
    expect(messages(COPIED, ENGLISH).join()).toContain("「Decisions」に、開き方と閉じ方がありません");
    const vague = ENGLISH.replace(
      /Functional reason: the next.*/,
      "Functional reason: it is intuitive and easy to use for everyone who comes here",
    );
    expect(messages(SCREEN, vague).join()).toContain("どの画面にも言えます");
    const unseen = ENGLISH.replace(/Took screenshots.*/, "Not looked at yet");
    expect(messages(SCREEN, unseen)).toEqual([]);
    expect(checkDesign(folder, samples).open).toHaveLength(1);
  });

  it("--lang en では、日本語の記録についても英語で知らせる", () => {
    messages(COPIED, RECORD.replace(/- デザインの根拠: 番号だけ.*\n/, ""));
    const found = checkDesign(folder, samples, en).problems.map(({ message }) => message);
    expect(found).toContain("“主役” has no “デザインの根拠”");
    expect(found.join()).toContain("The ticket list and one ticket");
  });

  it("ひな形の見出しと項目が、日本語版と同じ数だけあり、検査が探す名前がすべてある", () => {
    const heads = (text: string) =>
      text
        .split("\n")
        .map((line) => /^(#+|- )/.exec(line)?.[1])
        .filter(Boolean);
    expect(heads(en.record.template(""))).toEqual(heads(ja.record.template("")));
    for (const { record } of [ja, en]) {
      const text = record.template("");
      const { counts, plans, decisions, looked, relation, focus, reasons } = record;
      for (const name of [counts, plans, decisions, looked, relation]) expect(text).toContain(`\n## ${name}\n`);
      for (const name of [
        record.zero,
        record.typical,
        record.most,
        record.layout,
        record.good,
        record.bad,
        record.verdict,
        record.shape,
        ...reasons,
      ])
        expect(text).toContain(`\n- ${name}: `);
      expect(text).toContain(`### ${focus}\n`);
    }
  });
});
