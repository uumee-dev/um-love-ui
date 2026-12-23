import { en } from "./en";
import { ja, type Messages } from "./ja";

export const DICTIONARIES = { ja, en } satisfies Record<string, Messages>;

/** コンポーネントが自分で出す文の言語 */
export type Locale = keyof typeof DICTIONARIES;
