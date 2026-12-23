import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { checkRecord, findOpen, findReused, parseRecord, type Problem } from "./record";
import { nearest, needsRecord, partsOf, type Shape, usedParts, usesClosable } from "./shape";

const SKIP = new Set(["node_modules", "dist", "build", "coverage"]);

function filesIn(root: string): string[] {
  if (statSync(root).isFile()) return [root];
  return readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith(".") || SKIP.has(entry.name)) return [];
    const path = join(root, entry.name);
    return entry.isDirectory() ? filesIn(path) : [path];
  });
}

/** 画面と、設計の記録の対応を確かめる。samples を渡すと、サンプルの写しも見つける */
export function checkDesign(root: string, samples: readonly Shape[]) {
  const base = resolve(root);
  const files = filesIn(base);
  const name = (path: string) => relative(process.cwd(), path) || path;
  const problems: Problem[] = [];
  const used = new Map(
    files
      .filter((path) => /\.[jt]sx$/.test(path) && !/\.(?:test|spec|stories)\./.test(path))
      .map((path) => [path, usedParts(readFileSync(path, "utf8"))] as const),
  );
  const covered = new Set<string>();
  const records = files
    .filter((path) => path.endsWith(".design.md"))
    .map((path) => ({ ...parseRecord(name(path), readFileSync(path, "utf8")), folder: dirname(path) }));
  for (const record of records) {
    const parts = new Set<string>();
    for (const screen of record.screens) {
      const path = resolve(record.folder, screen);
      if (!existsSync(path)) problems.push({ path: record.path, message: `「画面:」の ${screen} がありません` });
      covered.add(path);
      for (const part of used.get(path) ?? []) parts.add(part);
    }
    for (const message of checkRecord(record, { closes: usesClosable(parts) }))
      problems.push({ path: record.path, message });
    const like = nearest(partsOf(parts), samples);
    const told = record.sections.get("サンプルとの関係") ?? "";
    // 似ていること自体は間違いではない。同じ条件だと言えるなら、その理由を書けば通す
    if (like && (told.includes("〈") || told.replace(/\s/g, "").length < 40))
      problems.push({
        path: record.path,
        message: `組み立てが、サンプル「${like.name}」とほぼ同じです（${like.shared.join("・")}）。この題材から組み直すか、「サンプルとの関係」に、使う人・決めること・件数のどれが同じで、だからこの組み立てが正しいと言える理由を書きます`,
      });
  }
  for (const [path, parts] of used)
    if (needsRecord(parts) && !covered.has(path))
      problems.push({
        path: name(path),
        message: `設計の記録がありません。npx um-love-ui design new ${name(path)} で作るか、同じ画面の記録の「画面:」に足します`,
      });
  problems.push(...findReused(records));
  const open = records.flatMap((record) => findOpen(record).map((message) => ({ path: record.path, message })));
  return {
    problems,
    open,
    records: records.length,
    screens: [...used].filter(([, parts]) => needsRecord(parts)).length,
  };
}
