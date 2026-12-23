import { CodeBlock, Text } from "@uumee/um-love-ui";
import { BookOpen } from "lucide-react";
import { useLinkProps } from "../route";
import { Doc, DocSection } from "./Doc";

const INSTALL = "npm install @uumee/um-love-ui";
const MAIN = `import "@uumee/um-love-ui/fonts.css";
import "@uumee/um-love-ui/styles.css";
import { createRoot } from "react-dom/client";
import { applyCachedTheme, ThemeProvider, ToastProvider } from "@uumee/um-love-ui";
import { App } from "./App";

applyCachedTheme();

createRoot(document.getElementById("root")!).render(
  <ThemeProvider>
    <ToastProvider>
      <App />
    </ToastProvider>
  </ThemeProvider>,
);`;
const SCREEN = `import { Button, Input, Panel, Select, Stack, toast } from "@uumee/um-love-ui";

export function App() {
  return (
    <Panel title="フォルダを作る">
      <Stack>
        <Input label="名前" placeholder="例: 冬の写真" />
        <Select
          label="見られる人"
          defaultValue="me"
          options={[
            { value: "me", label: "自分だけ" },
            { value: "team", label: "メンバー全員" },
          ]}
        />
        <Button variant="solid" onClick={() => toast.success("フォルダを作りました")}>
          作る
        </Button>
      </Stack>
    </Panel>
  );
}`;

const DESIGN = "npx um-love-ui design\nnpx um-love-ui design new src/Loan.tsx\nnpx um-love-ui design check src";

export function StartPage() {
  const linkTo = useLinkProps();
  return (
    <Doc icon={<BookOpen />} tone="sky" title="インストール" lead="React 19 が要ります。Tailwind CSS は要りません。">
      <DocSection title="1. パッケージを追加する">
        <CodeBlock title="ターミナル">{INSTALL}</CodeBlock>
      </DocSection>
      <DocSection title="2. スタイルとテーマを読み込む">
        <CodeBlock title="main.tsx">{MAIN}</CodeBlock>
      </DocSection>
      <DocSection title="3. 最初の画面を出す">
        <CodeBlock title="App.tsx">{SCREEN}</CodeBlock>
      </DocSection>
      <DocSection title="4. 画面を決めてから書く">
        <Text>
          組み立ては、使う人とすることから決めます。決め方と検査は、パッケージに入っています。くわしくは
          <a {...linkTo("design")}>画面の決め方</a>にあります。
        </Text>
        <CodeBlock title="ターミナル">{DESIGN}</CodeBlock>
      </DocSection>
    </Doc>
  );
}
