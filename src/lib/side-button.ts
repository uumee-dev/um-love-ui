import { createContext, type ReactNode } from "react";

/**
 * 狭い場所で SidePanel を開くボタン。中に PageHeader があれば、そこに並べる。
 * SidePanel が自分で上に置くと、その画面だけタイトルが下がるため
 */
export const SideButtonContext = createContext<{
  button: ReactNode;
  /** 見出しが受け取ることを伝える。戻り値で取り消す */
  claim: () => () => void;
} | null>(null);
