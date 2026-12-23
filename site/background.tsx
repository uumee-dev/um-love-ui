import { SceneBackground } from "@uumee/um-love-ui";
import { type ComponentProps, createContext, useContext } from "react";
import { blurIn, type SceneName, shapeIn } from "./scenes";

/** サイトの背景の設定。端末に保存する */
export interface BackgroundSettings {
  /** 敷かないときは none */
  pattern: SceneName | "none";
  /** null は、まだ決めていない。図形ごとの既定の形を使う。決めた形は、図形を替えても残す */
  shape: string | null;
  /** null はテーマの色 */
  color: string | null;
  scale: number;
  speed: number;
  strength: number;
  /** null は、まだ決めていない。図形ごとの既定のぼかしを使う。決めた値は、図形を替えても残す */
  blur: number | null;
}

/** 灯りは輪郭を持たないので、面のふちや区切りの線と混ざらない */
export const DEFAULT_BACKGROUND: BackgroundSettings = {
  pattern: "lights",
  shape: null,
  color: null,
  scale: 1,
  speed: 1,
  strength: 0.4,
  blur: null,
};

/** 設定から、SceneBackground に渡す props を作る。敷かないときは null */
export function backgroundProps({ pattern, shape, color, blur, ...rest }: BackgroundSettings) {
  if (pattern === "none") return null;
  const used = shapeIn(pattern, shape);
  // solids の mixed は「指定しない」のこと。違う形を組み合わせる
  return {
    pattern,
    shape: used === "mixed" ? undefined : used,
    blur: blurIn(pattern, blur),
    color: color ?? undefined,
    ...rest,
  } as ComponentProps<typeof SceneBackground>;
}

interface BackgroundValue {
  background: BackgroundSettings;
  setBackground: (next: BackgroundSettings) => void;
}

export const BackgroundContext = createContext<BackgroundValue | null>(null);

export function useBackground() {
  const value = useContext(BackgroundContext);
  if (!value) throw new Error("BackgroundContext の外で useBackground を呼んでいる");
  return value;
}
