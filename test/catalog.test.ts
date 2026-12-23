import { existsSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ALL_ENTRIES } from "../site/catalog/entries";
import { GUIDES } from "../site/catalog/guides";
import { loadEntrySource } from "../site/catalog/source";
import { THUMBS } from "../site/catalog/thumbs";

const root = new URL("..", import.meta.url).pathname;

describe("コンポーネントの一覧", () => {
  it("id が重ならない", () => expect(new Set(ALL_ENTRIES.map((entry) => entry.id)).size).toBe(ALL_ENTRIES.length));

  it("どれにも図があり、同じ図を使い回していない", () => {
    expect(ALL_ENTRIES.filter((entry) => !THUMBS[entry.id]).map((entry) => entry.id)).toEqual([]);
    const figures = Object.values(THUMBS).map((Thumb) => renderToStaticMarkup(createElement(Thumb)));
    expect(new Set(figures).size).toBe(figures.length);
  });

  it("使い分けは、あるページに書き、あるページへリンクする", () => {
    const ids = new Set(ALL_ENTRIES.map((entry) => entry.id));
    const links = Object.values(GUIDES)
      .flat()
      .flatMap((text) => [...text.matchAll(/\[\[([\w-]+)\]\]/g)].map((match) => match[1]));
    expect([...Object.keys(GUIDES), ...links].filter((id) => !ids.has(id))).toEqual([]);
  });

  it.each(ALL_ENTRIES.map((entry) => [entry.id, entry] as const))("%s", async (id, entry) => {
    // id はソースのファイル名（Props の表を作る元）
    expect(existsSync(`${root}src/components/ui/${id}.tsx`)).toBe(true);
    expect(entry.summary.length).toBeLessThanOrEqual(50);
    const demos = readFileSync(`${root}site/catalog/${entry.file}.tsx`, "utf8");
    expect(demos).toMatch(new RegExp(`^ {2}"?${id}"?: \\w+,$`, "m"));
    const source = await loadEntrySource(entry.file, id, entry.name);
    expect(source.importLine).toContain('from "@uumee/um-love-ui"');
    expect(source.rows.size).toBeGreaterThan(0);
    for (const label of source.rows.keys()) expect(label.length).toBeLessThanOrEqual(16);
  });
});
