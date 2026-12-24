import { existsSync, readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { format } from "oxfmt";
import type { Plugin } from "vite";
import { dictionaryFile, ROOT, translate } from "./english";

const SITE = resolve(ROOT, "site");

const split = (id: string) => {
  const [file, query = ""] = id.split("?");
  return { file, params: query.split("&").filter(Boolean) };
};
const isScript = (file: string) => /\.tsx?$/.test(file);

/**
 * サイトの英語版。入口（en/index.html）が読む main.tsx?en から、?en を site/ の中の import に引き継ぎ、中身を英語に置き換えて渡す。
 * src/ とスタイルは、日本語版と同じものを使う。?raw（「コードを表示」と Props の表が読む原文）も、英語にしてから渡す
 */
export function englishSite(): Plugin {
  let isBuild = false;
  return {
    name: "english-site",
    enforce: "pre",
    configResolved(config) {
      isBuild = config.command === "build";
    },
    async resolveId(source, importer, options) {
      if (!importer || !split(importer).params.includes("en") || !/^\.{0,2}\//.test(source)) return null;
      const resolved = await this.resolve(source, importer, { ...options, skipSelf: true });
      if (!resolved || resolved.external) return resolved;
      const { file, params } = split(resolved.id);
      const isTarget = isScript(file) && (file.startsWith(`${SITE}/`) || params.includes("raw"));
      if (!isTarget || params.includes("en")) return resolved;
      return { ...resolved, id: `${file}?${[...params, "en"].join("&")}` };
    },
    async load(id) {
      const { file, params } = split(id);
      if (!params.includes("en") || !isScript(file)) return null;
      const { code, missing } = translate(file, readFileSync(file, "utf8"));
      this.addWatchFile(file);
      // 日本語のないファイルには、辞書がない
      if (existsSync(dictionaryFile(file))) this.addWatchFile(dictionaryFile(file));
      // src/ で画面に出るのは、Props の説明（コメント）だけ。足りないものは test/english.test.ts が見つける
      if (missing.length > 0 && file.startsWith(`${SITE}/`)) {
        const message = `${relative(ROOT, dictionaryFile(file))} に英語がありません:\n${missing.join("\n")}`;
        if (isBuild) this.error(message);
        this.warn(message);
      }
      if (!params.includes("raw")) return code;
      // 「コードを表示」は、整形したソースを当てにして切り出す。英語にして変わった行の長さを、そろえ直す
      const formatted = await format(file, code, { printWidth: 120 });
      return `export default ${JSON.stringify(formatted.code)};`;
    },
  };
}
