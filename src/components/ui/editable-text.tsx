import { cn } from "cn";
import { Pencil } from "lucide-react";
import { type KeyboardEvent, useState } from "react";
import { type Draft, followValue } from "../../lib/draft";
import { isImeComposing } from "../../lib/ime";
import type { Messages } from "../../locale/ja";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { countChars } from "./char-count";
import { Textarea } from "./textarea";

interface EditableTextProps {
  /** 保存されている文 */
  value: string;
  /** 保存の操作。Promise を返すと終わるまで保存中にし、失敗したら下書きを残して理由を出します */
  onSave: (value: string) => unknown;
  /** 何の文か（「作業の説明」など） */
  label: string;
  /** 文がないときに出す文 */
  empty?: string;
  /** 文字数の上限。欄の中に数を出し、超える間は保存できません */
  limit?: number;
  disabled?: boolean;
  /** ボタンの文（cancel・save・overwrite） */
  labels?: Partial<Messages["editableText"]["labels"]>;
}

/** 長い文を、読む表示からその場で直します。編集中に外から文が変わっても、書きかけは消しません */
export function EditableText({
  value,
  onSave,
  label,
  empty = useMessages().editableText.empty,
  limit,
  disabled = false,
  labels,
}: EditableTextProps) {
  const words = useMessages();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  if (draft) {
    const followed = followValue(draft, value);
    if (followed !== draft) setDraft(followed);
  }
  const close = () => {
    setDraft(null);
    setFailure(null);
  };

  if (!draft) {
    return (
      <section aria-label={label} className="flex w-full min-w-0 flex-col gap-1">
        <div className="flex min-h-10 items-center justify-between gap-3">
          <h3 className="min-w-0 truncate font-bold text-sm">{label}</h3>
          <Button
            variant="ghost"
            size="sm"
            icon={<Pencil />}
            disabled={disabled}
            aria-label={words.editableText.editOf(label)}
            onClick={() => setDraft({ base: value, text: value })}
          >
            {words.editableText.edit}
          </Button>
        </div>
        <p
          className={cn("whitespace-pre-wrap text-sm leading-relaxed wrap-anywhere", !value && "text-muted-foreground")}
        >
          {value || empty}
        </p>
      </section>
    );
  }

  const buttons = { ...words.editableText.labels, ...labels };
  const isStale = !saving && draft.base !== value;
  const isOver = limit !== undefined && countChars(draft.text) > limit;
  const save = async () => {
    if (saving || isOver) return;
    if (draft.text === value) return close();
    setSaving(true);
    setFailure(null);
    try {
      await onSave(draft.text);
      close();
    } catch (error) {
      setFailure(error instanceof Error && error.message ? error.message : words.editableText.retryLater);
    } finally {
      setSaving(false);
    }
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (isImeComposing(event.nativeEvent)) return;
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      void save();
    }
    if (event.key === "Escape" && !saving) {
      // ダイアログの中でも、編集をやめるだけにする
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  };
  return (
    <section aria-label={label} className="flex w-full min-w-0 flex-col gap-2">
      <Textarea
        label={label}
        autoFocus
        value={draft.text}
        readOnly={saving}
        limit={limit}
        error={isOver ? words.editableText.over(limit) : undefined}
        onKeyDown={onKeyDown}
        onValueChange={(text) => setDraft({ ...draft, text })}
      />
      {isStale && (
        <div
          role="status"
          data-tone="warning"
          className="tone-tile flex flex-col gap-2 rounded-lg p-3 text-foreground! text-sm"
        >
          <p className="font-bold">{words.editableText.changed}</p>
          <p className="whitespace-pre-wrap text-muted-foreground wrap-anywhere">{value || empty}</p>
          <span>
            <Button size="sm" onClick={() => setDraft({ base: value, text: value })}>
              {words.editableText.load}
            </Button>
          </span>
        </div>
      )}
      {failure && (
        <p role="alert" className="text-danger-ink text-sm wrap-anywhere">
          {words.editableText.failed(failure)}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="ghost" size="sm" disabled={saving} onClick={close}>
          {buttons.cancel}
        </Button>
        <Button variant="solid" size="sm" loading={saving} disabled={isOver} onClick={() => void save()}>
          {isStale ? buttons.overwrite : buttons.save}
        </Button>
      </div>
    </section>
  );
}
