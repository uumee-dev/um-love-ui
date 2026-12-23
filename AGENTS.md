# um-love-ui で画面を書く AI へ

1. 画面を書く前に、`docs/design.md` を最後まで読む（`npx um-love-ui design` でも出る）。
2. `npx um-love-ui design new <画面.tsx>` で設計の記録を作り、使う人・決めること・件数・比べた案・根拠を書いてから、コードを書く。
3. 部品は `npx um-love-ui design parts` の使い分けで選ぶ。
4. サイトのサンプルとデモのコードは、部品の書き方を知るために読む。**画面の組み立てと仕組みは写さない。** 同じ形が正しいと言えるときは、理由を記録に書く。
5. 終わったら `npx um-love-ui design check src` を通し、画面を撮って見る。確かめていないことは、記録にも報告にも「まだ」と書く。
