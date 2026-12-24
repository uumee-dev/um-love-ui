# 不具合の報告と提案

English version below.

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

---

# Reporting bugs and suggesting ideas

Please open an [issue](https://github.com/uumee-dev/um-love-ui/issues), in English or Japanese.

Pull requests are not accepted. If you’d like something fixed, tell us in an issue. The license is [MIT](./LICENSE), so you are free to fork and change it.

Don’t report vulnerabilities in an issue. Follow [SECURITY.md](./SECURITY.md) instead.

## Running it on your computer

Install [mise](https://mise.jdx.dev/) to get the right versions of Node.js and Bun.

```sh
mise run setup
mise run dev     # The documentation site (http://localhost:4611/, English at /en/)
mise run check   # Linting, types, unit tests, and whether every component has a demo
mise run package # Build, then install the packed package into an empty app to check it
```
