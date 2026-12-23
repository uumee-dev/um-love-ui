import { Plus } from "lucide-react";
import { type ReactNode, useState } from "react";
import { isImeComposing } from "../../lib/ime";
import { subtreeIds, treePath } from "../../lib/tree";
import { usePending } from "../../lib/use-pending";
import type { Messages } from "../../locale/ja";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { Input } from "./input";
import { Notice } from "./notice";
import { type TreeNode, TreeView } from "./tree-view";

interface MoveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 移動先の候補。いちばん上の階層も、項目の 1 つとして入れます */
  nodes: readonly TreeNode[];
  /** 動かすものの id。中にものを持つ項目が混じるときは、その項目と中を選べなくします */
  moving: readonly string[];
  /** いま入っている項目の id。補足を付けます */
  current?: string | null;
  /** 移動を決めたときに呼びます。Promise を返すと終わるまで処理中にし、失敗したら理由を出して開いたままにします */
  onMove: (to: string) => unknown;
  /** 渡すと、選んだ先の中に新しい項目を作れます。作った項目の id を返します（Promise でも返せます） */
  onCreate?: (name: string, parent: string) => string | Promise<string>;
  /** 移動先の呼び方（「部署」「分類」など）。新しく作る操作の文に使います */
  noun?: string;
  /** 移動先の名前の左に出すアイコン */
  icon?: ReactNode;
  /** ダイアログの見出し */
  title?: string;
  /** 文（submit は決めるボタン、current はいまの場所の補足、create・cancel はボタン） */
  labels?: Partial<Messages["moveDialog"]["labels"]>;
}

/** 移動先を、木から選びます。ドラッグできない端末でも、同じ移動ができます */
export function MoveDialog({ open, onOpenChange, title = useMessages().moveDialog.title, ...props }: MoveDialogProps) {
  // 処理中は閉じない（結果を見せる場所がなくなる）
  const pending = usePending();
  return (
    <Dialog
      size="sm"
      open={open}
      onOpenChange={(next) => {
        if (pending.busy.current) return;
        pending.clear();
        onOpenChange(next);
      }}
      title={title}
    >
      {(close) => <MoveBody {...props} pending={pending} close={close} />}
    </Dialog>
  );
}

type MoveBodyProps = Omit<MoveDialogProps, "open" | "onOpenChange" | "title"> & {
  close: () => void;
  pending: ReturnType<typeof usePending>;
};

function MoveBody(props: MoveBodyProps) {
  const words = useMessages();
  const {
    nodes,
    moving,
    current,
    onMove,
    onCreate,
    noun = words.moveDialog.noun,
    icon,
    labels,
    close,
    pending,
  } = props;
  const { isPending, failure, run } = pending;
  const [isCreating, setIsCreating] = useState(false);
  const text = { ...words.moveDialog.labels, ...labels };
  const [chosen, setChosen] = useState<string | null>(null);
  const [name, setName] = useState<string | null>(null);
  // いまの場所までは、開いた状態で始める
  const [expanded, setExpanded] = useState<readonly string[]>(() => [
    ...nodes.map((node) => node.id),
    ...(current ? treePath(nodes, current).map((node) => node.id) : []),
  ]);
  const blocked = subtreeIds(nodes, moving);
  const decorate = (items: readonly TreeNode[]): TreeNode[] =>
    items.map((node) => ({
      ...node,
      count: undefined,
      disabled: node.disabled || blocked.has(node.id),
      note: node.id === current ? text.current : undefined,
      children: node.children && decorate(node.children),
    }));
  const create = () => {
    const parent = chosen ?? current ?? nodes[0]?.id;
    if (!name?.trim() || !parent || !onCreate) return;
    setIsCreating(true);
    void run(
      () => onCreate(name.trim(), parent),
      (id) => {
        setExpanded((now) => [...now, parent]);
        setChosen(id);
        setName(null);
      },
    );
  };
  return (
    <div className="flex flex-col gap-3">
      <div className="max-h-72 overflow-y-auto rounded-lg bg-inset p-1">
        <TreeView
          isChoice
          label={words.moveDialog.tree}
          icon={icon}
          nodes={decorate(nodes)}
          value={chosen}
          onValueChange={setChosen}
          expanded={expanded}
          onExpandedChange={setExpanded}
        />
      </div>
      {onCreate &&
        (name === null ? (
          <div>
            <Button variant="ghost" size="sm" icon={<Plus />} onClick={() => setName("")}>
              {words.moveDialog.create(noun)}
            </Button>
          </div>
        ) : (
          <div className="flex items-end gap-2">
            <span className="min-w-0 flex-1">
              <Input
                aria-label={words.moveDialog.createName(noun)}
                placeholder={words.moveDialog.name(noun)}
                autoFocus
                value={name}
                onValueChange={setName}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" || isImeComposing(event.nativeEvent)) return;
                  event.preventDefault();
                  create();
                }}
              />
            </span>
            <Button disabled={!name.trim() || isPending} loading={isPending && isCreating} onClick={create}>
              {text.create}
            </Button>
          </div>
        ))}
      {failure && (
        <Notice tone="danger" title={words.failed}>
          {failure}
        </Notice>
      )}
      <div className="flex justify-end gap-2 pt-1">
        <Button disabled={isPending} onClick={close}>
          {text.cancel}
        </Button>
        <Button
          variant="solid"
          disabled={chosen === null || chosen === current || blocked.has(chosen) || (isPending && isCreating)}
          loading={isPending && !isCreating}
          onClick={() => {
            if (chosen === null) return;
            setIsCreating(false);
            void run(() => onMove(chosen), close);
          }}
        >
          {text.submit}
        </Button>
      </div>
    </div>
  );
}
