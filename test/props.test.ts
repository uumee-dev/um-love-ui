import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ALL_ENTRIES } from "../site/catalog/entries";
import { type ComponentProps, loadProps } from "../site/catalog/props";
import { COMMON } from "../site/catalog/PropsTable";
import { loadEntrySource } from "../site/catalog/source";

const root = new URL("..", import.meta.url).pathname;

const tables = await Promise.all(
  ALL_ENTRIES.map(async (entry) => {
    const { components } = await loadEntrySource(entry.file, entry.id, entry.name);
    return { id: entry.id, components, tables: await loadProps(entry.id, components) };
  }),
);

/** 表に無くてよい名前（渡し先の要素と Base UI が持つもの） */
function passthroughKeys({ passthrough }: ComponentProps): string {
  if (!passthrough) return "never";
  const elements = [...passthrough.matchAll(/<(\w+)> 要素/g)].map((match) => `keyof ComponentProps<"${match[1]}">`);
  if (passthrough.includes("Base UI"))
    elements.push(
      'keyof ComponentProps<"button">',
      'keyof ComponentProps<"input">',
      'keyof ComponentProps<"textarea">',
    );
  elements.push('"render" | "nativeButton" | "focusableWhenDisabled"');
  return elements.join(" | ");
}

describe("Props の表", () => {
  it.each(tables.map((item) => [item.id, item] as const))("%s に、表か関数の説明がある", (_, item) => {
    expect(item.tables.some((table) => table.rows.length > 0)).toBe(true);
    for (const component of item.components) expect(item.tables.map((table) => table.component)).toContain(component);
  });

  it("どの行にも、説明がある", () => {
    const bare = tables.flatMap((item) =>
      item.tables.flatMap((table) =>
        table.rows
          .filter((row) => !row.description && !COMMON[row.name])
          .map((row) => `${table.component}.${row.name}`),
      ),
    );
    expect(bare).toEqual([]);
  });

  it("公開している props が、すべて表にある", () => {
    const checks = tables.flatMap((item) =>
      item.tables
        .filter((table) => item.components.includes(table.component) && !table.isFunctions)
        .map((table) => {
          const documented = [...table.rows.map((row) => JSON.stringify(row.name)), passthroughKeys(table)];
          return `export const ${table.component}: Record<Exclude<keyof ComponentProps<typeof ui.${table.component}>, "key" | "ref" | ${documented.join(" | ")}>, never> = {};`;
        }),
    );
    const directory = `${root}node_modules/.cache/props-check`;
    mkdirSync(directory, { recursive: true });
    writeFileSync(
      `${directory}/check.ts`,
      [`import type { ComponentProps } from "react";`, `import * as ui from "@uumee/um-love-ui";`, ...checks].join(
        "\n",
      ),
    );
    writeFileSync(
      `${directory}/tsconfig.json`,
      JSON.stringify({
        extends: `${root}tsconfig.json`,
        include: ["check.ts", `${root}node_modules/vite/client.d.ts`],
      }),
    );
    // 足りない名前は、tsc のエラーに出る
    let errors = "";
    try {
      execFileSync(`${root}node_modules/.bin/tsc`, ["-p", directory], { encoding: "utf8" });
    } catch (error) {
      errors = (error as { stdout: string }).stdout;
    }
    expect(errors).toBe("");
  }, 30_000);
});
