/*
 * サイトの英語版が、日本語のソースに追いついているかを確かめる。
 * - ソースの日本語が、すべて辞書（site/english/）にある
 * - 辞書に、使われていない文が残っていない
 * - 英語にしたソースも、型検査を通る（件数の単位や、文字を比べる条件が、英語で壊れていない）
 * Props の説明（site/english/props.json）は、表を作って確かめるので test/english.test.ts が見る
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { dictionaryFile, readDictionary, ROOT, translate } from "./english";

const OUT = join(ROOT, "node_modules/.cache/site-en");
const files = (directory: string, pattern: RegExp) =>
  readdirSync(join(ROOT, directory), { recursive: true, encoding: "utf8" })
    .filter((path) => pattern.test(path))
    .map((path) => join(ROOT, directory, path));

/** 「コードを表示」で原文を見せるファイル。コメントも画面に出る */
const SHOWN = new Set(
  [...readFileSync(join(ROOT, "site/catalog/source.ts"), "utf8").matchAll(/import\("\.\/(\w+)\.tsx\?raw"\)/g)].map(
    ([, name]) => join(ROOT, `site/catalog/${name}.tsx`),
  ),
);

const problems: string[] = [];
const report = (file: string, title: string, texts: string[]) => {
  if (texts.length > 0)
    problems.push(`${relative(ROOT, file)}: ${title}\n${texts.map((text) => `  ${text}`).join("\n")}`);
};

rmSync(OUT, { recursive: true, force: true });
const dictionaries = new Set(files("site/english", /\.json$/));
dictionaries.delete(join(ROOT, "site/english/props.json"));
for (const file of files("site", /\.tsx?$/)) {
  const { code, missing, missingComments, used } = translate(file, readFileSync(file, "utf8"));
  const dictionary = dictionaryFile(file);
  dictionaries.delete(dictionary);
  report(file, "辞書に英語がない", SHOWN.has(file) ? [...missing, ...missingComments] : missing);
  report(
    dictionary,
    "ソースで使われていない",
    Object.keys(readDictionary(file)).filter((key) => !used.includes(key)),
  );
  const target = join(OUT, relative(ROOT, file));
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, code);
}
for (const file of dictionaries) report(file, "元のソースがない", ["ファイルごと消す"]);

for (const path of ["src", "package.json"]) symlinkSync(join(ROOT, path), join(OUT, path));
writeFileSync(
  join(OUT, "tsconfig.json"),
  JSON.stringify({
    extends: join(ROOT, "tsconfig.json"),
    compilerOptions: { paths: { "@uumee/um-love-ui": [join(ROOT, "src/index.ts")] } },
    include: ["site"],
  }),
);
const tsc = spawnSync(join(ROOT, "node_modules/.bin/tsc"), ["-p", OUT], { encoding: "utf8" });
if (tsc.status !== 0) problems.push(`英語にしたソースの型検査\n${tsc.stdout}${tsc.stderr}`);

if (problems.length > 0) {
  console.error(problems.join("\n\n"));
  process.exit(1);
}
console.log("サイトの英語版は、日本語のソースとそろっています");
