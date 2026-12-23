import { Bookmark, EllipsisVertical, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { use, useState } from "react";
import { isImeComposing } from "../../lib/ime";
import { usePending } from "../../lib/use-pending";
import type { Messages } from "../../locale/ja";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { IconButton } from "./icon-button";
import { Input } from "./input";
import { Menu, type MenuEntry } from "./menu";
import { Notice } from "./notice";
import { Select } from "./select";
import { InSidePanel } from "./side-panel";

interface SavedViewsProps {
  /** 保存したビュー */
  views: readonly { id: string; name: string }[];
  /** 使っているビューの id。使っていないときは null */
  value: string | null;
  onValueChange: (id: string) => void;
  /** 使っているビューから、絞り込みや並び順を変えたか */
  modified?: boolean;
  /** いまの絞り込みと並び順を、新しい名前で保存します。Promise を返すと終わるまで処理中にし、失敗したら理由を出します */
  onCreate: (name: string) => unknown;
  /** 使っているビューを、いまの状態で上書きします（Promise も返せます。失敗したら理由を出します）。省くと、上書きを出しません */
  onOverwrite?: (id: string) => unknown;
  /** 名前を変えたときに呼びます（Promise も返せます）。省くと、名前の変更を出しません */
  onRename?: (id: string, name: string) => unknown;
  /** 削除したときに呼びます（Promise も返せます。失敗したら理由を出します）。省くと、削除を出しません */
  onDelete?: (id: string) => unknown;
  /** 開いたときに表示するビューの id。無いときは null */
  defaultId?: string | null;
  /** 渡すと、「開いたときに表示する」を選べます（Promise も返せます） */
  onDefaultChange?: (id: string | null) => unknown;
  /** 保存するものの呼び方（「検索条件」「表示」など） */
  noun?: string;
  /** 名前の入力欄の例 */
  namePlaceholder?: string;
  /** メニューとダイアログの文（cancel・save・rename・remove・openDefault・modified・changed・none・name） */
  labels?: Partial<Messages["savedViews"]["labels"]>;
}

/**
 * 絞り込みと並び順に名前を付けて保存し、後から呼び出します。変えたまま保存していないときは、印を出します。
 * SidePanel の中では、選ぶ欄になります
 */
export function SavedViews({
  views,
  value,
  onValueChange,
  modified = false,
  onCreate,
  onOverwrite,
  onRename,
  onDelete,
  defaultId = null,
  onDefaultChange,
  noun = useMessages().savedViews.noun,
  namePlaceholder = useMessages().savedViews.placeholder,
  labels,
}: SavedViewsProps) {
  const words = useMessages();
  const text = { ...words.savedViews.labels, ...labels };
  const [naming, setNaming] = useState<{ id: string | null; name: string } | null>(null);
  const current = views.find((view) => view.id === value);
  const { isPending, failure, busy, run, clear } = usePending();
  const close = () => {
    if (busy.current) return;
    clear();
    setNaming(null);
  };
  // メニューからすぐ実行する操作（上書き・削除・初期表示）。失敗は、ダイアログで知らせる
  const act = usePending();
  const [failedTitle, setFailedTitle] = useState("");
  const perform = (title: string, action: () => unknown) => {
    setFailedTitle(title);
    void act.run(action, () => {});
  };
  const isPanel = use(InSidePanel);
  const items: MenuEntry[] = [
    // 縦の並びでは、ビューを選ぶ欄を別に出す
    ...(views.length > 0 && !isPanel
      ? [
          {
            heading: words.savedViews.saved(noun),
            options: views.map((view) => ({
              value: view.id,
              label: view.name,
              meta: view.id === defaultId ? words.savedViews.initial : undefined,
            })),
            value: value ?? "",
            onValueChange,
          },
          "separator" as const,
        ]
      : []),
    { label: words.savedViews.create(noun), icon: <Plus />, onSelect: () => setNaming({ id: null, name: "" }) },
    ...(current
      ? [
          ...(onOverwrite
            ? [
                {
                  label: words.savedViews.overwrite(current.name),
                  icon: <Save />,
                  disabled: !modified,
                  onSelect: () => perform(words.savedViews.overwriteFailed(noun), () => onOverwrite(current.id)),
                },
              ]
            : []),
          ...(onDefaultChange
            ? [
                {
                  label: text.openDefault,
                  checked: current.id === defaultId,
                  onCheckedChange: (isOn: boolean) =>
                    perform(words.savedViews.defaultFailed, () => onDefaultChange(isOn ? current.id : null)),
                },
              ]
            : []),
          ...(onRename
            ? [
                {
                  label: text.rename,
                  icon: <Pencil />,
                  onSelect: () => setNaming({ id: current.id, name: current.name }),
                },
              ]
            : []),
          ...(onDelete
            ? [
                "separator" as const,
                {
                  label: text.remove,
                  icon: <Trash2 />,
                  danger: true,
                  onSelect: () => perform(words.savedViews.removeFailed(noun), () => onDelete(current.id)),
                },
              ]
            : []),
        ]
      : []),
  ];
  const name = naming?.name.trim() ?? "";
  const save = () => {
    if (!naming || name === "") return;
    void run(
      () => (naming.id ? onRename?.(naming.id, name) : onCreate(name)),
      () => setNaming(null),
    );
  };
  return (
    <>
      {isPanel && views.length > 0 ? (
        <div className="flex items-end gap-1.5">
          <span className="min-w-0 flex-1">
            <Select
              label={words.savedViews.label(noun)}
              action={
                current &&
                modified && (
                  <span data-tone="warning" className="tone-tile rounded-sm px-1.5 text-2xs">
                    {text.changed}
                  </span>
                )
              }
              placeholder={text.none}
              options={views.map((view) => ({
                value: view.id,
                label: view.name,
                meta: view.id === defaultId ? words.savedViews.initial : undefined,
              }))}
              value={value}
              onValueChange={onValueChange}
            />
          </span>
          <Menu
            align="end"
            items={items}
            trigger={
              <IconButton
                variant="outline"
                label={words.savedViews.actions(noun)}
                icon={<EllipsisVertical />}
                loading={act.isPending}
              />
            }
          />
        </div>
      ) : (
        <Menu
          align="end"
          items={items}
          trigger={
            <Button size={isPanel ? "md" : "sm"} block={isPanel} icon={<Bookmark />} loading={act.isPending}>
              <span className="max-w-48 truncate">{current?.name ?? words.savedViews.saved(noun)}</span>
              {current && modified && (
                <span className="font-normal text-muted-foreground text-xs">{text.modified}</span>
              )}
            </Button>
          }
        />
      )}
      <Dialog
        size="sm"
        open={act.failure !== null}
        onOpenChange={(isOpen) => !isOpen && act.clear()}
        title={failedTitle}
        description={act.failure}
      />
      <Dialog
        size="sm"
        open={naming !== null}
        onOpenChange={(isOpen) => !isOpen && close()}
        title={naming?.id ? words.savedViews.rename(noun) : words.savedViews.create(noun)}
        actions={
          <>
            <Button disabled={isPending} onClick={close}>
              {text.cancel}
            </Button>
            <Button variant="solid" disabled={name === ""} loading={isPending} onClick={save}>
              {text.save}
            </Button>
          </>
        }
      >
        <Input
          label={text.name}
          placeholder={namePlaceholder}
          value={naming?.name ?? ""}
          onValueChange={(next) => setNaming((now) => now && { ...now, name: next })}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || isImeComposing(event.nativeEvent)) return;
            event.preventDefault();
            save();
          }}
        />
        {failure && (
          <div className="pt-3">
            <Notice tone="danger" title={words.notSaved}>
              {failure}
            </Notice>
          </div>
        )}
      </Dialog>
    </>
  );
}
