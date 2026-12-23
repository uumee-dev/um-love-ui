/*
 * AI と利用者に配る、設計の材料を作る。
 * - src/cli/samples.json: サンプルの画面で使っている部品（um-love-ui design check が、写しを見つけるのに使う。リポジトリに入れる）
 * - dist/parts.md: コンポーネントの使い分け（um-love-ui design parts が出す。ビルドのときだけ作る）
 * samples.json は、--write のときだけ書き、--check で古くないかを確かめる（ビルドで追跡中のファイルを変えない）
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CATEGORIES } from "../site/catalog/entries";
import { GUIDES } from "../site/catalog/guides";
import { partsOf, usedParts } from "../src/cli/shape";

const ROOT = join(import.meta.dir, "..");
/** 1 つの画面として見えるまとまり。サンプルに画面を足したら、ここにも足す */
const SAMPLES: Record<string, string[]> = {
  夜の店をさがす: ["night/NightSample", "night/TonightView", "night/PlaceStage", "night/SeatDialog"],
  "問い合わせの一覧と 1 件": ["support/SupportSample", "support/TicketList", "support/TicketDetail"],
  会社ごとの問い合わせ: ["support/CompanyList"],
  写真の一覧: ["library/LibrarySample", "library/PhotosView", "library/PhotoDetail"],
  写真の概要: ["library/OverviewView"],
  手順書の編集: ["document/DocumentSample"],
};

const shapes = Object.entries(SAMPLES).map(([name, files]) => {
  const used = files.map((file) => usedParts(readFileSync(join(ROOT, `site/sample/${file}.tsx`), "utf8")));
  return { name, parts: partsOf(new Set(used.flatMap((set) => [...set]))) };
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

if (existsSync(join(ROOT, "dist"))) {
  const names = new Map(CATEGORIES.flatMap((category) => category.entries).map((entry) => [entry.id, entry.name]));
  const link = (text: string) =>
    text.replace(/\[\[([\w-]+)\]\]/g, (_, id: string) => (names.get(id) ?? id).split("・")[0]);
  const lines = [
    "# コンポーネントの使い分け",
    "",
    "名前から選ばず、画面の主役と、使う人がすることから選びます。決め方は `npx um-love-ui design` で読めます。",
  ];
  for (const category of CATEGORIES) {
    lines.push("", `## ${category.label}`);
    for (const entry of category.entries)
      lines.push(
        "",
        `### ${entry.name}`,
        "",
        entry.summary,
        "",
        ...[...(GUIDES[entry.id] ?? []), ...(entry.points ?? [])].map((text) => `- ${link(text)}`),
      );
  }
  writeFileSync(join(ROOT, "dist/parts.md"), `${lines.join("\n").replace(/\n{3,}/g, "\n\n")}\n`);
}
