import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkDesign } from "../src/cli/check";
import { TEMPLATE } from "../src/cli/record";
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
    expect(messages(SCREEN, TEMPLATE("Loan.tsx")).join()).toContain("書き換えていない"));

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
