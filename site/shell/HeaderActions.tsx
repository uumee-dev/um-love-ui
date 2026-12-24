import { IconButton, Menu, type ThemeId, type ThemeMode, themesIn, useTheme } from "@uumee/um-love-ui";
import { Languages, Moon, Palette, Sun } from "lucide-react";
import { LOCALE } from "../locale";
import { Search } from "./Search";

/** 言語の名前は、どちらの版でも、その言語で書く（読めない人が、自分の言語を見つけられるように） */
const LANGUAGES = [
  { value: "ja", label: "日本語", path: "/" },
  { value: "en", label: "English", path: "/en/" },
];

/** 同じページの、もう一方の言語へ移る。言語は URL で決まり、ブラウザの設定では変えない */
const openLanguage = (value: string) => {
  const next = LANGUAGES.find((item) => item.value === value);
  if (next && value !== LOCALE) location.assign(next.path + location.search + location.hash);
};

/** ヘッダーの右。検索（スマホだけ）・言語・カラーテーマ・ライト / ダークの切り替え */
export function HeaderActions({ isPhone }: { isPhone: boolean }) {
  const { theme, mode, isDark, setTheme } = useTheme();
  const themes = {
    heading: "カラーテーマ",
    options: themesIn(LOCALE).map((item) => ({ value: item.id, label: item.label })),
    value: theme,
    onValueChange: (value: string) => setTheme({ theme: value as ThemeId }),
  };
  const modes = {
    heading: "外観モード",
    options: [
      { value: "dark", label: "ダーク" },
      { value: "light", label: "ライト" },
      { value: "system", label: "OS に合わせる" },
    ],
    value: mode,
    onValueChange: (value: string) => setTheme({ mode: value as ThemeMode }),
  };
  return (
    <>
      {isPhone && <Search look="icon" />}
      <Menu
        align="end"
        trigger={<IconButton label="言語" icon={<Languages />} tooltipSide="bottom" />}
        items={[{ heading: "言語", options: LANGUAGES, value: LOCALE, onValueChange: openLanguage }]}
      />
      {/* スマホでは、ボタンを 3 つまでにする（4 つ並べると、アプリの名前の右のバージョンが下の行へ落ちる） */}
      <Menu
        align="end"
        trigger={<IconButton label="カラーテーマ" icon={<Palette />} tooltipSide="bottom" />}
        items={isPhone ? [themes, modes] : [themes]}
      />
      {!isPhone && (
        <IconButton
          label={isDark ? "ライトにする" : "ダークにする"}
          icon={isDark ? <Sun /> : <Moon />}
          tooltipSide="bottom"
          onClick={() => setTheme({ mode: isDark ? "light" : "dark" })}
        />
      )}
    </>
  );
}
