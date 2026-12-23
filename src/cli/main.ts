#!/usr/bin/env node
/* um-love-ui のコマンド。画面を書く前に決めることと、その検査 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkDesign } from "./check";
import { TEMPLATE } from "./record";
import samples from "./samples.json";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const HELP = `使い方:
  um-love-ui design                 画面の決め方を出す（画面を書く前に読む）
  um-love-ui design parts           コンポーネントの使い分けを出す
  um-love-ui design new <画面.tsx>  設計の記録を作る
  um-love-ui design check [フォルダ] 設計の記録と、サンプルの写しを確かめる（省くと src）`;

function run([topic, command, target]: string[]): number {
  if (topic !== "design") {
    console.log(HELP);
    return topic === undefined || topic === "help" || topic === "--help" ? 0 : 1;
  }
  if (command === undefined) {
    console.log(readFileSync(join(ROOT, "docs/design.md"), "utf8"));
    return 0;
  }
  if (command === "parts") {
    console.log(readFileSync(join(ROOT, "dist/parts.md"), "utf8"));
    return 0;
  }
  if (command === "new" && target) {
    const path = target.replace(/(?:\.design\.md|\.[jt]sx?)?$/, ".design.md");
    if (!existsSync(dirname(path))) {
      console.error(`${dirname(path)} がありません`);
      return 1;
    }
    try {
      // wx: すでにあれば失敗する。先に有無を調べると、その間に作られた記録を上書きしうる
      writeFileSync(path, TEMPLATE(basename(path).replace(/\.design\.md$/, ".tsx")), { flag: "wx" });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
      console.error(`${path} は、すでにあります`);
      return 1;
    }
    console.log(`${path} を作りました。先に書いてから、画面を書きます`);
    return 0;
  }
  if (command === "check") {
    const root = target ?? "src";
    if (!existsSync(root)) {
      console.error(`${root} がありません`);
      return 1;
    }
    const { problems, open, records, screens } = checkDesign(root, samples);
    for (const { path, message } of problems) console.error(`${path}\n  ${message}`);
    if (open.length > 0) {
      console.log("まだ確かめていないこと（失敗にはしません。確かめるか、頼んだ人に聞いて、報告にも書きます）");
      for (const { path, message } of open) console.log(`  ${path} ${message}`);
    }
    if (problems.length > 0) {
      console.error(`\n${problems.length} 件の問題があります。決め方は npx um-love-ui design で読めます`);
      return 1;
    }
    console.log(
      `画面のファイル ${screens} 個に、設計の記録 ${records} 件がそろっています（良いデザインかどうかは、画面を見て決めます）`,
    );
    return 0;
  }
  console.error(HELP);
  return 1;
}

process.exitCode = run(process.argv.slice(2));
