import type { ReactNode } from "react";
import type { FileKey } from "./source";

/** コンポーネントのページ 1 件 */
export interface CatalogEntry {
  /** URL に出す名前。コンポーネントのファイル名（Props の表を、同じ名前のソースから作る） */
  id: string;
  /** 見出しに出す名前。一緒に使うものは「・」で並べる */
  name: string;
  /** 何をするコンポーネントか（1 文。50 字まで） */
  summary: string;
  /** 使い分けと決まり。1 件に 1 つのことだけを書く */
  points?: string[];
  /** デモのファイル（catalog/<file>.tsx） */
  file: FileKey;
}

/** エントリーの id → デモ。Hooks を使えるよう、コンポーネントとして書く */
export type DemoMap = Record<string, () => ReactNode>;
