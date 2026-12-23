/** SceneBackground の `solids` に使う立体。頂点と辺を計算で作り、回して画面の上の線分にする */
const SOLIDS = [
  "tetrahedron",
  "cube",
  "octahedron",
  "dodecahedron",
  "icosahedron",
  "pyramid",
  "prism",
  "star",
] as const;

export type SceneSolid = (typeof SOLIDS)[number];

export const isSolid = (shape: string | undefined): shape is SceneSolid => SOLIDS.some((solid) => solid === shape);

type Point = [number, number, number];
type Edge = [Point, Point];

/** 1 つの立体の辺の数の上限（正十二面体と正二十面体の 30）。シェーダーの配列の大きさと合わせる */
export const MAX_EDGES = 30;

const GOLDEN = (1 + Math.sqrt(5)) / 2;
const SIGNS = [-1, 1];
const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** 辺の長さがすべて同じ立体は、いちばん近い頂点どうしを結ぶと辺になる */
function connect(points: Point[]): Edge[] {
  const pairs = points.flatMap((from, i) => points.slice(i + 1).map((to): Edge => [from, to]));
  const shortest = Math.min(...pairs.map(([from, to]) => distance(from, to)));
  return pairs.filter(([from, to]) => distance(from, to) < shortest * 1.01);
}

const cube = SIGNS.flatMap((x) => SIGNS.flatMap((y) => SIGNS.map((z): Point => [x, y, z])));
/** 座標の 3 つの軸を順に入れ替える */
const cycle = ([x, y, z]: Point): Point[] => [
  [x, y, z],
  [y, z, x],
  [z, x, y],
];
const tetrahedron = (side: number) => cube.filter(([x, y, z]) => x * y * z === side);
const hexagon = (y: number) =>
  Array.from({ length: 6 }, (_, i): Point => [Math.cos((i * Math.PI) / 3), y, Math.sin((i * Math.PI) / 3)]);

function edgesOf(solid: SceneSolid): Edge[] {
  switch (solid) {
    case "tetrahedron":
      return connect(tetrahedron(1));
    case "cube":
      return connect(cube);
    case "octahedron":
      return connect(SIGNS.flatMap((x) => cycle([x, 0, 0])));
    case "dodecahedron":
      return connect([...cube, ...SIGNS.flatMap((a) => SIGNS.flatMap((b) => cycle([0, a / GOLDEN, b * GOLDEN])))]);
    case "icosahedron":
      return connect(SIGNS.flatMap((a) => SIGNS.flatMap((b) => cycle([0, a, b * GOLDEN]))));
    case "pyramid":
      return connect([...SIGNS.flatMap((x) => SIGNS.map((z): Point => [x, -0.5, z])), [0, Math.SQRT2 - 0.5, 0]]);
    case "prism":
      return connect([...hexagon(-0.5), ...hexagon(0.5)]);
    case "star":
      return [...connect(tetrahedron(1)), ...connect(tetrahedron(-1))];
  }
}

/** 中心から頂点までの長さを 1 にそろえた辺 */
export function createSolid(solid: SceneSolid): Edge[] {
  const edges = edgesOf(solid);
  const radius = Math.max(...edges.flat().map((point) => Math.hypot(...point)));
  const fit = ([x, y, z]: Point): Point => [x / radius, y / radius, z / radius];
  return edges.map(([from, to]) => [fit(from), fit(to)]);
}

/** 縦の軸と横の軸で回す */
function turn([x, y, z]: Point, pitch: number, yaw: number): Point {
  const across = x * Math.cos(yaw) + z * Math.sin(yaw);
  const depth = z * Math.cos(yaw) - x * Math.sin(yaw);
  return [across, y * Math.cos(pitch) - depth * Math.sin(pitch), y * Math.sin(pitch) + depth * Math.cos(pitch)];
}

/** 置く場所。x は画面の端を 1、y と大きさは画面の高さの半分を 1 とする。2 つ目は 1 つ目の中で逆に回る */
export const SOLID_PLACES = [
  { x: 0.52, y: 0.05, size: 0.98, spin: 1 },
  { x: 0.52, y: 0.05, size: 0.5, spin: -1 },
  { x: -0.78, y: -0.6, size: 0.6, spin: 1 },
];

/** 立体を 1 つずつ変えるときの組み合わせ */
export const MIXED_SOLIDS: SceneSolid[] = ["cube", "octahedron", "icosahedron"];

/** その時刻の辺を、画面の上の線分（x, y, x, y）と、両端の近さ（0〜1）にする */
export function projectSolids(solids: Edge[][], time: number) {
  const lines = new Float32Array(solids.length * MAX_EDGES * 4);
  const nears = new Float32Array(solids.length * MAX_EDGES * 2);
  solids.forEach((edges, index) => {
    const { size, spin } = SOLID_PLACES[index];
    edges.forEach((edge, i) => {
      edge.forEach((point, end) => {
        const [x, y, z] = turn(point, time * 0.06 + index, time * 0.08 * spin + index * 2);
        const zoom = (size * 4) / (4 + z);
        const at = index * MAX_EDGES + i;
        lines.set([x * zoom, y * zoom], at * 4 + end * 2);
        nears[at * 2 + end] = 0.5 - z * 0.5;
      });
    });
  });
  return { lines, nears };
}
