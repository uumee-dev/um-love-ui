import { cn } from "cn";
import { LocateFixed } from "lucide-react";
import { type ReactNode, useRef } from "react";
import { useChangeMarks } from "../../lib/use-change-marks";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";

interface ActionBarProps {
  /** 左端に置く操作。削除のように、右の操作と離しておくものを置きます */
  start?: ReactNode;
  /** 保存の状態や、進めない理由 */
  status?: ReactNode;
  /** 右端に並べる操作。いちばん大事なものを最後に置きます */
  children: ReactNode;
  /** 浮かせず、置いた面の下の端に付けます（Dialog の layout="fill" の中など） */
  attached?: boolean;
}

/**
 * 画面の下に、いつも見える操作を並べるバーです。中身を送っても残り、入りきらない操作は次の段に回ります（横には送りません）。
 * 変更の保存と取り消しなら SaveBar を使います
 */
export function ActionBar({ start, status, children, attached = false }: ActionBarProps) {
  return (
    <div
      role="region"
      aria-label={useMessages().actionBar.label}
      data-toast-avoid=""
      className={cn(
        "flex w-full flex-wrap items-center gap-2 py-2.5",
        attached
          ? "shrink-0 border-t bg-raised-head px-6"
          : "surface-float sticky bottom-4 z-20 mx-auto mt-auto max-w-3xl pr-2.5",
        !attached && (start ? "pl-2.5" : "pl-5"),
      )}
    >
      {start}
      {/* 状態の文は、操作より先に縮んで折り返す */}
      <span aria-live="polite" className="ml-auto min-w-0 text-muted-foreground text-sm">
        {status}
      </span>
      <span className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-2 sm:ml-0">{children}</span>
    </div>
  );
}

interface SaveBarProps {
  /** 保存していない変更の数。数えない画面では、変更があるかを true / false で渡します。0 と false のときは出しません（status を渡したときを除く） */
  changes: number | boolean;
  /** 変更がある間に、件数の文の代わりに出す文 */
  message?: ReactNode;
  /** 保存の操作をしたときに呼びます */
  onSave: () => void;
  /** 変更を取り消す操作 */
  onReset: () => void;
  /** true の間は、保存中の表示にします */
  saving?: boolean;
  /** いまは保存できない理由。渡すと保存を無効にし、理由をバーに出します */
  blockedReason?: string;
  /** 保存のボタンの名前。新しく作る画面では「登録する」などにします */
  saveLabel?: string;
  /** 取り消しのボタンの名前 */
  resetLabel?: string;
  /** 左端に置く操作。削除のように、保存と離しておくものを置きます */
  start?: ReactNode;
  /** 「変更を見る」を出します。押すたびに、ChangeMark の印が付いた次の欄を見せます。画面に印がないときは出しません */
  showsChanges?: boolean;
  /** 変更がないときに出す状態（「保存済み」など）。渡すと、バーをいつも出します */
  status?: ReactNode;
}

/** 保存していない変更の数と、取り消し・保存を並べて、画面の下に出すバーです */
export function SaveBar({
  changes,
  message,
  onSave,
  onReset,
  saving = false,
  blockedReason,
  saveLabel = useMessages().saveBar.save,
  resetLabel = useMessages().saveBar.reset,
  start,
  showsChanges = false,
  status,
}: SaveBarProps) {
  const words = useMessages();
  const isDirty = changes === true || Number(changes) > 0;
  const counted = words.saveBar.changes(Number(changes));
  const isShown = isDirty || status !== undefined;
  const bar = useRef<HTMLDivElement>(null);
  const marks = useChangeMarks(bar);
  return (
    <div
      ref={bar}
      role="region"
      aria-label={words.saveBar.label}
      inert={!isShown}
      data-toast-avoid=""
      className={cn(
        "surface-float sticky bottom-4 z-20 mx-auto mt-auto flex w-full max-w-xl flex-wrap items-center gap-2 py-2.5 pr-2.5 transition-[opacity,translate] duration-(--duration-base)",
        start ? "pl-2.5" : "pl-5",
        !isShown && "translate-y-4 opacity-0",
      )}
    >
      {start}
      <div className="flex min-w-0 flex-1 basis-40 flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span aria-live="polite" className="min-w-0">
          {isDirty ? (
            (message ??
            (changes === true ? (
              words.saveBar.dirty
            ) : (
              <>
                {counted.before}
                <b className="tabular-nums">{changes}</b>
                {counted.after}
              </>
            )))
          ) : (
            <span className="text-muted-foreground">{status}</span>
          )}
          {blockedReason && <span className="block text-danger-ink">{blockedReason}</span>}
        </span>
        {showsChanges && isDirty && marks.hasAny && (
          <Button variant="link" size="sm" icon={<LocateFixed />} onClick={marks.showNext}>
            {words.saveBar.show}
          </Button>
        )}
      </div>
      <span className="ml-auto flex items-center gap-2">
        {isDirty && (
          <Button variant="ghost" disabled={saving} onClick={onReset}>
            {resetLabel}
          </Button>
        )}
        <Button variant="solid" loading={saving} disabled={!isDirty || blockedReason !== undefined} onClick={onSave}>
          {saveLabel}
        </Button>
      </span>
    </div>
  );
}
