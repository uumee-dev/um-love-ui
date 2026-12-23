# セキュリティ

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
