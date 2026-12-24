/** コマンドの文と、設計の記録の書き方（日本語）。形はここで決まり、en.ts に足りないものがあると型検査で失敗する */

const REASONS = ["機能の根拠", "デザインの根拠", "変える条件"];

/** 設計の記録（*.design.md）の見出し・項目の名前と、書いた文の見分け方 */
const record = {
  /** 受け持つ画面のファイルを書く行 */
  screens: "画面",
  /** 書き換える所の印。始まりの括弧 */
  hole: "〈",
  counts: "件数",
  zero: "0 件",
  typical: "ふつう",
  most: "最大",
  plans: "比べた案",
  layout: "組み立て",
  good: "良い所",
  bad: "困る所",
  verdict: "判定",
  chosen: "採用",
  decisions: "決めたこと",
  focus: "主役",
  shape: "形",
  reasons: REASONS,
  relation: "サンプルとの関係",
  looked: "見て直したこと",
  /** 次の行に続く文をつなぐ文字 */
  joiner: "",
  /** 考えずに書ける長さ。日本語の 1 文は、ふつうこれより長い */
  short: 14,
  /** サンプルと同じ組み立てが正しい理由を書くのに要る長さ */
  relationLength: 40,
  /** 正直に「まだ」と書いた所 */
  open: /未確認|まだ見ていない/,
  /** どの画面にも言えてしまう語 */
  vague:
    /一般的|よくある|定番|標準的|慣れ|使いやす|見やす|(?:分|わ)かりやす|モダン|シンプル|直感的|スッキリ|すっきり|きれい|おしゃれ|統一感|サンプル/,
  /** 開き方・閉じ方を決めた項目の、名前と文 */
  closing: { name: /閉じ|開き方|出し方/, text: /閉じ/ },
  template: (screen: string) => `# 〈画面の名前〉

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
`,
};

/** 検査で見つけたことの文。見出しや項目の名前は、記録の言語のものを受け取る */
const problems = {
  open: (section: string, line: string) => `「${section}」: ${line}`,
  noScreens: (field: string) => `「${field}:」に、受け持つファイルが書かれていません`,
  screenNotFound: (field: string, screen: string) => `「${field}:」の ${screen} がありません`,
  missing: (name: string) => `「${name}」がありません`,
  holeLeft: (name: string) => `「${name}」に、書き換えていない 〈…〉 が残っています`,
  tooShort: (name: string) => `「${name}」が短すぎます`,
  missingIn: (name: string, field: string) => `「${name}」に「${field}」がありません`,
  noNumber: (name: string, field: string) => `「${name}」の「${field}」に、数がありません`,
  needTwo: (name: string) => `「${name}」が 2 つ以上ありません`,
  oneChosen: (name: string, verdict: string, chosen: string) =>
    `「${name}」の「${verdict}: ${chosen}」は、1 つだけにします`,
  planGap: (plan: string, fields: readonly string[]) => `案「${plan}」に、${fields.join("・")}のどれかがありません`,
  samePlans: (name: string) => `「${name}」に、組み立てが同じものがあります。主役か、見せる数か、並びの軸を変えます`,
  noClosing: (name: string) => `開いて閉じる面を使っていますが、「${name}」に、開き方と閉じ方がありません`,
  shortReason: (name: string, reason: string, value: string) => `「${name}」の「${reason}」が短すぎます: ${value}`,
  vagueReason: (name: string, reason: string, value: string) =>
    `「${name}」の「${reason}」は、どの画面にも言えます。だれが、何を、どれだけ、まで書きます: ${value}`,
  noWidth: (name: string) => `「${name}」に、撮った幅（390 など）がありません`,
  reused: (name: string, reason: string, path: string, before: string) =>
    `「${name}」の「${reason}」が、${path} の「${before}」と同じ文です。この画面の理由を書きます`,
  copied: (sample: string, parts: readonly string[], relation: string) =>
    `組み立てが、サンプル「${sample}」とほぼ同じです（${parts.join("・")}）。この題材から組み直すか、「${relation}」に、使う人・決めること・件数のどれが同じで、だからこの組み立てが正しいと言える理由を書きます`,
  noRecord: (path: string, field: string) =>
    `設計の記録がありません。npx um-love-ui design new ${path} で作るか、同じ画面の記録の「${field}:」に足します`,
};

export const ja = {
  record,
  problems,
  guide: "docs/design.md",
  parts: "dist/parts.md",
  help: `使い方:
  um-love-ui design                 画面の決め方を出す（画面を書く前に読む）
  um-love-ui design parts           コンポーネントの使い分けを出す
  um-love-ui design new <画面.tsx>  設計の記録を作る
  um-love-ui design check [フォルダ] 設計の記録と、サンプルの写しを確かめる（省くと src）

For English, add --lang en to any command.`,
  notFound: (path: string) => `${path} がありません`,
  exists: (path: string) => `${path} は、すでにあります`,
  created: (path: string) => `${path} を作りました。先に書いてから、画面を書きます`,
  openTitle: "まだ確かめていないこと（失敗にはしません。確かめるか、頼んだ人に聞いて、報告にも書きます）",
  failed: (count: number) => `${count} 件の問題があります。決め方は npx um-love-ui design で読めます`,
  passed: (screens: number, records: number) =>
    `画面のファイル ${screens} 個に、設計の記録 ${records} 件がそろっています（良いデザインかどうかは、画面を見て決めます）`,
};

export type Words = typeof ja;
