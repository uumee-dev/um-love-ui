# um-love-ui で画面を書く AI へ

English version below.

1. 画面を書く前に、`docs/design.md` を最後まで読む（`npx um-love-ui design` でも出る）。
2. `npx um-love-ui design new <画面.tsx>` で設計の記録を作り、使う人・決めること・件数・比べた案・根拠を書いてから、コードを書く。
3. 部品は `npx um-love-ui design parts` の使い分けで選ぶ。
4. サイトのサンプルとデモのコードは、部品の書き方を知るために読む。**画面の組み立てと仕組みは写さない。** 同じ形が正しいと言えるときは、理由を記録に書く。
5. 終わったら `npx um-love-ui design check src` を通し、画面を撮って見る。確かめていないことは、記録にも報告にも「まだ」と書く。

# For AI that writes screens with um-love-ui

1. Before you write a screen, read `docs/design.en.md` to the end (`npx um-love-ui design --lang en` shows it too).
2. Create a design record with `npx um-love-ui design new <Screen.tsx> --lang en`. Write who uses the screen, what they decide, how many items there are, the ideas you compared and your reasons. Then write the code.
3. Choose components from `npx um-love-ui design parts --lang en`, which says when to use each one.
4. Read the samples and demo code on the site to learn how to write the components. **Don’t copy the layout or the way a screen works.** If you can say the same shape is right, write the reason in the record.
5. When you finish, run `npx um-love-ui design check src --lang en`, take screenshots and look at them. For anything you haven’t confirmed, write “Unconfirmed” or “Not looked at yet”, both in the record and in your report.
