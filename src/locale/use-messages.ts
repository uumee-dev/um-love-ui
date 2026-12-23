import { createContext, use } from "react";
import { DICTIONARIES, type Locale } from "./dictionaries";
import type { Messages } from "./ja";

export const LocaleContext = createContext<Locale>("ja");

/** LocaleProvider で決めた言語を返します。包んでいないときは "ja" です */
export const useLocale = (): Locale => use(LocaleContext);

/**
 * いまの言語の文言。use() だけで読むので、引数の既定値にも書ける（label = useMessages().copyButton.label）。
 * 既定値は渡されなかったときだけ評価されるが、use() は条件の中で呼んでよい
 */
export const useMessages = (): Messages => DICTIONARIES[use(LocaleContext)];

/** いまの言語の、数の書き方（1,234） */
export function useNumberFormat() {
  const { tag } = useMessages();
  return (value: number) => value.toLocaleString(tag);
}
