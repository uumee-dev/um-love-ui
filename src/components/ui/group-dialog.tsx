import { type ReactNode, useState } from "react";
import type { Option } from "../../lib/option";
import { usePending } from "../../lib/use-pending";
import type { Messages } from "../../locale/ja";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { ColorInput } from "./color-input";
import { Dialog } from "./dialog";
import { Input } from "./input";
import { Notice } from "./notice";
import { ToggleGroup } from "./toggle-group";

/** まとまりに設定する値 */
export interface GroupValue {
  /** 名前 */
  name: string;
  /** 選んだアイコンの value。選ばないときは null */
  icon: string | null;
  /** "#7c3aed" の形。色を付けないときは null */
  color: string | null;
}

interface GroupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 編集する値。新しく作るときは省きます */
  value?: GroupValue;
  /** 「作成する」「保存する」を選んだときに呼びます。Promise を返すと終わるまで処理中にし、失敗したら理由を出して開いたままにします */
  onSave: (value: GroupValue) => unknown;
  /** 何を作るか（「部署」「分類」など）。見出しに使います */
  noun?: string;
  /** ダイアログの見出し。省くと noun から作ります */
  title?: string;
  /** false にすると、色の欄を出しません */
  withColor?: boolean;
  /** 選べるアイコン。省くと、アイコンの欄を出しません */
  icons?: readonly (Option & { icon: ReactNode })[];
  /** 名前・アイコン・色のほかの欄（画像を選ぶ ImagePicker など） */
  children?: ReactNode;
  /** 欄とボタンの文（name・icon・color・cancel・create・save） */
  labels?: Partial<Messages["groupDialog"]["labels"]>;
}

/** まとまりの作成と編集です。名前と、必要ならアイコン・色を決めます。ほかの欄は children で足します */
export function GroupDialog({
  open,
  onOpenChange,
  value,
  noun = useMessages().groupDialog.noun,
  title,
  ...props
}: GroupDialogProps) {
  const words = useMessages();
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
      title={title ?? (value ? words.groupDialog.edit : words.groupDialog.create)(noun)}
    >
      {(close) => <GroupForm {...props} value={value} pending={pending} close={close} />}
    </Dialog>
  );
}

type GroupFormProps = Omit<GroupDialogProps, "open" | "onOpenChange" | "noun" | "title"> & {
  close: () => void;
  pending: ReturnType<typeof usePending>;
};

function GroupForm(props: GroupFormProps) {
  const words = useMessages();
  const { value, onSave, icons, children, withColor = true, labels, close, pending } = props;
  const { isPending, failure, run } = pending;
  const text = { ...words.groupDialog.labels, ...labels };
  const [draft, setDraft] = useState<GroupValue>(value ?? { name: "", icon: null, color: null });
  const name = draft.name.trim();
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!name) return;
        void run(() => onSave({ ...draft, name }), close);
      }}
    >
      <Input
        label={text.name}
        autoFocus
        value={draft.name}
        onValueChange={(next) => setDraft({ ...draft, name: next })}
      />
      {icons && (
        <ToggleGroup
          iconOnly
          aria-label={text.icon}
          options={icons}
          value={draft.icon ?? ""}
          onValueChange={(icon) => setDraft({ ...draft, icon })}
        />
      )}
      {withColor && (
        <ColorInput
          label={text.color}
          optional
          value={draft.color}
          onValueChange={(color) => setDraft({ ...draft, color })}
        />
      )}
      {children}
      {failure && (
        <Notice tone="danger" title={words.notSaved}>
          {failure}
        </Notice>
      )}
      <div className="flex justify-end gap-2">
        <Button disabled={isPending} onClick={close}>
          {text.cancel}
        </Button>
        <Button variant="solid" type="submit" disabled={!name} loading={isPending}>
          {value ? text.save : text.create}
        </Button>
      </div>
    </form>
  );
}
