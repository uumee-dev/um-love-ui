/** 日本語入力の変換中か。変換を確定する Enter で送らないようにする（keyCode 229 は、isComposing が付かないブラウザ向け） */
export const isImeComposing = (e: { readonly isComposing: boolean; readonly keyCode?: number }) =>
  e.isComposing || e.keyCode === 229;
