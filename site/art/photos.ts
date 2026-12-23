/*
 * デモに使う風景の絵。写真のファイルを持たず、SVG を組み立てて data URI にする。
 * 重ねた稜線の色と形だけを替えて、見分けの付く何枚かを作る
 */
const toUri = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;

interface Landscape {
  sky: [string, string];
  sun?: { x: number; y: number; r: number; color: string };
  /** 奥から手前へ重ねる層。[高さ, 起伏, 波の数, 色] */
  layers: [number, number, number, string][];
}

function landscape({ sky, sun, layers }: Landscape, shift = 0) {
  const ridge = ([top, swell, waves, color]: Landscape["layers"][number], order: number) => {
    const points = Array.from({ length: 41 }, (_, index) => {
      const phase = (index / 40) * Math.PI * 2 * waves + order * 1.7 + shift;
      return `${index * 40},${(top + Math.sin(phase) * swell + Math.sin(phase * 2.3) * swell * 0.35).toFixed(0)}`;
    });
    return `<path d="M${points.join(" ")} L1600,900 0,900z" fill="${color}"/>`;
  };
  return toUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900"><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><rect width="1600" height="900" fill="url(#a)"/>${
      sun ? `<circle cx="${sun.x}" cy="${sun.y}" r="${sun.r}" fill="${sun.color}"/>` : ""
    }${layers.map(ridge).join("")}</svg>`,
  );
}

const SCENES = {
  coast: {
    sky: ["#7cc4e8", "#fbe6c8"],
    sun: { x: 1180, y: 300, r: 70, color: "#fff6dd" },
    layers: [
      [470, 4, 1, "#4f9fc4"],
      [560, 6, 2, "#3b83b0"],
      [700, 22, 1.2, "#e8cfa0"],
      [800, 18, 0.8, "#d3b27c"],
    ],
  },
  ridge: {
    sky: ["#20304f", "#d98c86"],
    sun: { x: 460, y: 330, r: 58, color: "#ffd9b0" },
    layers: [
      [420, 90, 1.6, "#6d5d86"],
      [540, 80, 2.1, "#4a4570"],
      [670, 60, 1.4, "#2f3157"],
      [790, 40, 1.8, "#1b1f3c"],
    ],
  },
  forest: {
    sky: ["#bfe0d2", "#eef4df"],
    layers: [
      [430, 40, 5, "#8fbfa3"],
      [540, 46, 6, "#5e9b7c"],
      [660, 42, 7, "#37745a"],
      [780, 36, 6, "#1f4d3c"],
    ],
  },
  dune: {
    sky: ["#f2b36b", "#f9e2b5"],
    sun: { x: 820, y: 250, r: 84, color: "#fff3cf" },
    layers: [
      [500, 50, 0.8, "#e59b56"],
      [620, 70, 0.6, "#cf7a43"],
      [760, 60, 0.9, "#a85a37"],
    ],
  },
  snow: {
    sky: ["#9fb7dc", "#e9eef8"],
    layers: [
      [400, 110, 1.3, "#c9d6ec"],
      [560, 70, 1.8, "#e4ebf7"],
      [710, 40, 1.1, "#f8faff"],
    ],
  },
  lake: {
    sky: ["#a9c9e6", "#f4e6d8"],
    sun: { x: 300, y: 240, r: 52, color: "#fffaf0" },
    layers: [
      [430, 60, 1.7, "#8a9fc0"],
      [520, 30, 2.4, "#5f7aa0"],
      [610, 3, 1, "#8fb3cf"],
      [790, 14, 0.7, "#4f6f8c"],
    ],
  },
  field: {
    sky: ["#cfe3f5", "#fdf3d6"],
    layers: [
      [480, 40, 1.2, "#b9c77a"],
      [580, 34, 1.6, "#d9b95f"],
      [690, 30, 0.9, "#8fa955"],
      [800, 26, 1.4, "#64803f"],
    ],
  },
  night: {
    sky: ["#0b1030", "#4a3a78"],
    sun: { x: 1260, y: 200, r: 46, color: "#fff3d6" },
    layers: [
      [560, 90, 1.3, "#2b2552"],
      [700, 50, 1.9, "#1b1838"],
      [800, 30, 1.1, "#100e24"],
    ],
  },
} satisfies Record<string, Landscape>;

export const PHOTOS = {
  coast: landscape(SCENES.coast),
  ridge: landscape(SCENES.ridge),
  forest: landscape(SCENES.forest),
  dune: landscape(SCENES.dune),
  snow: landscape(SCENES.snow),
  lake: landscape(SCENES.lake),
  field: landscape(SCENES.field),
  night: landscape(SCENES.night),
};

/** 空の色。0 番目は元の絵のまま */
const SKIES: ([string, string] | undefined)[] = [undefined, ["#35507e", "#f0a27c"], ["#8fb6d8", "#f4f1e4"]];

/** 同じ題材の、n 枚目の絵。稜線の位置・太陽の位置・空の色を替える。0 は PHOTOS と同じ絵 */
export function photoShot(id: PhotoId, n: number): string {
  if (n === 0) return PHOTOS[id];
  const scene: Landscape = SCENES[id];
  const sky = SKIES[n % SKIES.length] ?? scene.sky;
  const sun = scene.sun && { ...scene.sun, x: 200 + ((scene.sun.x + n * 370) % 1200) };
  return landscape({ ...scene, sky, sun }, n * 1.3);
}
export type PhotoId = keyof typeof PHOTOS;
