import { createContext, type ReactElement, type ReactNode, useContext, useRef, useState } from "react";
import { usePending } from "../../lib/use-pending";
import { useScrollEdges } from "../../lib/use-scroll-edges";
import { useValue } from "../../lib/use-value";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { Notice } from "./notice";

interface ConfirmDialogProps {
  /** 何をするかの問い（「「海辺の写真」を削除しますか？」など） */
  title: string;
  /** その操作で何が起きるか。元に戻せないときは、ここに書きます */
  description?: ReactNode;
  /** 操作の対象の名前。まとめて操作するときに、何が対象かを並べます */
  targets?: readonly string[];
  /** 決める操作の名前（「削除する」など。「はい」にしません） */
  confirmLabel: string;
  /** やめる操作の名前 */
  cancelLabel?: string;
  /** 問いの下に出す、決めるための中身（変わる前と後の差分・件数の内訳など） */
  children?: ReactNode;
  /** Promise を返すと、終わるまで処理中にします。失敗（reject）したら、理由を出して開いたままにします */
  onConfirm: () => unknown;
  /** 元に戻せない操作で指定します */
  danger?: boolean;
  /** 開くボタン。open を自分で持つときは省きます */
  trigger?: ReactElement<Record<string, unknown>>;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** 実行する前に確かめるダイアログです */
export function ConfirmDialog({
  confirmLabel,
  cancelLabel = useMessages().cancel,
  children,
  onConfirm,
  targets,
  danger = false,
  open,
  onOpenChange,
  ...props
}: ConfirmDialogProps) {
  const words = useMessages();
  const [isOpen, setIsOpen] = useValue(open, false, onOpenChange);
  const { isPending, failure, run, clear } = usePending();
  const cancel = useRef<HTMLButtonElement>(null);
  const list = useScrollEdges<HTMLUListElement>();
  const change = (next: boolean) => {
    // 処理中は閉じない（結果を見せる場所がなくなる）
    if (isPending) return;
    clear();
    setIsOpen(next);
  };
  return (
    <Dialog
      size="sm"
      role="alertdialog"
      // 元に戻せない操作は、Enter を続けて打っても決まらないように、開いたときはキャンセルに置く
      initialFocus={danger ? cancel : undefined}
      open={isOpen}
      onOpenChange={change}
      actions={(close) => (
        <>
          <Button ref={cancel} disabled={isPending} onClick={close}>
            {cancelLabel}
          </Button>
          <Button variant="solid" danger={danger} loading={isPending} onClick={() => void run(onConfirm, close)}>
            {confirmLabel}
          </Button>
        </>
      )}
      {...props}
    >
      {(children || targets || failure) && (
        <div className="flex flex-col gap-3">
          {children}
          {targets && (
            // 件数が多くても、問いと操作が一度に見えるように、6 件ほどの高さにして中だけ送る
            <ul
              ref={list.ref}
              aria-label={words.confirmDialog.targets}
              data-above={list.above || undefined}
              data-below={list.below || undefined}
              className="scroll-fade-y max-h-56 shrink-0 overflow-y-auto rounded-lg bg-inset px-3 text-sm"
            >
              {targets.map((name, index) => (
                // oxlint-disable-next-line react/no-array-index-key -- 同じ名前が並ぶことがあり、並びは変わらない
                <li key={index} className="border-b py-2 wrap-anywhere last:border-b-0">
                  {name}
                </li>
              ))}
            </ul>
          )}
          {failure && (
            <Notice tone="danger" title={words.failed}>
              {failure}
            </Notice>
          )}
        </div>
      )}
    </Dialog>
  );
}

/** useConfirm に渡すもの。ConfirmDialog の props のうち、問いの中身です */
export type ConfirmOptions = Pick<
  ConfirmDialogProps,
  "title" | "description" | "targets" | "confirmLabel" | "cancelLabel" | "children" | "danger"
>;

const ConfirmContext = createContext<((options: ConfirmOptions) => Promise<boolean>) | null>(null);

/** useConfirm で確認を出すための土台です。アプリの外側を 1 つ包みます */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<(ConfirmOptions & { resolve: (ok: boolean) => void }) | null>(null);
  // 閉じる動きの間も中身が変わらないように、開閉は別に持つ
  const [isOpen, setIsOpen] = useState(false);
  const pending = useRef<((ok: boolean) => void) | null>(null);
  const settle = (ok: boolean) => {
    pending.current?.(ok);
    pending.current = null;
    setIsOpen(false);
  };
  const [confirm] = useState(() => (options: ConfirmOptions) => {
    // 前の確認が残っていたら、断ったことにする
    pending.current?.(false);
    return new Promise<boolean>((resolve) => {
      pending.current = resolve;
      setRequest({ ...options, resolve });
      setIsOpen(true);
    });
  });
  return (
    <ConfirmContext value={confirm}>
      {children}
      {request && (
        <ConfirmDialog
          {...request}
          open={isOpen}
          onOpenChange={(next) => !next && settle(false)}
          onConfirm={() => settle(true)}
        />
      )}
    </ConfirmContext>
  );
}

/**
 * 処理の途中で確かめます。`if (await confirm({ title, confirmLabel })) …` のように書きます。
 * ダイアログを開くボタンと一緒に置くときは ConfirmDialog を使います
 */
export function useConfirm() {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error("ConfirmProvider の中で使います");
  return confirm;
}
