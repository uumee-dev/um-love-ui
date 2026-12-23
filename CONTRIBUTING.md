# 不具合の報告と提案

[Issue](https://github.com/uumee-dev/um-love-ui/issues) に書いてください。日本語でも英語でもかまいません。

プルリクエストは受け付けていません。直したいところがあるときも、Issue で教えてください。[MIT](./LICENSE) なので、フォークして自由に変えて使えます。

脆弱性は Issue に書かず、[SECURITY.md](./SECURITY.md) の手順で送ってください。

## 手元で動かす

[mise](https://mise.jdx.dev/) を入れると、Node.js と Bun が決まった版でそろいます。

```sh
mise run setup
mise run dev     # ドキュメントのサイト（http://localhost:4611/）
mise run check   # lint・型・単体テスト・デモの有無
mise run package # ビルドし、固めたパッケージを空のアプリに入れて確かめる
```
