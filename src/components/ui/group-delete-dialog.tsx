import { useState } from "react";
import { usePending } from "../../lib/use-pending";
import type { Messages } from "../../locale/ja";
import { type Unit, unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { ConfirmDialog } from "./confirm-dialog";
import { Dialog } from "./dialog";
import { Notice } from "./notice";
import { RadioGroup } from "./radio-group";

interface GroupDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 削除するまとまりの名前 */
  name: string;
  /** 中にあるものの名前。名前を並べないときは、件数だけを渡します。0 件なら、確認だけして削除します */
  contents: readonly string[] | number;
  /** 中身を移す先の名前（onMoveContents と一緒に渡します） */
  parentName?: string;
  /** 渡すと「中身を移す」を選べます。中身を移して、まとまりだけを削除します */
  onMoveContents?: () => unknown;
  /** 渡すと「中身ごと削除する」を選べます。何が消えるかを並べて、もう一度確かめてから呼びます */
  onDeleteAll?: () => unknown;
  /**
   * まとまりだけの削除。中身が 0 件のときと、中身の扱いを選ばせないとき（onMoveContents・onDeleteAll・onOrganize がない）に、
   * 確認してから呼びます。中身が 0 件のときは、省くと onMoveContents か onDeleteAll を呼びます
   */
  onDelete?: () => unknown;
  /** 渡すと「自分で整理する」を選べます。中を開くなどします */
  onOrganize?: () => void;
  /** まとまりの呼び方（「部署」「分類」など） */
  noun?: string;
  /** 中身の単位（「人」「点」など） */
  unit?: Unit;
  /** 操作の呼び方（「廃止」「解散」など） */
  actionName?: string;
  /** 文。move・moveNote・deleteAll は、省くと noun と actionName から作ります */
  labels?: Partial<Messages["groupDeleteDialog"]["labels"]>;
}

/** 削除の手段。どれも渡さないと、0 件のまとまりが削除できないので、1 つは必ず渡す */
type Removal = { onMoveContents: () => unknown } | { onDeleteAll: () => unknown } | { onDelete: () => unknown };

/** 中にものが入るまとまりの削除です。中身をどうするかを選んでから削除します */
export function GroupDeleteDialog({
  open,
  onOpenChange,
  name,
  contents,
  parentName,
  onMoveContents,
  onDeleteAll,
  onDelete,
  onOrganize,
  noun = useMessages().groupDeleteDialog.noun,
  unit = useMessages().unit,
  actionName = useMessages().groupDeleteDialog.action,
  labels,
}: GroupDeleteDialogProps & Removal) {
  const words = useMessages();
  const text = { ...words.groupDeleteDialog.labels, ...labels };
  const choices = [
    ...(onMoveContents
      ? [
          {
            value: "move",
            label: text.move || words.groupDeleteDialog.move(parentName),
            description: text.moveNote || words.groupDeleteDialog.moveNote(noun),
          },
        ]
      : []),
    ...(onDeleteAll
      ? [
          {
            value: "all",
            label: text.deleteAll || words.groupDeleteDialog.deleteAll(actionName),
            description: text.deleteAllNote,
          },
        ]
      : []),
    ...(onOrganize
      ? [{ value: "self", label: text.organize, description: words.groupDeleteDialog.organizeNote(actionName, noun) }]
      : []),
  ];
  const first = choices[0]?.value ?? "";
  const [picked, setPicked] = useState<string | null>(null);
  const choice = picked ?? first;
  const [isListing, setIsListing] = useState(false);
  const { isPending, failure, busy, run, clear } = usePending();
  const count = typeof contents === "number" ? contents : contents.length;
  const change = (next: boolean) => {
    // 処理中は閉じない
    if (busy.current) return;
    if (!next) {
      setPicked(null);
      clear();
    }
    onOpenChange(next);
  };
  // 中身の扱いを選べないときは、件数を示して確かめるだけにする
  if (count === 0 || choices.length === 0)
    return (
      <ConfirmDialog
        open={open}
        onOpenChange={change}
        title={words.groupDeleteDialog.title(name, actionName)}
        description={count === 0 ? text.empty : words.groupDeleteDialog.contents(count, unitFor(unit, count))}
        targets={count > 0 && typeof contents !== "number" ? contents : undefined}
        cancelLabel={text.cancel}
        confirmLabel={words.groupDeleteDialog.submit(actionName)}
        danger
        onConfirm={() => (onDelete ?? onMoveContents ?? onDeleteAll)?.()}
      />
    );
  return (
    <>
      <Dialog
        size="sm"
        open={open && !isListing}
        onOpenChange={change}
        title={words.groupDeleteDialog.title(name, actionName)}
        description={words.groupDeleteDialog.contentsChoose(count, unitFor(unit, count), text.choose)}
        actions={
          <>
            <Button disabled={isPending} onClick={() => change(false)}>
              {text.cancel}
            </Button>
            <Button
              variant="solid"
              danger={choice === "all"}
              loading={isPending}
              onClick={() => {
                if (choice === "all") return setIsListing(true);
                void run(
                  () => (choice === "move" ? onMoveContents?.() : onOrganize?.()),
                  () => change(false),
                );
              }}
            >
              {choice === "move"
                ? words.groupDeleteDialog.submitMove(actionName)
                : choice === "all"
                  ? text.next
                  : words.groupDeleteDialog.open(noun)}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <RadioGroup
            aria-label={words.groupDeleteDialog.choices}
            value={choice}
            onValueChange={setPicked}
            options={choices}
          />
          {failure && (
            <Notice tone="danger" title={words.failed}>
              {failure}
            </Notice>
          )}
        </div>
      </Dialog>
      <ConfirmDialog
        open={open && isListing}
        onOpenChange={(next) => {
          if (next) return;
          setIsListing(false);
          change(false);
        }}
        title={words.groupDeleteDialog.titleAll(count, unitFor(unit, count), noun, actionName)}
        targets={typeof contents === "number" ? undefined : contents}
        cancelLabel={text.cancel}
        confirmLabel={words.groupDeleteDialog.submitAll(actionName)}
        danger
        onConfirm={() => onDeleteAll?.()}
      />
    </>
  );
}
