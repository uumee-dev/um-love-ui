#!/usr/bin/env node
/* um-love-ui のコマンド。画面を書く前に決めることと、その検査 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkDesign } from "./check";
import { en } from "./en";
import { ja, type Words } from "./ja";
import samples from "./samples.json";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const LANGUAGES = { ja, en };

/** --lang ja / --lang=en を取り出す。端末の言語は見ない（CI と手元で、出る言語が変わらないように） */
function readLanguage(args: readonly string[]): { words: Words | undefined; rest: string[] } {
  const at = args.findIndex((arg) => /^--lang(?:=|$)/.test(arg));
  if (at === -1) return { words: ja, rest: [...args] };
  const hasEqual = args[at].includes("=");
  const value = hasEqual ? args[at].slice("--lang=".length) : args[at + 1];
  const words = value === "ja" || value === "en" ? LANGUAGES[value] : undefined;
  return { words, rest: args.filter((_, index) => index !== at && (hasEqual || index !== at + 1)) };
}

function run(args: readonly string[]): number {
  const { words, rest } = readLanguage(args);
  if (!words) {
    console.error("--lang は ja か en です / --lang must be ja or en");
    return 1;
  }
  const [topic, command, target] = rest;
  if (topic !== "design") {
    console.log(words.help);
    return topic === undefined || topic === "help" || topic === "--help" ? 0 : 1;
  }
  if (command === undefined) {
    console.log(readFileSync(join(ROOT, words.guide), "utf8"));
    return 0;
  }
  if (command === "parts") {
    console.log(readFileSync(join(ROOT, words.parts), "utf8"));
    return 0;
  }
  if (command === "new" && target) {
    const path = target.replace(/(?:\.design\.md|\.[jt]sx?)?$/, ".design.md");
    if (!existsSync(dirname(path))) {
      console.error(words.notFound(dirname(path)));
      return 1;
    }
    try {
      // wx: すでにあれば失敗する。先に有無を調べると、その間に作られた記録を上書きしうる
      writeFileSync(path, words.record.template(basename(path).replace(/\.design\.md$/, ".tsx")), { flag: "wx" });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
      console.error(words.exists(path));
      return 1;
    }
    console.log(words.created(path));
    return 0;
  }
  if (command === "check") {
    const root = target ?? "src";
    if (!existsSync(root)) {
      console.error(words.notFound(root));
      return 1;
    }
    const { problems, open, records, screens } = checkDesign(root, samples, words);
    for (const { path, message } of problems) console.error(`${path}\n  ${message}`);
    if (open.length > 0) {
      console.log(words.openTitle);
      for (const { path, message } of open) console.log(`  ${path} ${message}`);
    }
    if (problems.length > 0) {
      console.error(`\n${words.failed(problems.length)}`);
      return 1;
    }
    console.log(words.passed(screens, records));
    return 0;
  }
  console.error(words.help);
  return 1;
}

process.exitCode = run(process.argv.slice(2));
