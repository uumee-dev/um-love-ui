/*
 * コンポーネントの形を描いた図。一覧のタイルで、名前を読む前に形で見分けられるようにする。
 * エントリーを足したら、id と同じ名前の図も足す（無いと test/catalog.test.ts が失敗する）
 */
import type { ReactNode } from "react";
import { browse } from "./browse";
import { compare } from "./compare";
import { frame } from "./frame";
import { input } from "./input";
import { overlay } from "./overlay";

export const THUMBS: Record<string, () => ReactNode> = { ...frame, ...input, ...browse, ...overlay, ...compare };
