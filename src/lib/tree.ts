/** 入れ子の計算に要る形。TreeNode もそのまま渡せます */
export interface TreeItem {
  id: string;
  name: string;
  children?: readonly TreeItem[];
}

/** 上の階層から id までの並び。無ければ [] */
export function treePath<Node extends TreeItem>(nodes: readonly Node[], id: string): Node[] {
  for (const node of nodes) {
    if (node.id === id) return [node];
    const rest = treePath((node.children ?? []) as readonly Node[], id);
    if (rest.length > 0) return [node, ...rest];
  }
  return [];
}

/** ids の項目と、その中のすべて。木にない id は、そのまま含めます */
export function subtreeIds(nodes: readonly TreeItem[], ids: readonly string[]): Set<string> {
  const found = new Set(ids);
  const walk = (nodes: readonly TreeItem[], isInside: boolean) => {
    for (const node of nodes) {
      const isIn = isInside || found.has(node.id);
      if (isIn) found.add(node.id);
      walk(node.children ?? [], isIn);
    }
  };
  walk(nodes, false);
  return found;
}

/** ids を to へ動かせるか。自分と自分の中へは動かせません */
export const canMoveInto = (nodes: readonly TreeItem[], ids: readonly string[], to: string) =>
  !subtreeIds(nodes, ids).has(to);
