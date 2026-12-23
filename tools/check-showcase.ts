/*
 * um-love-ui が公開しているコンポーネントが、すべてコンポーネントのページのデモ（site/catalog/*.tsx）で使われているかを確かめる。
 * 使われていないものがあれば失敗する（mise run check と mise run build から実行する）。
 * 対象から外すもの（EXCLUDED）には、理由を書く。
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { plugin } from "bun";

const ROOT = join(import.meta.dir, "..");
const CATALOG = join(ROOT, "site/catalog");
/** デモの枠そのもの。ここで使っていても、デモがあることにはならない */
const NOT_DEMO = new Set(["Demo.tsx", "PropsTable.tsx"]);
/** 大文字で始まらないが、画面に UI を表示するもの */
const UI_FUNCTIONS = ["toast"];

const EXCLUDED: Record<string, string> = {
  ThemeProvider: "アプリ全体を包むプロバイダー。サイトの入口（site/main.tsx）で使う",
  ToastProvider: "アプリ全体を包むプロバイダー。サイトの入口（site/main.tsx）で使う",
  TooltipProvider: "アプリ全体を包むプロバイダー。サイトの入口（site/main.tsx）で使う",
};

plugin({
  name: "stub-css",
  setup(build) {
    build.onLoad({ filter: /\.css$/ }, () => ({ contents: "export default {};", loader: "js" }));
  },
});

const exported = Object.entries(await import(join(ROOT, "src/index.ts")));
const required = exported
  .filter(
    ([name, value]) =>
      (/^[A-Z][a-z]/.test(name) && typeof value !== "string") || (UI_FUNCTIONS.includes(name) && value),
  )
  .map(([name]) => name);

const used = new Set<string>();
for (const file of readdirSync(CATALOG)) {
  if (!file.endsWith(".tsx") || NOT_DEMO.has(file)) continue;
  for (const match of readFileSync(join(CATALOG, file), "utf8").matchAll(
    /^import \{([^}]*)\} from "@uumee\/um-love-ui";$/gm,
  ))
    for (const name of match[1].split(",")) used.add(name.trim());
}

const missing = required.filter((name) => !used.has(name) && !(name in EXCLUDED));
const stale = Object.keys(EXCLUDED).filter((name) => !required.includes(name));
if (missing.length > 0 || stale.length > 0) {
  if (missing.length > 0)
    console.error(`デモのないコンポーネントがあります（${missing.length} 件）: ${missing.join("、")}`);
  if (stale.length > 0) console.error(`EXCLUDED にある、公開されていない名前: ${stale.join("、")}`);
  process.exit(1);
}
console.log(
  `公開しているコンポーネント ${required.length} 件すべてにデモがあります（対象外 ${Object.keys(EXCLUDED).length} 件）`,
);
