/*
 * AI と利用者に配る、設計の材料を作る。
 * - src/cli/samples.json: サンプルの画面で使っている部品（um-love-ui design check が、写しを見つけるのに使う。リポジトリに入れる）
 * - dist/parts.md・parts.en.md: コンポーネントの使い分け（um-love-ui design parts が出す。ビルドのときだけ作る）
 * samples.json は、--write のときだけ書き、--check で古くないかを確かめる（ビルドで追跡中のファイルを変えない）
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CATEGORIES } from "../site/catalog/entries";
import { GUIDES } from "../site/catalog/guides";
import { partsOf, usedParts } from "../src/cli/shape";
import { JAPANESE, readDictionary } from "./english";

const ROOT = join(import.meta.dir, "..");
/** 1 つの画面として見えるまとまり。サンプルに画面を足したら、ここにも足す */
const SAMPLES = [
  {
    name: "夜の店をさがす",
    nameEn: "Find a place tonight",
    files: ["night/NightSample", "night/TonightView", "night/PlaceStage", "night/SeatDialog"],
  },
  {
    name: "問い合わせの一覧と 1 件",
    nameEn: "The ticket list and one ticket",
    files: ["support/SupportSample", "support/TicketList", "support/TicketDetail"],
  },
  { name: "会社ごとの問い合わせ", nameEn: "Tickets by company", files: ["support/CompanyList"] },
  {
    name: "写真の一覧",
    nameEn: "The photo list",
    files: ["library/LibrarySample", "library/PhotosView", "library/PhotoDetail"],
  },
  { name: "写真の概要", nameEn: "The photo overview", files: ["library/OverviewView"] },
  { name: "手順書の編集", nameEn: "Writing a manual", files: ["document/DocumentSample"] },
];

const shapes = SAMPLES.map(({ name, nameEn, files }) => {
  const used = files.map((file) => usedParts(readFileSync(join(ROOT, `site/sample/${file}.tsx`), "utf8")));
  return { name, nameEn, parts: partsOf(new Set(used.flatMap((set) => [...set]))) };
});
const json = `${JSON.stringify(shapes, null, 2)}\n`;
const target = join(ROOT, "src/cli/samples.json");
if (process.argv.includes("--check")) {
  // 整形の違いは見ない
  if (JSON.stringify(JSON.parse(readFileSync(target, "utf8"))) !== JSON.stringify(shapes)) {
    console.error("src/cli/samples.json が、サンプルと合っていません。mise run samples:update で作り直します");
    process.exit(1);
  }
} else if (process.argv.includes("--write")) writeFileSync(target, json);

/** 使い分けの文書。translate は、日本語の文を、その言語の文にする */
function partsGuide(title: string, lead: string, translate: (text: string) => string): string {
  const names = new Map(CATEGORIES.flatMap((category) => category.entries).map((entry) => [entry.id, entry.name]));
  const link = (text: string) =>
    text.replace(/\[\[([\w-]+)\]\]/g, (_, id: string) => (names.get(id) ?? id).split("・")[0]);
  const lines = [`# ${title}`, "", lead];
  for (const category of CATEGORIES) {
    lines.push("", `## ${translate(category.label)}`);
    for (const entry of category.entries)
      lines.push(
        "",
        `### ${translate(entry.name)}`,
        "",
        translate(entry.summary),
        "",
        ...[...(GUIDES[entry.id] ?? []), ...(entry.points ?? [])].map((text) => `- ${link(translate(text))}`),
      );
  }
  return `${lines.join("\n").replace(/\n{3,}/g, "\n\n")}\n`;
}

/** サイトの英語版と同じ辞書で訳す */
const dictionary = {
  ...readDictionary(join(ROOT, "site/catalog/entries.ts")),
  ...readDictionary(join(ROOT, "site/catalog/guides.ts")),
};
function toEnglish(text: string): string {
  const english = dictionary[text];
  if (typeof english === "string") return english;
  const names = text.replaceAll("・", ", ");
  if (JAPANESE.test(names)) throw new Error(`site/english/catalog/ に英語がありません: ${text}`);
  return names;
}

if (existsSync(join(ROOT, "dist"))) {
  const write = (file: string, text: string) => writeFileSync(join(ROOT, "dist", file), text);
  write(
    "parts.md",
    partsGuide(
      "コンポーネントの使い分け",
      "名前から選ばず、画面の主役と、使う人がすることから選びます。決め方は `npx um-love-ui design` で読めます。",
      (text) => text,
    ),
  );
  write(
    "parts.en.md",
    partsGuide(
      "When to use each component",
      "Don’t choose by name. Choose from the focus of the screen and what people do there. To learn how to decide, run `npx um-love-ui design --lang en`.",
      toEnglish,
    ),
  );
}
