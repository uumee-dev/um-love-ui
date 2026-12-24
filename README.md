# um-love-ui

日本語 | [English](https://github.com/uumee-dev/um-love-ui/blob/main/README.en.md)

探す、比べる、入力する、確かめる。アプリの画面を組み立てる、React 19 向けの UI コンポーネントライブラリです。

- 画面の枠とナビゲーション: ヘッダー、ナビ、補助のパネル、一覧と詳細、分割、タブ、パンくず、どこからでも開く検索。ナビは、小さい画面では細い帯、スマホでは下の並びになり、どの幅でも隠れません。本体の後ろに、図形がゆっくり動く背景（`SceneBackground`）を敷けます
- 操作とフォーム: ボタン、メニュー、テキスト、数、日付、選択、タグ、ファイル、その場の編集
- 探す・まとめて扱う: 絞り込みと並び順のツールバー、表、まとめての操作、ページ送り、保存した見え方
- 読む・比べる: 数値、棒の比較、コード、差分、文の中の指摘、入力から出力までの流れ図
- やり取りと記録: 問い合わせやコメント、社内メモ、変更の記録、送る欄、履歴、長いログ
- 画像とメディア: カード、拡大、版や候補の見比べ、切り抜き
- 知らせる・待つ、重ねる・確かめる: 通知、進み具合、処理の一覧、ダイアログ、承認と差し戻し、保存していない変更

どのコンポーネントも、選択肢の渡し方（`options`）と名前の付け方（`label`・`description`・`error`）が同じです。

- コンポーネントが自分で出す文は、日本語と英語（`LocaleProvider`）
- カラーテーマ 4 つ（夜・紺・桜・墨）と、ライト / ダーク
- スタイルはビルド済みの CSS で配布するため、利用側に Tailwind CSS の設定は不要です

[ドキュメントとデモ](https://love-ui.uumee.dev)

## インストール

1. パッケージを追加します。React 19 が必要です。

   ```sh
   npm install @uumee/um-love-ui
   ```

2. エントリーポイントで、フォントとスタイルを読み込み、アプリ全体をプロバイダーで包みます。

   ```tsx
   import "@uumee/um-love-ui/fonts.css";
   import "@uumee/um-love-ui/styles.css";
   import { applyCachedTheme, ThemeProvider, ToastProvider } from "@uumee/um-love-ui";

   // 前回選んだテーマを、描画の前に適用する
   applyCachedTheme();

   createRoot(root).render(
     <ThemeProvider>
       <ToastProvider>
         <App />
       </ToastProvider>
     </ThemeProvider>,
   );
   ```

### Tailwind CSS を使うアプリ

アプリも Tailwind CSS 4 を使うときは、`@uumee/um-love-ui/styles.css` を読み込まず、アプリの CSS で `@uumee/um-love-ui/tailwind.css` を読み込みます。ビルド済みの CSS を並べると、同じ名前のクラスが重なって表示が壊れるためです。

```css
@import "tailwindcss";
@import "@uumee/um-love-ui/tailwind.css";
```

`--background`・`--card`・`--primary` などの変数は um-love-ui が決めます。アプリの CSS では、同じ名前を上書きせず、足りない名前だけを足してください。

## 言語

コンポーネントが自分で出す文（ボタンの名前、エラー、単位、読み上げ）と、日付と数の書き方は、日本語と英語から選べます。何もしなければ日本語です。英語にするときは、アプリの入口で、ほかのプロバイダーの外側を包みます。

```tsx
import { LocaleProvider } from "@uumee/um-love-ui";

<LocaleProvider locale={isEnglish ? "en" : "ja"}>
  <ThemeProvider>
    <ToastProvider>
      <App />
    </ToastProvider>
  </ThemeProvider>
</LocaleProvider>;
```

- props で渡した文（`label`・`placeholder` など）は、いつもそのまま出ます。アプリの文は、アプリで切り替えます
- 件数の単位（`unit`）は、文字のほかに `{ one: "file", other: "files" }` でも渡せます。件数に合わせて選びます
- 英語の `noun`（まとまりの呼び方）は、小文字の単数形（`"folder"`）で渡します。`actionName`（操作の呼び方）は動詞（`"Delete"`）で渡します
- いまの言語は `useLocale()`、カラーテーマの名前は `themesIn(locale)` で受け取ります（`THEMES` は日本語です）
- 入力の形式が違うときの文など、ブラウザが出す文は、ブラウザの言語になります
- `<html lang>` は変えません。アプリで言語に合わせてください

## 画面を作る前に

サンプルの組み立てを写すと、別の題材には合わない画面になります。um-love-ui は、画面の決め方と、その検査を一緒に配ります。

```sh
npx um-love-ui design                    # 画面の決め方を読む
npx um-love-ui design parts              # コンポーネントの使い分けを読む
npx um-love-ui design new src/Loan.tsx   # 設計の記録を作る（使う人、件数、比べた案、決めたことの根拠）
npx um-love-ui design check src          # 記録の抜け、根拠のない決めごと、サンプルの写しを見つける
```

英語で出すときは、どのコマンドにも `--lang en` を付けます。設計の記録は、日本語と英語のどちらで書いても検査できます。

`um-love-ui design check src` を、アプリの検査に加えてください。画面を AI に書かせるときは、アプリの `CLAUDE.md` や `AGENTS.md` に、次の 1 行も加えます。

```md
画面を作る・直すときは、先に `npx um-love-ui design` を読み、設計の記録を書いてから始める。
```

## 不具合・提案・脆弱性

不具合と提案は [Issue](https://github.com/uumee-dev/um-love-ui/issues) へ。脆弱性は、[SECURITY.md](https://github.com/uumee-dev/um-love-ui/blob/main/SECURITY.md) の手順で、公開せずに送ってください。プルリクエストは受け付けていません。

## ライセンス

[MIT](https://github.com/uumee-dev/um-love-ui/blob/main/LICENSE)
