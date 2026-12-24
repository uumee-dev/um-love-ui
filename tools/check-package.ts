/**
 * 配るファイルを固めて、空のアプリに npm で入れ、使えるかを確かめる（mise run package）。
 * リポジトリの中では動くのに、入れると動かない（ファイルの入れ忘れ、exports や bin の書き間違い、依存の書き忘れ）を見つける。
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const { name, version, devDependencies } = JSON.parse(readFileSync("package.json", "utf8")) as {
  name: string;
  version: string;
  devDependencies: Record<string, string>;
};
const folder = mkdtempSync(join(tmpdir(), "um-love-ui-package-"));
const run = (cwd: string, command: string, ...args: string[]) =>
  execFileSync(command, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });

const MAIN = `import "${name}/fonts.css";
import "${name}/styles.css";
import { createRoot } from "react-dom/client";
import { applyCachedTheme, Button, Input, ThemeProvider, toast, ToastProvider } from "${name}";
applyCachedTheme();
createRoot(document.getElementById("root")!).render(
  <ThemeProvider><ToastProvider>
    <Input label="名前" />
    <Button variant="solid" onClick={() => toast.success("作りました")}>作る</Button>
  </ToastProvider></ThemeProvider>,
);
`;

try {
  run(".", "npm", "pack", "--silent", "--pack-destination", folder);
  const app = join(folder, "app");
  mkdirSync(join(app, "src"), { recursive: true });
  writeFileSync(join(app, "package.json"), JSON.stringify({ name: "app", private: true, type: "module" }));
  writeFileSync(join(app, "index.html"), '<div id="root"></div><script type="module" src="/src/main.tsx"></script>');
  writeFileSync(join(app, "src/main.tsx"), MAIN);
  writeFileSync(
    join(app, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        strict: true,
        noEmit: true,
        jsx: "react-jsx",
        module: "esnext",
        moduleResolution: "bundler",
        target: "es2023",
        lib: ["es2023", "dom"],
        types: ["vite/client"],
      },
      include: ["src"],
    }),
  );
  const tools = ["react", "react-dom", "vite", "typescript", "@types/react", "@types/react-dom"];
  run(
    app,
    "npm",
    "install",
    "--silent",
    "--no-audit",
    "--no-fund",
    `../${name.replace("@", "").replace("/", "-")}-${version}.tgz`,
    ...tools.map((tool) => `${tool}@${devDependencies[tool]}`),
  );
  run(app, "npx", "tsc");
  run(app, "npx", "vite", "build", "--logLevel", "error");
  if (!run(app, "npx", "um-love-ui", "design").startsWith("# 画面の決め方"))
    throw new Error("um-love-ui design が動きません");
  if (!run(app, "npx", "um-love-ui", "design", "--lang", "en").startsWith("# Designing a screen"))
    throw new Error("um-love-ui design --lang en が動きません");
  if (!run(app, "npx", "um-love-ui", "design", "parts", "--lang", "en").startsWith("# When to use each component"))
    throw new Error("um-love-ui design parts --lang en が動きません");
  console.log(`${name}@${version} を空のアプリに入れて、型・ビルド・コマンドが通りました`);
} finally {
  rmSync(folder, { recursive: true, force: true });
}
