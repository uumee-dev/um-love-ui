import { cloneElement, type ReactElement, type ReactNode } from "react";

/**
 * render の要素の中身を、コンポーネントが組み立てた中身にする。要素に書いた中身が残ると、
 * アイコンや行の組み立てが上書きされて消える
 */
export const withChildren = (render: ReactElement<Record<string, unknown>>, children: ReactNode) =>
  cloneElement(render, { children });
