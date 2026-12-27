import { cn } from "cn";
import { Undo2 } from "lucide-react";
import { type ReactNode, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { addChangeMark } from "../../lib/change-marks";
import { RevertSlotContext } from "../../lib/revert-slot";
import { useMessages } from "../../locale/use-messages";
import { IconButton } from "./icon-button";

/** 欄の中で、最初に操作できるもの。「元に戻す」のボタンと、部品が隠して持つ input は除く */
const firstControl = (mark: HTMLElement) =>
  [
    ...mark.querySelectorAll<HTMLElement>(
      ":is(input,select,textarea,button,a[href],[tabindex='0']):not(:disabled,[tabindex='-1'],[aria-hidden=true])",
    ),
  ].find((control) => !control.closest("[data-slot=change-revert]"));

interface ChangeMarkProps {
  /** 保存してある値から変えたか。変えている間、左に帯が付きます */
  changed: boolean;
  /** 保存してある値に戻す操作。渡すと、ポインターを乗せている間とフォーカスの間に「元に戻す」が出ます */
  onRevert?: () => void;
  /** 欄の名前。読み上げに使います。省くと、中の PanelRow や入力の label から取ります */
  label?: string;
  /** 中身の幅のまま置き、「元に戻す」をすぐ右に出します。名前のないボタンの組などに使います */
  inline?: boolean;
  /** 印を付ける欄（PanelRow、Input など） */
  children: ReactNode;
}

/** 保存していない変更のある欄に付ける印です。欄を 1 つずつ包みます。SaveBar の showsChanges で、印を順に見せられます */
export function ChangeMark({ changed, onRevert, label, inline = false, children }: ChangeMarkProps) {
  const words = useMessages();
  const mark = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => (changed && mark.current ? addChangeMark(mark.current) : undefined), [changed]);

  const [rows, setRows] = useState<readonly string[]>([]);
  const claim = useCallback((id: string) => {
    setRows((now) => [...now, id]);
    return () => setRows((now) => now.filter((row) => row !== id));
  }, []);
  const owner = rows.length === 1 ? rows[0] : null;
  const canRevert = onRevert !== undefined;
  const revert = useRef(onRevert);
  useLayoutEffect(() => {
    revert.current = onRevert;
  });
  const slot = useMemo(() => {
    if (!canRevert) return null;
    const button = (name?: string) => {
      const named = label ?? name;
      return (
        changed && (
          // 出ても行の高さが変わらないように、ボタンの分を上下に食い込ませる
          <span
            data-slot="change-revert"
            className="-my-1 inline-flex shrink-0 opacity-0 transition-opacity group-focus-within/change:opacity-100 group-hover/change:opacity-100 pointer-coarse:-my-2 pointer-coarse:opacity-100"
          >
            <IconButton
              size="xs"
              label={named ? words.changeMark.revertOf(named) : words.changeMark.revert}
              icon={<Undo2 />}
              onClick={() => {
                revert.current?.();
                // ボタンは消えるので、フォーカスを欄の入力に移す（読み上げでも、どの欄を戻したかが分かる）
                if (mark.current) (firstControl(mark.current) ?? mark.current).focus({ preventScroll: true });
              }}
            />
          </span>
        )
      );
    };
    return { claim, owner, button };
  }, [canRevert, changed, claim, label, owner, words]);

  const loose = slot && owner === null && slot.button();
  return (
    <RevertSlotContext value={slot}>
      <div
        ref={mark}
        tabIndex={-1}
        data-slot="change-mark"
        {...(changed && {
          role: "group",
          "aria-label": label ? words.changeMark.changedOf(label) : words.changeMark.changed,
        })}
        className={cn(
          "group/change relative min-w-0 scroll-my-24 outline-none not-last:has-[>[data-slot=panel-row]]:border-b",
          inline && "flex w-fit max-w-full items-center gap-2",
        )}
      >
        {/* 帯と光る枠。欄の外側の余白に描き、中身を動かさない。PanelRow は自分で上下の余白を持つ */}
        {changed && (
          <span
            aria-hidden
            data-tone="warning"
            className="pointer-events-none absolute -inset-x-2.5 -inset-y-1.5 rounded-md transition-[box-shadow] duration-(--duration-slow) before:absolute before:inset-y-1.5 before:left-0 before:w-0.75 before:rounded-full before:bg-tone [:has(>[data-slot=panel-row])>&]:inset-y-0 [[data-flash]>&]:shadow-[inset_0_0_0_2px_var(--tone)]"
          />
        )}
        {/* 名前の行がないときは、中身の幅を変えないように、右上の角に重ねる */}
        {!inline && loose && (
          <span className="surface-float absolute -top-3 right-2 z-1 flex rounded-md! py-1 opacity-0 transition-opacity group-focus-within/change:opacity-100 group-hover/change:opacity-100 pointer-coarse:opacity-100">
            {loose}
          </span>
        )}
        {children}
        {inline && loose}
      </div>
    </RevertSlotContext>
  );
}
