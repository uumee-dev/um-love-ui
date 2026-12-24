import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { englishSite } from "./tools/english-site";
import { preloadTitleFont } from "./tools/preload-title-font";

const at = (path: string) => resolve(import.meta.dirname, path);

// 紹介とドキュメントのサイト（site/）。利用側と同じ書き方（@uumee/um-love-ui から import）で書き、中身は src/ を直に読む（直すとすぐ映る）
export default defineConfig({
  root: "site",
  plugins: [englishSite(), react(), tailwindcss(), preloadTitleFont()],
  resolve: {
    alias: [
      { find: /^@uumee\/um-love-ui\/styles\.css$/, replacement: at("src/styles/global.css") },
      { find: /^@uumee\/um-love-ui\/fonts\.css$/, replacement: at("src/styles/fonts.css") },
      { find: /^@uumee\/um-love-ui$/, replacement: at("src/index.ts") },
    ],
  },
  server: { port: 4611, strictPort: true },
  preview: { port: 4610, strictPort: true },
  build: {
    outDir: at("dist-site"),
    emptyOutDir: true,
    // 日本語版（/）と英語版（/en/）
    rolldownOptions: { input: [at("site/index.html"), at("site/en/index.html")] },
  },
});
