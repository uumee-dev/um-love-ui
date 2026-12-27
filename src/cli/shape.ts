/*
 * 画面のファイルから、組み立てに使っているコンポーネントを読み取り、サンプルの写しを見つける。
 * 見た目の細部ではなく、「どの役目の面を並べたか」だけを比べる
 */

/** 画面の骨組みになるもの。これを使うファイルは、設計の記録が要る。AppFrame も入れるので、骨組みを自作した画面も、記録なしでは通らない */
const FRAMES = [
  "AppFrame",
  "SidePanel",
  "ListDetail",
  "Splitter",
  "AsidePanel",
  "DataTable",
  "LogList",
  "MessageList",
  "PageHeader",
];
/** 骨組みと一緒に、画面の組み立てを決めるもの */
const PARTS = [
  ...FRAMES.filter((name) => name !== "PageHeader" && name !== "AppFrame"),
  "DetailPane",
  "ListToolbar",
  "SavedViews",
  "TreeView",
  "CardGrid",
  "MediaCard",
  "ListItem",
  "SwitchCard",
  "Composer",
  "StatGroup",
  "BarList",
  "Timeline",
  "TaskList",
  "Tabs",
  "Calendar",
  "Steps",
  "FlowDiagram",
  "Form",
  "ActionBar",
  "SaveBar",
  "ReorderList",
  "ApprovalCard",
];
/** 開いて閉じる面 */
const CLOSABLE = ["ListDetail", "AsidePanel", "Dialog", "Sheet", "Popover", "ImageViewer"];

export interface Shape {
  /** サンプルの画面の名前 */
  name: string;
  nameEn: string;
  parts: readonly string[];
}

/** um-love-ui から import した名前のうち、画面に出しているもの */
export function usedParts(source: string): Set<string> {
  const used = new Set<string>();
  for (const match of source.matchAll(/import\s*\{([^}]*)\}\s*from\s*["'](?:um-love-ui|@uumee\/um-love-ui)["']/g))
    for (const item of match[1].split(",")) {
      const [name, alias = name] = item
        .replace(/^\s*type\s.*/, "")
        .trim()
        .split(/\s+as\s+/);
      if (name && new RegExp(`<${alias}[\\s/>]`).test(source)) used.add(name);
    }
  return used;
}

export const needsRecord = (used: ReadonlySet<string>) => FRAMES.some((name) => used.has(name));
export const usesClosable = (used: ReadonlySet<string>) => CLOSABLE.some((name) => used.has(name));
export const partsOf = (used: ReadonlySet<string>) => PARTS.filter((name) => used.has(name));

/**
 * 組み立てがいちばん似ているサンプル。3 つ以上が重なり、少ない側の 7 割以上を占めるときに返す
 * （サンプルから機能を減らしただけのものも、写しとして見つける）
 */
export function nearest(parts: readonly string[], samples: readonly Shape[]) {
  let best: { name: string; nameEn: string; shared: string[]; rate: number } | null = null;
  for (const sample of samples) {
    const shared = sample.parts.filter((name) => parts.includes(name));
    const rate = shared.length / Math.max(1, Math.min(parts.length, sample.parts.length));
    if (shared.length < 3 || rate < 0.7) continue;
    if (!best || rate > best.rate || (rate === best.rate && shared.length > best.shared.length))
      best = { name: sample.name, nameEn: sample.nameEn, shared, rate };
  }
  return best;
}
