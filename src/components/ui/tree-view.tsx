import { Collapsible } from "@base-ui/react/collapsible";
import { cn } from "cn";
import { ChevronRight } from "lucide-react";
import type { CSSProperties, ReactNode, Ref } from "react";
import { useValue } from "../../lib/use-value";
import { type Unit, unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";
import { type LinkRender, PressFace } from "./press-face";

/** 利用者が決める色。決まった 6 色（tone）と違うので、色の値をそのまま受け取る */
const colorStyle = (color?: string | null) =>
  color ? ({ "--tone": color, "--tone-ink": color } as CSSProperties) : undefined;

/** GroupCard に付ける属性。アプリのドラッグと複数の選択が使います */
interface GroupCardItemProps {
  /** カードの要素への参照 */
  ref?: Ref<HTMLDivElement>;
  /** つかんで動かしている間、薄くします */
  isDragging?: boolean;
  /** 落とす先になっている間、縁を光らせます */
  isDropTarget?: boolean;
  /** カードに付ける印（data-entry など） */
  [name: `data-${string}`]: string | undefined;
}

interface GroupCardProps {
  /** まとまりの名前（部署・分類・フォルダなど） */
  name: string;
  /** 中に入っている数 */
  count?: number;
  /** 数の単位（「人」「点」など） */
  unit?: Unit;
  /** 数の代わりに名前の下に出す補足（責任者・更新日など） */
  note?: ReactNode;
  /** 左に出すアイコン。省くと、名前の 1 文字目を出します */
  icon?: ReactNode;
  /** 利用者が選んだ色（"#7c3aed" の形。ColorInput の値） */
  color?: string | null;
  /** 選んでいるか */
  selected?: boolean;
  /** カードをクリックしたときに呼びます */
  onOpen?: () => void;
  /** カードをリンクにするときの要素（<a href="…" /> やルーターのリンク） */
  render?: LinkRender;
  /** 右に置く操作（Menu など） */
  action?: ReactNode;
  /** まとまりの id。渡すと、DragMove の中で落とし先になります */
  id?: string;
  /** DragMove の中で、このカードもつかんで動かせるようにします（id が要ります） */
  movable?: boolean;
  /** クリックしたときの動きの、読み上げの名前。省くと、名前と数を読みます */
  openLabel?: string;
  /** DragMove を使わず、アプリのドラッグや複数の選択と組み合わせるときに、カードに付ける属性です */
  itemProps?: GroupCardItemProps;
}

/** 中にものが入るまとまり 1 つです。ほかのカードと同じ一覧に並べられます */
export function GroupCard({
  name,
  count,
  unit = useMessages().unit,
  note,
  icon,
  color,
  selected = false,
  onOpen,
  render,
  action,
  id,
  movable = false,
  openLabel,
  itemProps,
}: GroupCardProps) {
  const { isDragging = false, isDropTarget = false, ...item } = itemProps ?? {};
  const words = useMessages();
  const sub = note ?? (count === undefined ? undefined : words.count(count, unitFor(unit, count)));
  return (
    <div
      {...item}
      data-drop-id={id}
      data-drop-label={name}
      data-drag-id={movable ? id : undefined}
      data-tone={color ? "neutral" : "primary"}
      style={colorStyle(color)}
      className={cn(
        "surface flex min-w-0 items-center transition-[background-color,box-shadow] duration-(--duration-base) hover:bg-field hover:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary-ink)_70%,transparent)]",
        selected && "tone-picked",
        isDragging && "opacity-50",
        isDropTarget && "tone-lit",
      )}
    >
      <PressFace
        render={render}
        title={name}
        aria-label={openLabel}
        aria-current={selected || undefined}
        onClick={onOpen}
        className="focus-ring flex min-w-0 flex-1 items-center gap-3 rounded-xl p-3 text-left"
      >
        <span
          aria-hidden
          className="tone-tile flex size-10 shrink-0 items-center justify-center rounded-lg [&_svg]:size-5"
        >
          {icon ?? <span className="font-bold text-base">{[...name][0]}</span>}
        </span>
        <span className="min-w-0 flex-1">
          <span className="touch-full block truncate font-bold text-sm">{name}</span>
          {sub !== undefined && (
            <span className="block truncate text-muted-foreground text-xs tabular-nums">{sub}</span>
          )}
        </span>
      </PressFace>
      {action && <span className="pr-2">{action}</span>}
    </div>
  );
}

export interface TreeNode {
  /** 項目を見分ける id */
  id: string;
  /** 項目の名前 */
  name: string;
  /** 中に入っている数 */
  count?: number;
  /** 名前の左に出すアイコン */
  icon?: ReactNode;
  /** アイコンの色 */
  color?: string | null;
  children?: readonly TreeNode[];
  /** 選べない（移動先にできないなど） */
  disabled?: boolean;
  /** 名前の右に出す短い補足（「現在の場所」など） */
  note?: string;
  /** movable の木でも、つかんで動かせない（「すべて」のような、まとめの行） */
  fixed?: boolean;
}

interface TreeViewProps {
  /** いちばん上の階層の項目 */
  nodes: readonly TreeNode[];
  /** いま開いている項目の id */
  value: string | null;
  onValueChange: (id: string) => void;
  /** 中を広げている項目の id */
  expanded?: readonly string[];
  /** 最初に中を広げておく項目の id */
  defaultExpanded?: readonly string[];
  /** 広げている項目が変わったときに呼びます */
  onExpandedChange?: (expanded: string[]) => void;
  /** 何の階層か（読み上げ用） */
  label?: string;
  /** icon を持たない項目に出すアイコン。関数で渡すと、中を広げたときに形を変えられます */
  icon?: ReactNode | ((isOpen: boolean) => ReactNode);
  /** 項目がないときの文 */
  emptyText?: string;
  /** DragMove の中で、項目をつかんで動かせるようにします。落とし先には、いつもなります */
  movable?: boolean;
  /** 開くのではなく、1 つを選んで後で決める木にします（移動先など）。読み上げが、選択肢になります */
  isChoice?: boolean;
}

/** 入れ子の一覧です。左の印で中を広げ、名前をクリックすると開きます */
export function TreeView({
  nodes,
  value,
  onValueChange,
  expanded,
  defaultExpanded = [],
  onExpandedChange,
  label = useMessages().treeView.label,
  icon,
  emptyText = useMessages().treeView.empty,
  movable = false,
  isChoice = false,
}: TreeViewProps) {
  const words = useMessages();
  const [opened, setOpened] = useValue<readonly string[]>(expanded, defaultExpanded, (next) =>
    onExpandedChange?.([...next]),
  );
  const branch = (items: readonly TreeNode[], depth: number) =>
    items.map((node) => {
      const isOpen = opened.includes(node.id);
      const hasChildren = (node.children?.length ?? 0) > 0;
      const isCurrent = node.id === value;
      const mark = node.icon ?? (typeof icon === "function" ? icon(isOpen) : icon);
      return (
        <li key={node.id}>
          <div
            data-drop-id={node.disabled ? undefined : node.id}
            data-drop-label={node.name}
            data-drag-id={movable && !node.fixed ? node.id : undefined}
            data-tone="primary"
            style={{ paddingLeft: `${depth * 1.25}rem` }}
            className={cn(
              "flex h-10 items-center rounded-md pr-1 transition-[background-color,box-shadow] duration-(--duration-base)",
              isCurrent ? "tone-chosen" : !node.disabled && "row-glow",
            )}
          >
            {hasChildren ? (
              <button
                type="button"
                aria-label={(isOpen ? words.treeView.collapse : words.treeView.expand)(node.name)}
                aria-expanded={isOpen}
                onClick={() => setOpened(isOpen ? opened.filter((id) => id !== node.id) : [...opened, node.id])}
                className="focus-ring flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
              >
                <ChevronRight
                  className={cn("size-4 transition-[rotate] duration-(--duration-base)", isOpen && "rotate-90")}
                />
              </button>
            ) : (
              <span className="w-8 shrink-0" />
            )}
            <button
              type="button"
              title={node.name}
              role={isChoice ? "radio" : undefined}
              aria-checked={isChoice ? isCurrent : undefined}
              aria-current={(!isChoice && isCurrent) || undefined}
              onClick={() => onValueChange(node.id)}
              disabled={node.disabled}
              className="focus-ring flex h-full min-w-0 flex-1 items-center gap-2.5 rounded-md pr-2 text-left text-sm disabled:opacity-45"
            >
              {mark && (
                <span
                  aria-hidden
                  style={{ color: node.color ?? undefined }}
                  className="text-muted-foreground [&_svg]:size-4"
                >
                  {mark}
                </span>
              )}
              <span className={cn("touch-full min-w-0 flex-1 truncate", isCurrent && "font-bold")}>{node.name}</span>
              {node.note && <span className="text-muted-foreground text-xs">{node.note}</span>}
              {node.count !== undefined && <span className="count-chip">{node.count}</span>}
            </button>
          </div>
          {hasChildren && (
            <Collapsible.Root open={isOpen}>
              {/* 親の印から線を下ろして、どこまでが中身かを示す */}
              <Collapsible.Panel
                render={<ul />}
                style={{ "--guide": `${depth * 1.25 + 1}rem` } as CSSProperties}
                className="relative h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-(--duration-base) ease-standard before:absolute before:inset-y-1 before:left-(--guide) before:w-px before:bg-border data-ending-style:h-0 data-starting-style:h-0 data-ending-style:opacity-0 data-starting-style:opacity-0"
              >
                {branch(node.children ?? [], depth + 1)}
              </Collapsible.Panel>
            </Collapsible.Root>
          )}
        </li>
      );
    });
  const Root = isChoice ? "div" : "nav";
  return (
    <Root role={isChoice ? "radiogroup" : undefined} aria-label={label} className="w-full">
      {nodes.length === 0 ? (
        <p className="px-2 py-3 text-muted-foreground text-sm">{emptyText}</p>
      ) : (
        <ul className="flex flex-col">{branch(nodes, 0)}</ul>
      )}
    </Root>
  );
}
