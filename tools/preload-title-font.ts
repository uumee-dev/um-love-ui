import { readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import type { Plugin } from "vite";
import { facesFor } from "../site/font-faces";
import { translate } from "./english";

const FONT = resolve(import.meta.dirname, "../node_modules/@fontsource/line-seed-jp");
const HOME = resolve(import.meta.dirname, "../site/pages/HomePage.tsx");

/** 字を出すのに使う書体のファイル */
export function fontFilesFor(text: string, css: string): string[] {
  const faces = [...css.matchAll(/url\(\.\/files\/([^)]+\.woff2)\)[^}]*?unicode-range:\s*([^;}]+)/g)].map(
    ([, file, unicodeRange]) => ({ file, unicodeRange }),
  );
  return facesFor(text, faces).map(({ file }) => file);
}

/** トップページの見出しの字。タグの外の字だけを、空白を除いて取り出す */
export function homeTitle(source: string): string {
  const title = /<h1>([\s\S]*?)<\/h1>/.exec(source)?.[1];
  if (!title) throw new Error("HomePage.tsx に <h1> がありません");
  return [...title.matchAll(/(?:^|>)([^<>]*)/g)].map(([, text]) => text.replace(/\s+/g, "")).join("");
}

/** 日本語版と英語版の、トップページのソース */
export function homeSource(isEnglish: boolean): string {
  const source = readFileSync(HOME, "utf8");
  return isEnglish ? translate(HOME, source).code : source;
}

/**
 * トップページの見出しに使う書体を、HTML を読んだ時点で取りに行かせる。
 * 何もしないと、スクリプトが見出しを作ってから取りに行くので、その分、仮の書体の時間が長くなる
 */
export function preloadTitleFont(): Plugin {
  return {
    name: "preload-title-font",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(_html, { bundle, path }) {
        const title = homeTitle(homeSource(path.startsWith("/en/")));
        const files = fontFilesFor(title, readFileSync(`${FONT}/800.css`, "utf8"));
        const built = Object.values(bundle ?? {});
        return files.map((file) => {
          const asset = built.find(
            (item) => item.type === "asset" && item.names.some((name) => basename(name) === file),
          );
          if (!asset) throw new Error(`${file} が、ビルドしたファイルの中にありません`);
          return {
            tag: "link",
            attrs: { rel: "preload", as: "font", type: "font/woff2", crossorigin: "", href: `/${asset.fileName}` },
            injectTo: "head-prepend",
          };
        });
      },
    },
  };
}
