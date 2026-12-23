import { defineConfig } from "vitest/config";

// 純粋な関数と、文字にした画面（renderToStaticMarkup）を確かめる
export default defineConfig({
  test: { include: ["test/**/*.test.{ts,tsx}"] },
});
