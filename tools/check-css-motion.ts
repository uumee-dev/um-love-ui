/*
 * CSS（src/ と site/ の .css）の transition・animation の指定が、モーションのトークンだけを使っているかを確かめる
 * （CLAUDE.md「モーションの決まり」）。oxlint は CSS を見ないので、ここで見る。mise run check から実行する。
 * - 時間を直に書かない（120ms・0.3s など。var(--duration-*) を使う。calc で倍にするのは可）
 * - カーブを直に書かない（ease・ease-in・ease-out・ease-in-out・cubic-bezier。var(--ease-*) を使う）。
 *   linear は、繰り返す動き（infinite）だけに使える
 * - transition: all を使わない（動かすプロパティを書く）
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = join(import.meta.dirname, "..");
/**
 * 見ないファイル。tokens.css・theme.css は値そのものを決める所
 */
const SKIP = new Set(["src/styles/tokens.css", "src/styles/theme.css"]);

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (entry === "node_modules" || entry.startsWith("dist")) return [];
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const problems: string[] = [];
for (const path of [...walk(join(ROOT, "src")), ...walk(join(ROOT, "site"))]) {
  const file = relative(ROOT, path);
  if (!file.endsWith(".css") || SKIP.has(file)) continue;
  const lines = readFileSync(path, "utf8").split("\n");
  lines.forEach((line, index) => {
    const declaration = /^\s*(transition[\w-]*|animation[\w-]*)\s*:\s*(.+?);?\s*$/.exec(line);
    if (!declaration) return;
    const [, property, value] = declaration;
    const withoutVars = value.replace(/var\([^)]*\)/g, "");
    const issues: string[] = [];
    // 繰り返す動き（infinite）の 1 周の長さは、動きの速さではないので直に書いてよい
    const isLoop = /\binfinite\b/.test(value);
    if (!isLoop && /(^|[\s,(])\d*\.?\d+m?s\b/.test(withoutVars.replace(/calc\([^)]*\)/g, "")))
      issues.push("時間を直に書いている");
    if (/\b(ease|ease-in|ease-out|ease-in-out|cubic-bezier|steps)\b/.test(withoutVars))
      issues.push("カーブを直に書いている");
    if (/\blinear\b/.test(withoutVars) && !isLoop) issues.push("linear は繰り返す動きだけ");
    if (property === "transition" && /(^|[\s,])all\b/.test(withoutVars)) issues.push("transition: all");
    if (issues.length > 0) problems.push(`${file}:${index + 1}: ${issues.join("・")}（${line.trim()}）`);
  });
}

if (problems.length > 0) {
  console.error(
    `CSS の動きの指定に、トークンを使っていない所があります（CLAUDE.md「モーションの決まり」）:\n${problems.join("\n")}`,
  );
  process.exit(1);
}
console.log("CSS の動きの指定は、すべてトークンを使っています");
