import {
  AnnotatedText,
  type Annotation,
  Button,
  CodeBlock,
  countTextDiff,
  Disclosure,
  FlowDiagram,
  type FlowStages,
  Markdown,
  TextDiff,
} from "@uumee/um-love-ui";
import { useState } from "react";
import { DemoRow } from "./Demo";
import type { DemoMap } from "./types";

function ImportFlowDemo() {
  const [step, setStep] = useState<string | null>("check");
  return (
    <DemoRow label="データの取り込み" note="処理や入力をクリックすると、つながる線だけが残ります。" column>
      <FlowDiagram
        headings={{ inputs: "読む", outputs: "書く" }}
        value={step}
        onValueChange={setStep}
        inputs={[
          { id: "csv", label: "注文の CSV", tone: "sky", meta: "1,204 行" },
          { id: "master", label: "商品の台帳", tone: "violet", meta: "312 件" },
          { id: "stock", label: "在庫の表", tone: "amber", empty: true },
        ]}
        steps={[
          { id: "read", title: "読み込み", meta: "1.2 秒", inputs: ["csv"] },
          {
            id: "check",
            title: "照合",
            description: "商品コードを台帳と突き合わせる",
            meta: "3.4 秒",
            inputs: ["csv", "master"],
            outputs: ["errors"],
          },
          { id: "write", title: "登録", status: "running", inputs: ["master"], outputs: ["orders"] },
        ]}
        outputs={[
          { id: "orders", label: "注文データ", tone: "emerald", meta: "1,190 件" },
          { id: "errors", label: "不一致の一覧", tone: "orange", meta: "14 件" },
        ]}
      />
    </DemoRow>
  );
}

const ROUTE: FlowStages = [
  { id: "apply", title: "申請", description: "佐藤", meta: "12/21" },
  [
    { id: "lead", title: "課長の承認", description: "鈴木", meta: "12/22" },
    { id: "account", title: "経理の確認", description: "高橋", status: "waiting" },
  ],
  [
    { id: "head", title: "部長の承認", when: "10 万円以上の場合", description: "田中", status: "waiting" },
    { id: "auto", title: "自動で承認", when: "10 万円未満の場合", status: "skipped" },
  ],
  { id: "pay", title: "振り込み", status: "waiting" },
];

function RouteFlowDemo() {
  return (
    <DemoRow label="承認の経路" note="配列にまとめると同じ段になります。when を付けると分岐です。" column>
      <FlowDiagram headings={{ steps: "経路" }} statusLabels={{ done: "承認", waiting: "未処理" }} steps={ROUTE} />
    </DemoRow>
  );
}

function AutomationFlowDemo() {
  return (
    <DemoRow label="自動化の定義" note="失敗と、実行しなかった処理も同じ図に残ります。" column>
      <FlowDiagram
        headings={{ inputs: "トリガー", steps: "アクション", outputs: "反映先" }}
        inputs={[{ id: "mail", label: "問い合わせの受信", tone: "sky" }]}
        steps={[
          { id: "assign", title: "担当を決める", inputs: ["mail"], outputs: ["ticket"] },
          [
            {
              id: "reply",
              title: "受付の返信",
              when: "営業時間内の場合",
              status: "failed",
              inputs: ["mail"],
              outputs: ["sent"],
            },
            { id: "notify", title: "当番への通知", when: "時間外の場合", status: "skipped" },
          ],
        ]}
        outputs={[
          { id: "ticket", label: "案件の台帳", tone: "emerald" },
          { id: "sent", label: "送信の記録", tone: "orange", empty: true },
        ]}
      />
    </DemoRow>
  );
}

function FlowPage() {
  return (
    <>
      <ImportFlowDemo />
      <RouteFlowDemo />
      <AutomationFlowDemo />
    </>
  );
}

const DRAFT =
  "1 月 10 日の午前中は、設備の点険を行ないます。点検の間はエレベーターが使えません。荷物の搬入がある方は、前日迄にお知らせ下さい。";

function ProofreadDemo() {
  const [text, setText] = useState(DRAFT);
  const fixes = [
    { quote: "点険", to: "点検", category: "typo", note: "漢字が違います" },
    { quote: "行ないます", to: "行います", category: "style", note: "送りがなをそろえます" },
    { quote: "迄", to: "まで", category: "style", note: "かなで書きます" },
    { quote: "下さい", to: "ください", category: "style", note: "補助動詞はかなで書きます" },
  ];
  const annotations: Annotation[] = fixes
    .filter((fix) => text.includes(fix.quote))
    .map((fix) => ({
      quote: fix.quote,
      category: fix.category,
      note: fix.note,
      action: (
        <Button size="sm" onClick={() => setText((now) => now.replace(fix.quote, fix.to))}>
          直す
        </Button>
      ),
    }));
  // ほかの指摘と範囲が重なる指摘
  if (text.includes("荷物の搬入"))
    annotations.push({
      quote: text.slice(text.indexOf("荷物の搬入")),
      category: "fact",
      note: "受け付ける時刻も書くか確かめます",
    });
  return (
    <DemoRow label="校正の指摘" note="重なる指摘は、下線が重なります。指摘の下の操作で直せます。" column>
      <AnnotatedText
        text={text}
        annotations={annotations}
        categories={[
          { id: "typo", label: "誤字", tone: "danger" },
          { id: "style", label: "表記", tone: "warning" },
          { id: "fact", label: "要確認", tone: "sky" },
        ]}
      />
      <div>
        <Button variant="ghost" size="sm" disabled={text === DRAFT} onClick={() => setText(DRAFT)}>
          元の文に戻す
        </Button>
      </div>
    </DemoRow>
  );
}

function PrivacyDemo() {
  return (
    <DemoRow label="個人情報の検出" note="文の中に、隠す必要がある所を示します。" column>
      <AnnotatedText
        text={"担当の中村様（nakamura@example.com、090-0000-0000）から、返金の依頼がありました。"}
        annotations={[
          { quote: "中村様", category: "name" },
          { quote: "nakamura@example.com", category: "contact", note: "公開する前に伏せます" },
          { quote: "090-0000-0000", category: "contact", note: "公開する前に伏せます" },
        ]}
        categories={[
          { id: "name", label: "氏名", tone: "violet" },
          { id: "contact", label: "連絡先", tone: "danger" },
        ]}
      />
    </DemoRow>
  );
}

function SourceRangeDemo() {
  return (
    <DemoRow label="出どころの割合" note='summary="share" は、文字数の割合を出します。' column>
      <AnnotatedText
        summary="share"
        label="引用元"
        text={
          "事業者は、申込みの内容を書面で交付しなければならない。ただし、相手方の承諾があるときは、電子の方法で提供できる。社内では、承諾を申込書の欄で確認する。"
        }
        annotations={[
          { quote: "事業者は、申込みの内容を書面で交付しなければならない。", category: "law" },
          { quote: "ただし、相手方の承諾があるときは、電子の方法で提供できる。", category: "rule" },
          { quote: "社内では、承諾を申込書の欄で確認する。", category: "note" },
        ]}
        categories={[
          { id: "law", label: "法律", tone: "sky" },
          { id: "rule", label: "施行令", tone: "emerald" },
          { id: "note", label: "社内の運用", tone: "amber" },
        ]}
      />
    </DemoRow>
  );
}

function AnnotatedPage() {
  return (
    <>
      <ProofreadDemo />
      <PrivacyDemo />
      <SourceRangeDemo />
    </>
  );
}

const BEFORE =
  'name = "photos"\nevery = "1d"\nkeep = 30\ncompress = true\nnotify = "app"\nregion = "tokyo"\nlimit = "20MB"\nsource = "camera"\nformat = "original"\nexclude = ["tmp"]';
const AFTER =
  'name = "photos"\nevery = "6h"\nkeep = 30\ncompress = true\nnotify = "app"\nregion = "tokyo"\nlimit = "20MB"\nsource = "camera"\nformat = "original"\nexclude = ["tmp", "cache"]\nretry = 3';

function TextDiffDemo() {
  return (
    <>
      <DemoRow label="設定の違い" note="変わっていない長い所は、たたまれます。" column>
        <TextDiff title="backup.toml" before={BEFORE} after={AFTER} />
      </DemoRow>
      <DemoRow label="文面の違い" note="行の中で変わった語に印が付きます。" column>
        <TextDiff title="料金の案内" before="月額 1,000 円（税込）です。" after="月額 1,200 円（税込）です。" />
        <TextDiff title="利用規約" before="変更はありません。" after="変更はありません。" />
      </DemoRow>
      <DemoRow label="いくつもの違いを並べる" note="Disclosure の中では、title を省きます。" column>
        {[
          { name: "backup.toml", before: BEFORE, after: AFTER },
          { name: "料金の案内", before: "月額 1,000 円（税込）です。", after: "月額 1,200 円（税込）です。" },
        ].map(({ name, before, after }) => {
          const { added, removed } = countTextDiff(before, after);
          return (
            <Disclosure key={name} size="sm" title={name} note={`+${added} −${removed}`}>
              <TextDiff before={before} after={after} />
            </Disclosure>
          );
        })}
      </DemoRow>
    </>
  );
}

const REPORT = `## 調べた結果

\`settings.json\` の**上限が低い**ため、書き出しが途中で止まっていました。

- 上限を 200 から 500 に上げる
- 止まった分は[書き出しの画面](https://example.com)からやり直す

| 書き出し | 前 | 後 |
| --- | --- | --- |
| 写真 | 200 枚で停止 | 428 枚 |
| 文書 | 35 件 | 35 件 |

### 残っていること

- [x] 設定の変更
- [ ] 利用者への連絡

\`\`\`json
{ "limit": 500 }
\`\`\`

> 次の書き出しから反映します。`;

function MarkdownDemo() {
  return (
    <>
      <DemoRow label="長い文" onPanel column>
        <Markdown>{REPORT}</Markdown>
      </DemoRow>
      <DemoRow label="短い文" note="sm は、記録の途中に挟みます。" onPanel column>
        <Markdown size="sm">{"確かめたのは `photos/` の中だけです。"}</Markdown>
      </DemoRow>
    </>
  );
}

function CodeBlockDemo() {
  return (
    <>
      <DemoRow label="コマンド" column>
        <CodeBlock title="ターミナル">{"mise run build\nmise run check"}</CodeBlock>
      </DemoRow>
      <DemoRow label="見出しなし" note="title と note を省くと、コピーのボタンだけを重ねます。" column>
        <CodeBlock lineNumbers={false}>mise run start</CodeBlock>
      </DemoRow>
      <DemoRow label="長い行を折り返す" note="行番号は lineNumbers で消せます。" column>
        <CodeBlock title="webhook の本文" note="送る前" wrap lineNumbers={false}>
          {'{ "event": "ticket.updated", "id": "A-1044", "changes": { "status": ["open", "done"] } }'}
        </CodeBlock>
      </DemoRow>
    </>
  );
}

export const demos: DemoMap = {
  "flow-diagram": FlowPage,
  "annotated-text": AnnotatedPage,
  "text-diff": TextDiffDemo,
  "code-block": CodeBlockDemo,
  markdown: MarkdownDemo,
};
