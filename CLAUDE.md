# um-love-ui の開発ルール

どのアプリの画面にも使う、汎用の UI ライブラリ。会話アプリ専用にしない（説明・デモ・名前・並び順を、人物や会話を前提に書かない）。コンポーネントはすべて自分で書く（ほかのライブラリやアプリのコードを写さない）。土台は、見た目を持たない Base UI だけ。React 19・TypeScript 7・Vite 8・Tailwind CSS 4・Base UI・bun・mise。

## コマンド

`mise tasks` で一覧。変更した後は必ず `mise run check`。Claude のシェルで bun が PATH に無いときは `mise exec -- bun …`。サイトは `mise run dev`（http://localhost:4611/ 。`src/` を直に読む）。

## 場所

- `src/components/ui/`: コンポーネント。1 ファイル = サイトの 1 ページ
- `src/lib/`: 一緒に使う Hooks と関数（選択肢の型 `Option`・台詞の解析・流れ図の配置・文の差分など）
- `src/theme/`: カラーテーマ
- `src/locale/`: コンポーネントが自分で出す文の辞書（`ja.ts`・`en.ts`）と、それを読む Hooks
- `src/styles/`: `tokens.css`（値）・`shape.css`（共通の形）・`theme.css`（Tailwind の設定と下地）・`global.css`（ビルド済み CSS の入口）・`tailwind.css`（Tailwind を使うアプリの入口）・`fonts.css`（書体。別に配る）
- `src/index.ts`: 公開する入口
- `site/`: ドキュメントのサイト。`catalog/`（デモと一覧 `entries.ts`）・`pages/`・`sample/`（`night/` は夜の店をさがすアプリで、サンプルのページの先頭に出す。店の絵は `art.ts` が SVG で描く。`library/` は写真と素材の管理で、ホームにも埋め込む手本。`chat/` はチャットと物語の場面を使う例）・`art/`（SVG で描いた写真と人物）・`english/`（英語版の辞書）・`en/index.html`（英語版の入口）
- `test/`: 純粋な関数・全テーマのコントラスト・一覧とデモの対応・日本語版と英語版の対応
- `tools/`: lint の規則と検査、英語版を作る処理

## コンポーネントの分け方

- 一覧は `site/catalog/entries.ts` の順（画面の枠・アクション・入力・一覧と検索・データ表示とフィードバック・オーバーレイ・画像、最後に `isSpecial` の AI の処理・チャット・物語の場面）。どの画面でも使うものを先に置く
- 名前は役目で付ける。会話の相手や登場人物を前提にした名前は、`isSpecial` の分野だけに使う（`Avatar`・`ListItem`・`MediaCard` は、人にも物にも使う）

## 使い方の決まり（props）

どのコンポーネントも、同じ役目には同じ名前と形を使う。足すときも、この表に合わせる。

| 役目 | props |
| --- | --- |
| 選ぶもの | `options`（`Option`: `value`・`label`・`description`・`icon`・`meta`・`group`・`disabled`）と `value`・`defaultValue`・`onValueChange` |
| 入力の名前・説明・エラー | `label`・`description`・`error`・`optional`（`FieldTexts`）。入力が自分で受け取る。`PanelRow` の中では、行の名前が入力の名前になるので省く |
| 開くもの | `trigger`・`title`・`description`・`children`・`actions`（関数で渡すと、閉じる操作を受け取れる） |
| 大きさ | `size` の `sm`・`md`・`lg` |
| 色 | 人・機能・分類は `Tone`、状態は `StatusTone`（`success`・`warning`・`danger`・`info`） |

- 1 つのコンポーネントで完結させる。Trigger や Popup のような部分を公開しない
- 入力は、選んだものを黙って消さない（Base UI は、候補を閉じた後の Esc で選択をすべて外すので、`Combobox` と `TagInput` で止めている）

## 見た目の決まり

値と理由は `tokens.css`、形は `shape.css` のコメントが正。

- 画像で見分けるもの（写真・商品・表紙・人など）は、画像を大きく見せ、文字は、読める濃さの幕だけを敷いて重ねる（`MediaCard`）
- 画像の上に置くもの（`Scene` と、その中の `DialogueWindow`・`ChoiceItem`・`SceneStatus`）は、外がライトでも必ずダークの色にする（`data-scene`）。単体で置いても読めるように、部分ごとに付ける
- 色は意味から来る。機能・分類・人のそれぞれに 1 色（`tone`）を決め、どの画面でも同じ色を使う。どの分類でもない選択は `tone="primary"`（テーマに従う）
- カラーテーマが替えるのは `--hue`・`--tint`・`--primary-h`・`--primary-c` の 4 つだけ。明るさはテーマごとに変えない（読みやすさが変わるため）
- 選んでいるもの・オンのもの・進んでいるものには、灯りがともる（色と、にじむ光）。ポインターを乗せただけのものは、塗りだけ
- 1 つの印は 1 つの役目: 光る縁（`tone-lit`・画像の上では `tone-lit-glass`）は「いま選んでいる 1 件」、丸い灯り（`lamp`・`lamp-on`）は「オンとオフ」、先の光る線（`gauge`・`gauge-fill`）は「量と進み」、点線は「なかった・動かなかった」、塗りのボタンは「その画面でいちばん大事な操作」（1 画面に 1 つ。カードを並べるときの操作は `outline`）、枠の線は「押せる」（`Button` の `outline` と、押せる `Badge`。読むだけの `Badge` は塗りだけで、枠を付けない）
- 決める前に、結果を見せる: 選択肢には変わる値（`effects`）、ゲージには選んだ後の値（`next`）、画像の候補にはいまの画像との見比べ
- 読んでいる所を動かさない: 台詞の長さや候補の数が変わっても高さを変えない。応答が伸びても、上へ戻って読んでいる人の位置は動かさない
- 狭い幅は、画面ではなく置いた場所の幅で決める（`@container`）。例外は `AppFrame`（アプリに 1 つだけ置く枠）
- `--primary` は塗り、`--primary-ink` は文字に使う。状態は色だけで伝えず、文字かアイコンを添える

## モーションの決まり

- 時間とカーブはトークンだけを使う（`--duration-fast`: 反応、`base`: 出現、`slow`: 移動、`scene`: 場面の入れ替え、`loop`: 処理中）。`transition-all` は使わない
- 動きは操作の結果にだけ付ける。最初の表示では動かさない。繰り返す動きは、処理中・再生中・続きがある印だけ
- 例外は背景（`SceneBackground`）だけ。処理中でなくても、ゆっくり動き続けてよい。見えていない間と「動きを減らす」設定では止める。背景は背景だけを受け持ち、アプリのデータや操作と結び付ける props は足さない。既定は、輪郭を持たない遠くの灯り（`lights`）。ほかの図形はぼかして敷く（輪郭が線に見えると、面のふち・区切りの線・選択の光と見分けられない）
- 「動きを減らす」設定では止める（`theme.css` の 1 か所。`SceneBackground` は自分で止める）

## 書き方の決まり

- Tailwind・`cn()`・`@base-ui/react` は `src/components/ui/` の中だけ。`site/` は `@uumee/um-love-ui` から import し、CSS Modules とトークンで書く（利用側と同じ書き方になっているかを確かめるため）
- `src/` の中の import は相対パス。コンポーネントは `function Name({ … }: Props)` の形（Props の表をソースから作るため）
- コンポーネントを足したら: `src/index.ts`・`site/catalog/<分野>.tsx` のデモ・`site/catalog/entries.ts`。どれかが欠けると `mise run check` が失敗する
- API の呼び出し・アプリの i18n・アプリ固有の型は持ち込まず、値と操作を props で受ける
- `any` は使わない。文書とコメントは日本語。理由はコードのコメントに 1〜2 行で書く

## 文言の決まり（日本語と英語）

コンポーネントが自分で出す文は、`src/locale/ja.ts` と `en.ts` に置く。`src/` に日本語を直に書くと、lint（`ui-policy/no-japanese-text`）で失敗する。コメント・正規表現・`new Error()`・CLI（`src/cli/`）は対象外（CLI の文は `src/cli/ja.ts` と `en.ts`）。

- 辞書の節は、コンポーネントのファイルごとに分ける。形は `ja.ts` で決まり、`en.ts` に足りないキーがあると型検査で失敗する
- 引数の既定値は `label = useMessages().copyButton.label` と書く（渡された文が優先され、Props の表にも日本語の既定値が出る）。中で使う文は、先頭で `const words = useMessages();` として読む。コールバックの中で `useMessages()` を呼ばない
- 数や名前の入る文は、1 文ずつ関数にする。語をコンポーネントの中でつながない（語順・空白・記号が言語で違うため）
- 件数の単位の props は `Unit` 型にし、`unitFor(unit, count)` で形を選ぶ。計量の単位（`Stat`・`Slider`・`NumberInput`）は文字のまま
- `src/lib/` の、React の外の関数は、文言を引数で受け取る（既定は `ja`）
- 日付と数の書き方は `useMessages().tag` と `useNumberFormat()` に従う

## サイトと文書の英語版

`/` が日本語、`/en/` が英語。ソースは日本語の 1 本だけで、ビルドのときに `tools/english.ts` が文を英語に置き換える。デモの「コードを表示」と Props の説明も英語になる。

- 日本語の文を足す・変えるときは、`site/english/` の同じ場所の JSON も直す（`site/pages/HomePage.tsx` → `site/english/pages/HomePage.json`。`src/` の JSDoc は `site/english/props.json`）。キーは日本語の原文。足りない文と使わなくなった文は、`mise run check` が知らせる
- テンプレートリテラルは、式ごと書く（`"${count} 件"` → `"${count} items"`）。語順や単数と複数を変えてよい
- 単位は `{ "one": "file", "other": "files" }` と書ける（props が `Unit` 型のとき）
- 英語で違う値にしたい言語の指定（`"ja-JP"` など）も、辞書に書けば置き換わる。サイトの言語は `site/locale.ts` の `LOCALE` で読む
- Props の説明の英語に `'` を使わない（`’` にする）。表を作るときに、引用符の始まりと読まれる
- サンプルの画面の画像は、英語版の `site/public/samples/en/` も撮り直す
- SNS に貼ったときの画像（`site/public/og.png` と `en/og.png`）は、ダークのホーム画面を 1200 × 630 で撮ったもの。ホームの見出しや見た目を変えたら、両方を撮り直す（バージョン番号は隠す）
- 文書も両方を直す: `README.md` と `README.en.md`、`docs/design.md` と `docs/design.en.md`（組み立てが違うと、テストが失敗する）。`AGENTS.md`・`CONTRIBUTING.md`・`SECURITY.md` は、1 つのファイルの下半分が英語
- `um-love-ui design` の文と、設計の記録の見出しは `src/cli/ja.ts` と `en.ts`。`--lang en` で英語になる。指定がなければ日本語で、端末の言語は見ない
- 夜の店の絵の看板は、街の絵の一部なので日本語のまま（`tools/english.ts` の `AS_IS`）

## 文言

- 一般に使われている語で書く（コンポーネント・デモ・サンプル・クリック・カラーテーマ）。独自の和語に言い換えない。「ゲーム」と書かない
- props の JSDoc はサイトにそのまま出るので「です・ます」。キー操作の案内は書かない
- 「・」は列挙にだけ使う
- デモの題材は、写真・ファイル・メンバー・設定のような、どのアプリにもあるものにする。会話や物語を題材にするのは、「チャット」と「物語の場面」のページだけ
- デモの人物は架空の大人にし、`site/art/` の SVG を使う。実在のアプリの会話・画像・データを持ち込まない

## 配り方

- npm の `@uumee/um-love-ui`。利用側は、同じ名前で import する（`um-love-ui` の別名で入れているアプリも、そのまま動く）
- 出し方: `version` を上げて main に入れ、`v` を付けた同じ番号のタグを押す。`release.yml` が検査して npm の公開待ちに置くので、npm の画面で承認する。同じ番号は出し直せない
- サイトは、main に入ると `site.yml` が https://love-ui.uumee.dev に出す。外のサーバーの画像・スクリプト・書体は、`firebase.json` の Content-Security-Policy で止まる
- ワークフローの Action は、コミットの番号で固定する（更新は Dependabot が送る）
- PR は Claude が読んでコメントする（`claude-review.yml`）。見ることは、そのファイルの `prompt` に書く
