import { describe, expect, test } from "vitest";
import { flattenRows } from "../src/lib/table";
import { canMoveInto, treePath, subtreeIds } from "../src/lib/tree";

const TREE = [{ id: "a", name: "a", children: [{ id: "b", name: "b", children: [{ id: "c", name: "c" }] }] }];

describe("tree", () => {
  test("上からの道", () => {
    expect(treePath(TREE, "c").map((node) => node.id)).toEqual(["a", "b", "c"]);
    expect(treePath(TREE, "x")).toEqual([]);
  });
  test("自分と自分の中へは動かせない", () => {
    expect([...subtreeIds(TREE, ["b", "photo"])]).toEqual(["b", "photo", "c"]);
    expect(canMoveInto(TREE, ["b"], "c")).toBe(false);
    expect(canMoveInto(TREE, ["b"], "a")).toBe(true);
  });
});

describe("表の中の行", () => {
  interface Row {
    id: string;
    rows?: Row[];
  }
  const rows: Row[] = [{ id: "f", rows: [{ id: "p" }] }, { id: "q" }];
  const run = (expanded: string[]) =>
    flattenRows(
      rows,
      (row) => row.id,
      (row) => row.rows,
      expanded,
    ).map((item) => `${item.row.id}${item.depth}`);
  test("開いた行の中だけを下に並べる", () => {
    expect(run([])).toEqual(["f0", "q0"]);
    expect(run(["f"])).toEqual(["f0", "p1", "q0"]);
  });
});
