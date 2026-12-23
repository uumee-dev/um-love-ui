import { DICTIONARIES, type Locale } from "../locale/dictionaries";

const IDS = ["yoru", "kon", "sakura", "sumi"] as const;
export type ThemeId = (typeof IDS)[number];

/** カラーテーマの一覧（id と、選ぶ画面に出す名前と説明）を、指定した言語で返します。値は styles/tokens.css の [data-theme="…"] */
export const themesIn = (locale: Locale) => IDS.map((id) => ({ id, ...DICTIONARIES[locale].themes[id] }));

/** カラーテーマの一覧（日本語） */
export const THEMES = themesIn("ja");

/** 外観モード。system は OS の設定に従う */
export type ThemeMode = "dark" | "light" | "system";

export interface ThemeSettings {
  theme: ThemeId;
  mode: ThemeMode;
}

/** 既定はダーク。画像を見せる画面が中心で、暗い地のほうが画像が見やすい */
export const DEFAULT_THEME: ThemeSettings = { theme: "yoru", mode: "dark" };

const MODES: readonly ThemeMode[] = ["dark", "light", "system"];

/** 保存した文字列を読む。壊れている・知らない値のときは fallback を使う */
export function parseTheme(raw: string | null, fallback: ThemeSettings = DEFAULT_THEME): ThemeSettings {
  try {
    const value: unknown = JSON.parse(raw ?? "null");
    if (typeof value !== "object" || value === null) return fallback;
    const { theme, mode } = value as Partial<ThemeSettings>;
    return {
      theme: IDS.includes(theme as ThemeId) ? (theme as ThemeId) : fallback.theme,
      mode: MODES.includes(mode as ThemeMode) ? (mode as ThemeMode) : fallback.mode,
    };
  } catch {
    return fallback;
  }
}
