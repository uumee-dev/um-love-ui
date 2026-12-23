import { describe, expect, it } from "vitest";
import { fragmentShaderOf, shapeIndexOf } from "../src/lib/scene-patterns";
import { createSolid, MAX_EDGES, MIXED_SOLIDS, projectSolids, SOLID_PLACES } from "../src/lib/scene-solids";

describe("背景の図形", () => {
  it.each([
    ["tetrahedron", 6],
    ["cube", 12],
    ["octahedron", 12],
    ["dodecahedron", 30],
    ["icosahedron", 30],
    ["pyramid", 8],
    ["prism", 18],
    ["star", 12],
  ] as const)("%s の辺は %i 本で、いちばん遠い頂点が 1 の距離にある", (solid, count) => {
    const edges = createSolid(solid);
    expect(edges).toHaveLength(count);
    expect(Math.max(...edges.flat().map((point) => Math.hypot(...point)))).toBeCloseTo(1);
  });

  it("画面の上の線分は、置き場の範囲に収まる", () => {
    const solids = MIXED_SOLIDS.map(createSolid);
    for (const time of [0, 20, 400]) {
      const { lines, nears } = projectSolids(solids, time);
      solids.forEach((edges, index) => {
        const from = index * MAX_EDGES * 4;
        const used = lines.slice(from, from + edges.length * 4);
        // シェーダーは、大きさの 1.4 倍より外を調べない
        expect(Math.max(...used.map(Math.abs))).toBeLessThanOrEqual(SOLID_PLACES[index].size * 1.4);
      });
      expect(nears.every((near) => near >= -0.001 && near <= 1.001)).toBe(true);
    }
  });

  it("種類にない形を渡すと、先頭の形になる", () => {
    expect(shapeIndexOf("pillars", "round")).toBe(1);
    expect(shapeIndexOf("pillars", "hexagon")).toBe(0);
    expect(shapeIndexOf("pillars", undefined)).toBe(0);
    expect(shapeIndexOf("lights", "hexagon")).toBe(1);
  });

  it("種類ごとに違うシェーダーを作る", () => {
    const names = ["lights", "slabs", "frames", "solids", "pillars", "tunnel", "blades", "wave", "dots"] as const;
    expect(new Set(names.map(fragmentShaderOf)).size).toBe(names.length);
  });
});
