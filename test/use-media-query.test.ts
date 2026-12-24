import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";
import { useMediaQuery } from "../src/lib/use-media-query";

test("サーバーで描いても落ちず、当てはまらないものとして描く", () => {
  const Probe = () => createElement("p", null, String(useMediaQuery("(max-width: 40rem)")));
  expect(renderToString(createElement(Probe))).toBe("<p>false</p>");
});
