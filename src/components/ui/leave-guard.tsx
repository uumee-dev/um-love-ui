import { createContext, type ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";
import { canSaveAll, dirtyOf, type LeaveEntry, saveAll } from "../../lib/leave-guard";
import type { Messages } from "../../locale/ja";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { Dialog } from "./dialog";

interface Registry {
  entries: Map<symbol, LeaveEntry>;
  guard: (proceed: () => void) => void;
}

const Context = createContext<Registry | null>(null);

function useRegistry(): Registry {
  const registry = useContext(Context);
  if (!registry) throw new Error("LeaveGuardProvider の中で使います");
  return registry;
}

interface LeaveGuardProviderProps {
  children: ReactNode;
  /** ダイアログの見出し */
  title?: string;
  /** ボタンの文（cancel・discard・save） */
  labels?: Partial<Messages["leaveGuard"]["labels"]>;
}

/**
 * 保存していない変更があるまま離れようとしたときに確かめます。ルーターを問いません。
 * 画面を移る操作は useLeaveGuard を通し、入力の側は useUnsavedChanges で知らせます。
 * 再読み込みとタブを閉じる操作は、ブラウザの確認を出します。
 * ブラウザの戻る・進むは、Navigation API のあるブラウザで、同じページの中の移動だけを止めます。
 */
export function LeaveGuardProvider({
  children,
  title = useMessages().leaveGuard.title,
  labels,
}: LeaveGuardProviderProps) {
  const words = useMessages();
  const text = { ...words.leaveGuard.labels, ...labels };
  const [entries] = useState(() => new Map<symbol, LeaveEntry>());
  const [pending, setPending] = useState<{ proceed: () => void; dirty: LeaveEntry[] } | null>(null);
  // 閉じる動きの間も中身が変わらないように、開閉は別に持つ
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isFailed, setIsFailed] = useState(false);
  const passing = useRef(false);

  const guard = useCallback(
    (proceed: () => void) => {
      const dirty = dirtyOf(entries.values());
      if (dirty.length === 0) return proceed();
      setPending({ proceed, dirty });
      setIsFailed(false);
      setIsOpen(true);
    },
    [entries],
  );

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirtyOf(entries.values()).length === 0) return;
      event.preventDefault();
      event.returnValue = "";
    };
    const navigation = "navigation" in window ? window.navigation : null;
    const hold = (event: NavigateEvent) => {
      const { navigationType, destination, cancelable } = event;
      if (navigationType !== "traverse" || !destination.sameDocument || !cancelable) return;
      if (passing.current || dirtyOf(entries.values()).length === 0) return;
      event.preventDefault();
      guard(() => {
        passing.current = true;
        navigation?.traverseTo(destination.key).finished?.finally(() => {
          passing.current = false;
        });
      });
    };
    window.addEventListener("beforeunload", warn);
    navigation?.addEventListener("navigate", hold);
    return () => {
      window.removeEventListener("beforeunload", warn);
      navigation?.removeEventListener("navigate", hold);
    };
  }, [entries, guard]);

  const [registry] = useState<Registry>(() => ({ entries, guard }));
  const dirty = pending?.dirty ?? [];
  const blocked = dirty.find((entry) => entry.blockedReason)?.blockedReason;
  const names = dirty.flatMap((entry) => entry.label ?? []);
  const leave = () => {
    setIsOpen(false);
    pending?.proceed();
  };
  return (
    <Context value={registry}>
      {children}
      <Dialog
        size="sm"
        role="alertdialog"
        open={isOpen}
        onOpenChange={(next) => !isSaving && setIsOpen(next)}
        title={title}
        description={names.length > 0 ? words.leaveGuard.targets(words.list(names)) : words.leaveGuard.warning}
        actions={
          <>
            <Button variant="ghost" disabled={isSaving} onClick={() => setIsOpen(false)}>
              {text.cancel}
            </Button>
            <Button
              danger
              disabled={isSaving}
              onClick={() => {
                for (const entry of dirty) entry.onDiscard?.();
                leave();
              }}
            >
              {text.discard}
            </Button>
            {canSaveAll(dirty) && (
              <Button
                variant="solid"
                loading={isSaving}
                disabled={blocked !== undefined}
                onClick={async () => {
                  setIsSaving(true);
                  const isSaved = await saveAll(dirty);
                  setIsSaving(false);
                  if (isSaved) leave();
                  else setIsFailed(true);
                }}
              >
                {text.save}
              </Button>
            )}
          </>
        }
      >
        {(blocked || isFailed) && (
          <p role="alert" className="text-danger-ink text-sm">
            {blocked ?? words.leaveGuard.failed}
          </p>
        )}
      </Dialog>
    </Context>
  );
}

/** 保存していない入力があることを知らせます。dirty の間だけ、離れる前に確認が出ます */
export function useUnsavedChanges(entry: LeaveEntry) {
  const { entries } = useRegistry();
  const [key] = useState(() => Symbol("unsaved"));
  useEffect(() => {
    entries.set(key, entry);
  });
  useEffect(
    () => () => {
      entries.delete(key);
    },
    [entries, key],
  );
}

/** 画面を移る操作を包みます。保存していない変更があれば確認を出し、なければすぐ実行します */
export function useLeaveGuard(): (proceed: () => void) => void {
  return useRegistry().guard;
}
