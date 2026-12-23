import type { FileKey } from "./source";
import type { DemoMap } from "./types";

/** デモのファイル。開いたときに読む */
const FILES: Record<FileKey, () => Promise<{ demos: DemoMap }>> = {
  records: () => import("./records"),
  media: () => import("./media"),
  compare: () => import("./compare"),
  browse: () => import("./browse"),
  tree: () => import("./tree"),
  frame: () => import("./frame"),
  action: () => import("./action"),
  input: () => import("./input"),
  display: () => import("./display"),
  overlay: () => import("./overlay"),
};

export const loadDemos = (file: FileKey): Promise<DemoMap> => FILES[file]().then((module) => module.demos);
