import { createContext, type ReactNode, useCallback, useContext, useLayoutEffect, useMemo, useState } from "react";
import { useMediaQuery } from "../lib/use-media-query";
import { DEFAULT_THEME, parseTheme, type ThemeSettings } from "./themes";

const DEFAULT_KEY = "um-love-ui:theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

function readStored(key: string, fallback: ThemeSettings) {
  try {
    return parseTheme(localStorage.getItem(key), fallback);
  } catch {
    return fallback;
  }
}

function applyTheme({ theme, mode }: ThemeSettings, systemDark: boolean) {
  const root = document.documentElement;
  root.setAttribute("data-theme-switching", "");
  root.dataset.theme = theme;
  root.classList.toggle("dark", mode === "dark" || (mode === "system" && systemDark));
  // 色を確定させてから、移り変わりを戻す
  void getComputedStyle(root).backgroundColor;
  requestAnimationFrame(() => root.removeAttribute("data-theme-switching"));
}

interface ThemeOptions {
  /** 保存先のキー。同じドメインに複数のアプリを置くときに分けます */
  storageKey?: string;
  /** 保存した設定がないときのテーマ */
  defaultSettings?: ThemeSettings;
}

/** 保存したテーマを、描画の前に適用します（読み込みを待つ間に既定の色が出ないように）。ThemeProvider と同じ値を渡します */
export function applyCachedTheme({ storageKey = DEFAULT_KEY, defaultSettings = DEFAULT_THEME }: ThemeOptions = {}) {
  applyTheme(readStored(storageKey, defaultSettings), window.matchMedia(DARK_QUERY).matches);
}

interface ThemeContextValue extends ThemeSettings {
  isDark: boolean;
  setTheme: (patch: Partial<ThemeSettings>) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/** カラーテーマとライト / ダークを持ち、端末に保存します */
export function ThemeProvider({
  storageKey = DEFAULT_KEY,
  defaultSettings = DEFAULT_THEME,
  children,
}: ThemeOptions & { children: ReactNode }) {
  const [settings, setSettings] = useState(() => readStored(storageKey, defaultSettings));
  const systemDark = useMediaQuery(DARK_QUERY);
  useLayoutEffect(() => applyTheme(settings, systemDark), [settings, systemDark]);
  const setTheme = useCallback(
    (patch: Partial<ThemeSettings>) =>
      setSettings((current) => {
        const next = { ...current, ...patch };
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // 保存できない環境（プライベートモードなど）でも、開いている間は切り替わる
        }
        return next;
      }),
    [storageKey],
  );
  const isDark = settings.mode === "dark" || (settings.mode === "system" && systemDark);
  const value = useMemo(() => ({ ...settings, isDark, setTheme }), [settings, isDark, setTheme]);
  return <ThemeContext value={value}>{children}</ThemeContext>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme は ThemeProvider の中で使います");
  return value;
}
