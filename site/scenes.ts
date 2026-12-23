/** 動く背景（SceneBackground）の図形と形の、画面に出す名前。デモと、背景を決める画面で使う */
export const SCENES = {
  lights: { label: "遠くの灯り", shapes: { circle: "円", hexagon: "六角", diamond: "ひし形", square: "四角" } },
  slabs: { label: "浮かぶ立体", shapes: { plate: "板", cube: "立方体", bar: "棒" } },
  frames: { label: "重なる枠", shapes: { square: "四角", triangle: "三角", hexagon: "六角", circle: "円" } },
  solids: {
    label: "立体の骨組み",
    shapes: {
      mixed: "組み合わせ（指定なし）",
      tetrahedron: "正四面体",
      cube: "立方体",
      octahedron: "正八面体",
      dodecahedron: "正十二面体",
      icosahedron: "正二十面体",
      pyramid: "四角錐",
      prism: "六角柱",
      star: "星形",
    },
  },
  pillars: { label: "並ぶ柱", shapes: { square: "角柱", round: "円柱", plate: "板" } },
  tunnel: { label: "奥へ続く枠", shapes: { square: "四角", triangle: "三角", hexagon: "六角", circle: "円" } },
  blades: { label: "ねじれる羽根", shapes: { plate: "板", bar: "棒", cross: "十字" } },
  wave: { label: "点の波（立体）", shapes: { square: "四角", circle: "円", diamond: "ひし形", cross: "十字" } },
  dots: { label: "点の波（平面）", shapes: { square: "四角", circle: "円", diamond: "ひし形", cross: "十字" } },
};
export type SceneName = keyof typeof SCENES;
export const SCENE_NAMES = Object.keys(SCENES) as SceneName[];

/** その図形で選べる形。先頭が既定 */
export const shapesOf = (name: SceneName) =>
  Object.entries(SCENES[name].shapes).map(([value, label]) => ({ value, label }));

/** 決めた形が、その図形にあればそれを、なければ（決めていないときも）既定の形を返す */
export const shapeIn = (name: SceneName, shape: string | null) =>
  shape !== null && shape in SCENES[name].shapes ? shape : shapesOf(name)[0].value;

/** 決めたぼかしを返す。決めていないときは、部品の既定と同じ値。輪郭のある図形はぼかす */
export const blurIn = (name: SceneName, blur: number | null) => blur ?? (name === "lights" ? 0 : 12);
