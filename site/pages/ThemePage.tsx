import {
  Panel,
  PanelRow,
  RadioGroup,
  ToggleGroup,
  CodeBlock,
  themesIn,
  TONES,
  useColumns,
  useTheme,
} from "@uumee/um-love-ui";
import { Palette } from "lucide-react";
import { LOCALE } from "../locale";
import { BackgroundPanel } from "./BackgroundPanel";
import { Doc, DocSection } from "./Doc";
import styles from "./ThemePage.module.css";

const TOKENS = ["background", "card", "popover", "field", "muted", "primary", "primary-ink", "muted-foreground"];
const CUSTOM = `:root {
  --hue: 200;        /* 地の色相 */
  --tint: 1;         /* 地の色の濃さ（0 で無彩色） */
  --primary-h: 180;  /* プライマリカラーの色相 */
  --primary-c: 0.12; /* プライマリカラーの鮮やかさ */
}`;

export function ThemePage() {
  const { theme, mode, setTheme } = useTheme();
  const [tokens, tokenColumns] = useColumns<HTMLDivElement>(TOKENS.length, 12, 0.75);
  const [tones, toneColumns] = useColumns<HTMLDivElement>(TONES.length, 9, 0.75);
  const columns = (count?: number) => (count ? { gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` } : undefined);
  return (
    <Doc
      icon={<Palette />}
      tone="orange"
      title="テーマと背景"
      lead="色と、画面の奥で動く背景を決めます。選んだ設定は、この端末に保存します。"
    >
      <Panel>
        <RadioGroup
          cards
          label="カラーテーマ"
          value={theme}
          onValueChange={(value) => setTheme({ theme: value })}
          options={themesIn(LOCALE).map((item) => ({ value: item.id, label: item.label, description: item.note }))}
        />
      </Panel>
      <Panel>
        <PanelRow label="外観モード">
          <ToggleGroup
            aria-label="外観モード"
            value={mode}
            onValueChange={(value) => setTheme({ mode: value })}
            options={[
              { value: "dark", label: "ダーク" },
              { value: "light", label: "ライト" },
              { value: "system", label: "OS に合わせる" },
            ]}
          />
        </PanelRow>
      </Panel>
      <DocSection title="背景">
        <p>変えると、このサイト全体の背景もすぐに変わります。下のコードを、アプリの枠に貼って使えます。</p>
        <BackgroundPanel />
      </DocSection>
      <DocSection title="いまの色">
        <div ref={tokens} className={styles.swatches} style={columns(tokenColumns)}>
          {TOKENS.map((token) => (
            <div key={token} className={styles.swatch}>
              <span style={{ background: `var(--${token})` }} />
              <code>--{token}</code>
            </div>
          ))}
        </div>
      </DocSection>
      <DocSection title="分類の色">
        <p>どのテーマでも同じ 6 色です。コンポーネントの tone に渡します。</p>
        <div ref={tones} className={styles.swatches} style={columns(toneColumns)}>
          {TONES.map((tone) => (
            <div key={tone} data-tone={tone} className={styles.swatch}>
              <span style={{ background: "var(--tone)" }} />
              <code>{tone}</code>
            </div>
          ))}
        </div>
      </DocSection>
      <DocSection title="アプリの色にする">
        <p>
          4 つの値を替えると、ほかの色はすべてそこから作り直されます。明るさは変わらないので、読みやすさも変わりません。
        </p>
        <CodeBlock title="app.css">{CUSTOM}</CodeBlock>
      </DocSection>
    </Doc>
  );
}
