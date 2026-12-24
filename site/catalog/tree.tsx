import {
  Breadcrumbs,
  Button,
  canMoveInto,
  CardGrid,
  DataTable,
  DragMove,
  GroupCard,
  GroupDeleteDialog,
  GroupDialog,
  IconButton,
  Input,
  Menu,
  MoveDialog,
  ToggleGroup,
  Stack,
  Text,
  toast,
  type TreeNode,
  type Unit,
  TreeView,
  treePath,
} from "@uumee/um-love-ui";
import { Building2, Ellipsis, FileText, Folder, Package, Pencil, Plus, Trash2, UserRound } from "lucide-react";
import { type ReactNode, useState } from "react";
import { DemoRow } from "./Demo";
import type { DemoMap } from "./types";

interface Entry {
  id: string;
  name: string;
  /** 入っているまとまり。いちばん上は null */
  parent: string | null;
  isGroup: boolean;
}

/** 用途ごとに違うのは、この値だけ。コンポーネントの使い方は同じです */
interface Domain {
  /** まとまりの呼び方 */
  noun: string;
  /** 中身の単位 */
  unit: Unit;
  /** まとまりの削除の呼び方 */
  actionName: string;
  icon: ReactNode;
  itemIcon: ReactNode;
  entries: Entry[];
}

const group = (id: string, name: string, parent: string | null): Entry => ({ id, name, parent, isGroup: true });
const item = (id: string, name: string, parent: string): Entry => ({ id, name, parent, isGroup: false });

const DOMAINS = {
  files: {
    noun: "フォルダ",
    unit: "件",
    actionName: "削除",
    icon: <Folder />,
    itemIcon: <FileText />,
    entries: [
      group("root", "すべて", null),
      group("a", "契約書", "root"),
      group("a1", "2026 年度", "a"),
      group("b", "図面", "root"),
      item("i1", "見積書.pdf", "root"),
      item("i2", "議事録.docx", "root"),
      item("i3", "保守契約.pdf", "a1"),
    ],
  },
  org: {
    noun: "部署",
    unit: "人",
    actionName: "廃止",
    icon: <Building2 />,
    itemIcon: <UserRound />,
    entries: [
      group("root", "全社", null),
      group("a", "営業部", "root"),
      group("a1", "東日本営業課", "a"),
      group("b", "開発部", "root"),
      item("i1", "佐藤 花子", "root"),
      item("i2", "鈴木 一郎", "root"),
      item("i3", "田中 美咲", "a1"),
    ],
  },
  goods: {
    noun: "分類",
    unit: "点",
    actionName: "削除",
    icon: <Package />,
    itemIcon: <Package />,
    entries: [
      group("root", "すべての商品", null),
      group("a", "文具", "root"),
      group("a1", "ノート", "a"),
      group("b", "家具", "root"),
      item("i1", "万年筆", "root"),
      item("i2", "木の椅子", "root"),
      item("i3", "A5 ノート", "a1"),
    ],
  },
} satisfies Record<string, Domain>;

type DomainKey = keyof typeof DOMAINS;

/** 上の切り替えで、同じ組み立てを 3 つの用途に使います */
function Uses({ children }: { children: (domain: Domain) => ReactNode }) {
  const [key, setKey] = useState<DomainKey>("files");
  return (
    <Stack>
      <ToggleGroup
        aria-label="用途"
        options={[
          { value: "files", label: "ファイル整理" },
          { value: "org", label: "会社の部署" },
          { value: "goods", label: "商品の分類" },
        ]}
        value={key}
        onValueChange={(next) => setKey(next as DomainKey)}
      />
      <Stack key={key}>{children(DOMAINS[key])}</Stack>
    </Stack>
  );
}

const childrenOf = (entries: readonly Entry[], id: string) => entries.filter((entry) => entry.parent === id);

const treeOf = (entries: readonly Entry[], parent: string | null = null): TreeNode[] =>
  entries
    .filter((entry) => entry.isGroup && entry.parent === parent)
    .map((entry) => ({
      id: entry.id,
      name: entry.name,
      count: childrenOf(entries, entry.id).length,
      fixed: parent === null,
      children: treeOf(entries, entry.id),
    }));

/** いま入っている所へは落とせないようにする */
const canDropInto = (entries: readonly Entry[], tree: TreeNode[], ids: readonly string[], to: string) =>
  canMoveInto(tree, ids, to) && ids.some((id) => entries.find((entry) => entry.id === id)?.parent !== to);

/** 移動を覚えて、通知の「元に戻す」で取り消せるようにする */
function useEntries(domain: Domain) {
  const [entries, setEntries] = useState(domain.entries);
  const tree = treeOf(entries);
  const move = (ids: readonly string[], to: string) => {
    const before = entries;
    setEntries(entries.map((entry) => (ids.includes(entry.id) ? { ...entry, parent: to } : entry)));
    toast.success(`${ids.length} ${domain.unit}を「${treePath(tree, to).at(-1)?.name}」に移しました`, {
      action: { label: "元に戻す", onClick: () => setEntries(before) },
    });
  };
  return { entries, setEntries, tree, move };
}

function TreeBody({ domain }: { domain: Domain }) {
  const [value, setValue] = useState("a");
  const tree = treeOf(domain.entries);
  return (
    <>
      <CardGrid min={14}>
        {childrenOf(domain.entries, "root")
          .filter((entry) => entry.isGroup)
          .map((entry) => (
            <GroupCard
              key={entry.id}
              name={entry.name}
              count={childrenOf(domain.entries, entry.id).length}
              unit={domain.unit}
              icon={domain.icon}
              selected={value === entry.id}
              onOpen={() => setValue(entry.id)}
              action={
                <Menu
                  align="end"
                  trigger={<IconButton label={`${domain.noun}の操作`} icon={<Ellipsis />} size="sm" />}
                  items={[
                    {
                      label: "名前を変更",
                      icon: <Pencil />,
                      onSelect: () => toast.info(`「${entry.name}」の名前を変更します`),
                    },
                    "separator",
                    {
                      label: domain.actionName,
                      icon: <Trash2 />,
                      danger: true,
                      onSelect: () => toast.success(`「${entry.name}」を${domain.actionName}しました`),
                    },
                  ]}
                />
              }
            />
          ))}
      </CardGrid>
      <div style={{ maxWidth: "20rem" }}>
        <TreeView
          label={domain.noun}
          nodes={tree}
          icon={domain.icon}
          value={value}
          onValueChange={setValue}
          defaultExpanded={["root", "a"]}
        />
      </div>
    </>
  );
}

function TreeDemo() {
  return (
    <DemoRow label="カードと入れ子の一覧" note="呼び方・単位・アイコンは、用途の側で決めます。" column>
      <Uses>{(domain) => <TreeBody domain={domain} />}</Uses>
    </DemoRow>
  );
}

function DragBody({ domain }: { domain: Domain }) {
  const { entries, tree, move } = useEntries(domain);
  const [current, setCurrent] = useState("root");
  const [selected, setSelected] = useState<string[]>([]);
  const inside = childrenOf(entries, current);
  return (
    <DragMove
      unit={domain.unit}
      onMove={(ids, to) => {
        move(ids, to);
        setSelected([]);
      }}
      canDrop={(ids, to) => canDropInto(entries, tree, ids, to)}
      idsOf={(id) => (selected.includes(id) ? selected : [id])}
    >
      <Stack>
        <Breadcrumbs
          items={treePath(tree, current).map((node) => ({ id: node.id, label: node.name }))}
          onOpen={setCurrent}
        />
        <TreeView
          label={domain.noun}
          nodes={tree}
          icon={domain.icon}
          value={current}
          onValueChange={setCurrent}
          defaultExpanded={["root", "a"]}
          movable
        />
        <CardGrid min={12} gap="sm">
          {inside.map((entry) =>
            entry.isGroup ? (
              <GroupCard
                key={entry.id}
                id={entry.id}
                movable
                name={entry.name}
                count={childrenOf(entries, entry.id).length}
                unit={domain.unit}
                icon={domain.icon}
                onOpen={() => setCurrent(entry.id)}
              />
            ) : (
              <div key={entry.id} data-drag-id={entry.id}>
                <GroupCard
                  name={entry.name}
                  icon={domain.itemIcon}
                  selected={selected.includes(entry.id)}
                  onOpen={() =>
                    setSelected((now) =>
                      now.includes(entry.id) ? now.filter((id) => id !== entry.id) : [...now, entry.id],
                    )
                  }
                />
              </div>
            ),
          )}
        </CardGrid>
        {inside.length === 0 && <Text color="muted">この{domain.noun}には何もありません</Text>}
      </Stack>
    </DragMove>
  );
}

function DragDemo() {
  return (
    <DemoRow
      label="つかんで移す"
      note="カード・左の一覧・上の道に落とします。クリックで選んだものは、まとめて動きます。タッチは長押しします。"
      column
    >
      <Uses>{(domain) => <DragBody domain={domain} />}</Uses>
    </DemoRow>
  );
}

function TableBody({ domain }: { domain: Domain }) {
  const { entries, tree, move } = useEntries(domain);
  return (
    <DragMove unit={domain.unit} onMove={move} canDrop={(ids, to) => canDropInto(entries, tree, ids, to)}>
      <DataTable
        label={domain.noun}
        rows={childrenOf(entries, "root")}
        rowKey={(entry) => entry.id}
        rowLabel={(entry) => entry.name}
        subRows={(entry) => (entry.isGroup ? childrenOf(entries, entry.id) : undefined)}
        dragIdOf={(entry) => entry.id}
        dropIdOf={(entry) => (entry.isGroup ? entry.id : undefined)}
        columns={[
          { key: "name", label: "名前", render: (entry) => entry.name },
          { key: "kind", label: "種類", render: (entry) => (entry.isGroup ? domain.noun : "中身") },
        ]}
      />
    </DragMove>
  );
}

function TableTreeDemo() {
  return (
    <DemoRow label="表の中の入れ子" note="左の印で中を開きます。行をまとまりの行に落とすと移せます。" column>
      <Uses>{(domain) => <TableBody domain={domain} />}</Uses>
    </DemoRow>
  );
}

function MoveBody({ domain }: { domain: Domain }) {
  const { entries, setEntries, tree, move } = useEntries(domain);
  const [open, setOpen] = useState(false);
  const entry = entries.find((one) => one.id === "i1");
  return (
    <Stack direction="row" wrap>
      <Button onClick={() => setOpen(true)}>「{entry?.name}」を移動</Button>
      <Text color="muted">いまの場所: {treePath(tree, entry?.parent ?? "root").at(-1)?.name}</Text>
      <MoveDialog
        open={open}
        onOpenChange={setOpen}
        nodes={tree}
        noun={domain.noun}
        icon={domain.icon}
        moving={["i1"]}
        current={entry?.parent}
        onMove={(to) => move(["i1"], to)}
        onCreate={(name, parent) => {
          const id = `new-${entries.length}`;
          setEntries((now) => [...now, { id, name, parent, isGroup: true }]);
          return id;
        }}
      />
    </Stack>
  );
}

function MoveDialogDemo() {
  return (
    <DemoRow label="移動先を選ぶ" note="ドラッグできない端末でも、同じ移動ができます。" column>
      <Uses>{(domain) => <MoveBody domain={domain} />}</Uses>
    </DemoRow>
  );
}

function GroupDialogBody({ domain }: { domain: Domain }) {
  const [value, setValue] = useState({
    name: domain.entries[1]?.name ?? "",
    icon: null as string | null,
    color: null as string | null,
  });
  const [owner, setOwner] = useState("佐藤 花子");
  // 入力中の責任者。保存するまで反映せず、開くたびに入れ直す
  const [draftOwner, setDraftOwner] = useState("");
  const [open, setOpen] = useState<"new" | "edit" | null>(null);
  const openDialog = (mode: "new" | "edit") => {
    setDraftOwner(mode === "edit" ? owner : "");
    setOpen(mode);
  };
  const isOrg = domain.noun === "部署";
  return (
    <Stack direction="row" wrap>
      <GroupCard
        name={value.name}
        note={isOrg ? `責任者 ${owner}` : undefined}
        count={isOrg ? undefined : 9}
        unit={domain.unit}
        icon={domain.icon}
        color={value.color}
        onOpen={() => openDialog("edit")}
      />
      <Button icon={<Pencil />} onClick={() => openDialog("edit")}>
        編集
      </Button>
      <Button icon={<Plus />} onClick={() => openDialog("new")}>
        新しい{domain.noun}
      </Button>
      <GroupDialog
        noun={domain.noun}
        open={open !== null}
        onOpenChange={(isOpen) => !isOpen && setOpen(null)}
        value={open === "edit" ? value : undefined}
        withColor={!isOrg}
        onSave={(next) => {
          // 保存に失敗したら、理由を出して開いたままにする
          if (domain.entries.some((entry) => entry.isGroup && entry.name === next.name && entry.name !== value.name))
            throw new Error(`「${next.name}」は、もうあります`);
          if (open !== "edit") return void toast.success(`「${next.name}」を作りました`);
          setValue(next);
          setOwner(draftOwner);
        }}
      >
        {isOrg && <Input label="責任者" value={draftOwner} onValueChange={setDraftOwner} />}
      </GroupDialog>
    </Stack>
  );
}

function GroupDialogDemo() {
  return (
    <DemoRow label="作成と編集" note="色の欄は省けます。部署では、責任者の欄を children で足しています。" column>
      <Uses>{(domain) => <GroupDialogBody domain={domain} />}</Uses>
    </DemoRow>
  );
}

function DeleteBody({ domain }: { domain: Domain }) {
  const [open, setOpen] = useState<"full" | "empty" | null>(null);
  const names = domain.entries.filter((entry) => entry.parent !== null).map((entry) => entry.name);
  const isOrg = domain.noun === "部署";
  return (
    <Stack direction="row" wrap>
      <Button danger icon={<Trash2 />} onClick={() => setOpen("full")}>
        「{names[0]}」を{domain.actionName}
      </Button>
      <Button danger variant="ghost" onClick={() => setOpen("empty")}>
        空の{domain.noun}を{domain.actionName}
      </Button>
      <GroupDeleteDialog
        noun={domain.noun}
        unit={domain.unit}
        actionName={domain.actionName}
        open={open !== null}
        onOpenChange={(isOpen) => !isOpen && setOpen(null)}
        name={(open === "empty" ? "下書き" : names[0]) ?? ""}
        contents={open === "empty" ? [] : names.slice(-3)}
        parentName={domain.entries[0]?.name}
        onMoveContents={() => toast.success(`${domain.actionName}しました`)}
        // 部署は、所属する人ごとは消せない
        onDeleteAll={isOrg ? undefined : () => toast.success(`中身ごと${domain.actionName}しました`)}
        onOrganize={() => toast.info(`${domain.noun}を開きます`)}
      />
    </Stack>
  );
}

function GroupDeleteDemo() {
  return (
    <DemoRow label="中身がある削除" note="選べる扱いは、渡した関数で決まります。部署は、中身ごとは消せません。" column>
      <Uses>{(domain) => <DeleteBody domain={domain} />}</Uses>
    </DemoRow>
  );
}

function DragMovePage() {
  return (
    <>
      <DragDemo />
      <TableTreeDemo />
    </>
  );
}

export const demos: DemoMap = {
  "tree-view": TreeDemo,
  "drag-move": DragMovePage,
  "move-dialog": MoveDialogDemo,
  "group-dialog": GroupDialogDemo,
  "group-delete-dialog": GroupDeleteDemo,
};
