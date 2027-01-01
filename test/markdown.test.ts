import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Markdown } from "../src";

const html = (text: string) => renderToStaticMarkup(createElement(Markdown, null, text));

describe("Markdown", () => {
  it("外へのリンクは別のタブで、脚注はその場で開く", () => {
    expect(html("[a](https://example.com)")).toContain('target="_blank"');
    expect(html("本文[^1]\n\n[^1]: 注")).not.toContain("_blank");
  });
  it("画像は読み込まず、リンクにする", () => {
    expect(html("![図](https://example.com/a.png)")).not.toContain("<img");
    expect(html("![図](https://example.com/a.png)")).toContain('href="https://example.com/a.png"');
  });
  it("HTML と、スクリプトのリンクは通さない", () => {
    expect(html("<b onclick='x'>a</b> [b](javascript:x)")).not.toMatch(/<b |javascript:/);
  });
});
