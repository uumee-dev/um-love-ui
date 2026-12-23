import { describe, expect, it } from "vitest";
import { declarationsIn } from "../site/catalog/source";

// デモのコードは、デモのファイルの宣言を原文のまま切り出す。宣言の途中で切れると、コードの表示が壊れる
describe("declarationsIn", () => {
  it("引数を折り返した関数を、本体の終わりまで読む", () => {
    const raw = [
      "function Sample(",
      "  props: { label: string },",
      ") {",
      "  return <p>{props.label}</p>;",
      "}",
      "",
      "const NEXT = 1;",
    ].join("\n");
    const decls = declarationsIn(raw);
    expect(decls.get("Sample")?.code.split("\n")).toHaveLength(5);
    expect(decls.get("NEXT")?.code).toBe("const NEXT = 1;");
  });

  it("複数行のテンプレートリテラルを、閉じるまで読む（中の行を宣言と取り違えない）", () => {
    const raw = [
      'const BEFORE = `import { a } from "./a";',
      "",
      "export function inner() {",
      "  return a;",
      "}",
      "`;",
      "",
      "function Demo() {",
      "  return BEFORE;",
      "}",
    ].join("\n");
    const decls = declarationsIn(raw);
    expect(decls.get("BEFORE")?.code.split("\n")).toHaveLength(6);
    expect(decls.has("inner")).toBe(false);
    expect(decls.get("Demo")?.code.split("\n")).toHaveLength(3);
  });

  it("1 行の宣言と、行頭の閉じ括弧で終わる宣言", () => {
    const raw = ["const A = 1;", "const LIST = [", "  1,", "  2,", "];", "interface B {", "  x: number;", "}"].join(
      "\n",
    );
    const decls = declarationsIn(raw);
    expect(decls.get("A")?.code).toBe("const A = 1;");
    expect(decls.get("LIST")?.code.split("\n")).toHaveLength(4);
    expect(decls.get("B")?.code.split("\n")).toHaveLength(3);
  });
});
