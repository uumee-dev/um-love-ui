import type { ReactNode } from "react";
import type { Locale } from "../../locale/dictionaries";
import { LocaleContext } from "../../locale/use-messages";

interface LocaleProviderProps {
  /** ボタンの名前・エラー・単位など、コンポーネントが自分で出す文と、日付と数の書き方の言語です */
  locale: Locale;
  /** この言語で出す範囲 */
  children: ReactNode;
}

/** コンポーネントが自分で出す文の言語を決めます。包まないときは日本語です。props で渡した文は、いつもそのまま出ます */
export function LocaleProvider({ locale, children }: LocaleProviderProps) {
  return <LocaleContext value={locale}>{children}</LocaleContext>;
}
