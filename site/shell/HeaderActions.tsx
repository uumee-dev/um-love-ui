import { IconButton, Menu, type ThemeId, THEMES, useTheme } from "@uumee/um-love-ui";
import { Moon, Palette, Sun } from "lucide-react";
import { Search } from "./Search";

/** ヘッダーの右。スマホでの検索・カラーテーマ・ライト / ダークの切り替え */
export function HeaderActions({ isPhone }: { isPhone: boolean }) {
  const { theme, isDark, setTheme } = useTheme();
  return (
    <>
      {isPhone && <Search look="icon" />}
      <Menu
        align="end"
        trigger={<IconButton label="カラーテーマ" icon={<Palette />} tooltipSide="bottom" />}
        items={[
          {
            heading: "カラーテーマ",
            options: THEMES.map((item) => ({ value: item.id, label: item.label })),
            value: theme,
            onValueChange: (value) => setTheme({ theme: value as ThemeId }),
          },
        ]}
      />
      <IconButton
        label={isDark ? "ライトにする" : "ダークにする"}
        icon={isDark ? <Sun /> : <Moon />}
        tooltipSide="bottom"
        onClick={() => setTheme({ mode: isDark ? "light" : "dark" })}
      />
    </>
  );
}
