import { defineConfig } from "vitest/config";
import { englishSite } from "./tools/english-site";

// 純粋な関数と、文字にした画面（renderToStaticMarkup）を確かめる。サイトの英語版（?en）も、ビルドと同じ置き換えで読む
export default defineConfig({
  plugins: [englishSite()],
  test: { include: ["test/**/*.test.{ts,tsx}"] },
});
