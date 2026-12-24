import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as entries from "../site/catalog/entries";
import * as guides from "../site/catalog/guides";
import * as props from "../site/catalog/props";
import * as source from "../site/catalog/source";
import { JAPANESE, translate } from "../tools/english";

/** 英語版の、同じファイル（vitest.config.ts の englishSite が英語にする） */
const english = {
  entries: (await import("../site/catalog/entries?en")) as typeof entries,
  guides: (await import("../site/catalog/guides?en")) as typeof guides,
  props: (await import("../site/catalog/props?en")) as typeof props,
  source: (await import("../site/catalog/source?en")) as typeof source,
};

const pages = await Promise.all(
  entries.ALL_ENTRIES.map(async (entry, index) => {
    const twin = english.entries.ALL_ENTRIES[index];
    const [ja, en] = await Promise.all([
      source.loadEntrySource(entry.file, entry.id, entry.name),
      english.source.loadEntrySource(twin.file, twin.id, twin.name),
    ]);
    return {
      id: entry.id,
      twin,
      ja: { ...ja, props: await props.loadProps(entry.id, ja.components) },
      en: { ...en, props: await english.props.loadProps(twin.id, en.components) },
    };
  }),
);

describe("サイトの英語版", () => {
  it("使い分けの説明が、日本語版と同じページにあり、同じページへリンクする", () => {
    const links = (texts: readonly string[]) => texts.map((text) => [...text.matchAll(/\[\[([\w-]+)\]\]/g)].length);
    expect(Object.keys(english.guides.GUIDES)).toEqual(Object.keys(guides.GUIDES));
    for (const [id, texts] of Object.entries(guides.GUIDES))
      expect(links(english.guides.GUIDES[id]), id).toEqual(links(texts));
  });

  it.each(pages.map((page) => [page.id, page] as const))("%s", (id, { twin, ja, en }) => {
    expect(twin.id).toBe(id);
    expect(JSON.stringify(twin)).not.toMatch(JAPANESE);
    // デモの行と、Props の表の行が、英語にしたことで欠けていない
    expect(en.importLine).toBe(ja.importLine);
    expect(en.rows.size).toBe(ja.rows.size);
    const names = (tables: typeof en.props) =>
      tables.map(({ component, rows }) => [component, rows.map((row) => row.name)]);
    expect(names(en.props)).toEqual(names(ja.props));
    expect(JSON.stringify(en.props)).not.toMatch(JAPANESE);
  });

  it("Props の説明の辞書に、使われていない文が残っていない", () => {
    const shown = new Set(
      pages.flatMap(({ en }) => en.props.flatMap(({ rows }) => rows.map((row) => row.description))),
    );
    const dictionary = JSON.parse(readFileSync("site/english/props.json", "utf8")) as Record<string, string>;
    expect(Object.keys(dictionary).filter((key) => !shown.has(dictionary[key]))).toEqual([]);
  });
});

describe("英語への置き換え", () => {
  const to = (code: string, dictionary: Parameters<typeof translate>[2]) => translate("a.tsx", code, dictionary).code;

  it("文字列とテンプレートリテラルは、式を保ったまま置き換える", () => {
    expect(to('const a = "保存";', { 保存: "Save" })).toBe('const a = "Save";');
    expect(to("const a = `${n} 件を削除`;", { "${n} 件を削除": "Delete ${n}" })).toBe("const a = `Delete ${n}`;");
  });
  it("単位は、単数と複数のオブジェクトにできる", () => {
    const 件 = { one: "file", other: "files" };
    expect(to('<List unit="件" />', { 件 })).toBe('<List unit={{ one: "file", other: "files" }} />');
  });
  it("要素の混ざる文は、まとめて置き換える", () => {
    expect(to("<p>\n  <b>{n}</b> 件\n  あります\n</p>", { "<b>{n}</b> 件 あります": "There are <b>{n}</b>" })).toBe(
      "<p>\n  There are <b>{n}</b>\n</p>",
    );
  });
  it("名前を「・」で並べただけのものは、辞書がなくても区切りを替える", () => {
    expect(to('const a = "Panel・PanelRow";', {})).toBe('const a = "Panel, PanelRow";');
  });
  it("辞書にない文は、そのまま残して知らせる", () => {
    expect(translate("a.tsx", 'const a = "保存"; // 理由', {})).toMatchObject({
      code: 'const a = "保存"; // 理由',
      missing: ["保存"],
      missingComments: ["理由"],
    });
  });
});

describe("英語の文書", () => {
  /** 見出し・箇条書き・表・コードの並び。日本語だけを直して、英語を忘れたときに気づけるように */
  const outline = (file: string) =>
    readFileSync(file, "utf8")
      .split("\n")
      .map((line) => /^\s*(#+ |- |\d+\. |```|\|)/.exec(line)?.[1])
      .filter(Boolean);
  it.each([
    ["docs/design.md", "docs/design.en.md"],
    ["README.md", "README.en.md"],
  ])("%s と %s の組み立てが同じ", (ja, en) => {
    expect(outline(en)).toEqual(outline(ja));
    expect(readFileSync(en, "utf8").replace("[日本語]", "")).not.toMatch(JAPANESE);
  });
});
