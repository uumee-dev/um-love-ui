# 開発に参加する

不具合の報告と提案は、[Issue](https://github.com/uumee-dev/um-love-ui/issues) に書いてください。大きな変更は、作る前に Issue で相談してください。

## 準備

[mise](https://mise.jdx.dev/) を入れると、Node.js と Bun が決まった版でそろいます。

```sh
mise run setup
mise run dev     # ドキュメントのサイト（http://localhost:4611/）
```

## プルリクエストの前に

```sh
mise run fix     # 整形と、自動で直せるところ
mise run check   # lint・型・単体テスト・デモの有無
mise run package # ビルドし、固めたパッケージを空のアプリに入れて確かめる
```

書き方の決まりは [CLAUDE.md](./CLAUDE.md) にあります。コンポーネントを足したときは、デモも足してください。

送ってもらったコードは、このリポジトリと同じ [MIT](./LICENSE) で公開します。
