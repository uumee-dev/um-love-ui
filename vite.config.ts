import { isAbsolute, resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const src = (path: string) => resolve(import.meta.dirname, "src", path);

// ライブラリのビルド。JS（ESM）と dist/um-love-ui.css を出す。型は tsc（tsconfig.build.json）が出す。
// 依存（react・Base UI など）は同梱せず、利用側のバンドラに任せる
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    lib: {
      // cli は、利用側で動かす設計の検査（um-love-ui design）
      entry: { index: src("index.ts"), "cli/main": src("cli/main.ts") },
      formats: ["es"],
      cssFileName: "um-love-ui",
    },
    rollupOptions: {
      external: (id) => !id.startsWith(".") && !isAbsolute(id),
      // ファイルの形を残す。利用側が使ったコンポーネントだけを取り込めるように
      output: { preserveModules: true, preserveModulesRoot: "src" },
    },
    minify: false,
    cssMinify: true,
    sourcemap: true,
  },
});
