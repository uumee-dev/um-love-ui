# セキュリティ

English version below.

## 脆弱性を見つけたとき

公開の Issue には書かず、GitHub の [Report a vulnerability](https://github.com/uumee-dev/um-love-ui/security/advisories/new) から送ってください。内容は、修正を公開するまで外に出ません。

次のことが分かると、早く確かめられます。

- 使っている版と、関係するコンポーネント
- 起きることと、再現する手順やコード

## 直す版

最新の版だけを直します。

## 使うときの注意

- `href`・`src` などに渡した値は、そのまま要素に渡ります。利用者が入力した URL は、`https:` で始まることなどを、アプリで確かめてから渡してください
- `ThemeProvider`・`AppFrame`・`useStoredState` などは、設定を `localStorage` に平文で残します。秘密の値は渡さないでください
- コンポーネントは、外のサーバーと通信しません

---

# Security

## If you find a vulnerability

Don’t write it in a public issue. Send it with [Report a vulnerability](https://github.com/uumee-dev/um-love-ui/security/advisories/new) on GitHub. It stays private until a fix is released.

These details help us confirm it quickly.

- The version you use, and the components involved
- What happens, and the steps or code to reproduce it

## Supported versions

Only the latest version is fixed.

## Things to watch for

- Values you pass to `href`, `src` and similar props go straight to the element. Before you pass a URL that someone typed, check in your app that it starts with `https:`, for example
- `ThemeProvider`, `AppFrame`, `useStoredState` and others keep settings in `localStorage` as plain text. Don’t pass them secrets
- Components don’t communicate with external servers
