import { cn } from "cn";
import type { ReactNode } from "react";
import { type Unit, unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";
import { ButtonBase, type ButtonProps } from "./button";
import { Tooltip } from "./tooltip";

const BLINK = "animate-[busy-blink_var(--duration-loop)_var(--ease-loop)_infinite]";

interface IconButtonProps extends Omit<
  ButtonProps,
  "children" | "aria-label" | "icon" | "iconEnd" | "block" | "align" | "wrap"
> {
  /** 操作の名前。読み上げと、ポインターを乗せたときのツールチップに使います */
  label: string;
  /** アイコン（lucide-react など） */
  icon: ReactNode;
  /** 入れたままにする操作（お気に入りなど）で、オンかどうかを渡します */
  pressed?: boolean;
  /** 右上に出す件数（未読など）。0 は出しません */
  count?: number;
  /** count の数え方（「人」など）。読み上げとツールチップに使います */
  unit?: Unit;
  /** 裏で処理している間は true にします。右上の印が点滅し、操作はできるままです */
  busy?: boolean;
  /** 同じ操作のキー（「Ctrl+Enter」など）。ツールチップの名前の横に出します */
  shortcut?: string;
  /** 押せない理由。disabled のときだけ、ツールチップと読み上げで伝えます */
  disabledReason?: string;
  /** 乗せると別の面が開くボタンで、ツールチップと重なるときに false にします */
  tooltip?: boolean;
  /** ツールチップを出す側 */
  tooltipSide?: "top" | "bottom" | "left" | "right";
}

/** アイコンだけのボタンです。名前を必ず渡します */
export function IconButton({
  label,
  icon,
  pressed,
  tooltipSide = "top",
  variant = "ghost",
  count = 0,
  unit = useMessages().unit,
  busy = false,
  shortcut,
  disabledReason,
  tooltip = true,
  disabled,
  ...props
}: IconButtonProps) {
  const words = useMessages();
  // 印の意味は、名前にも入れる（色と形だけで伝えない）
  const name = words.list([
    ...(label ? [label] : []),
    ...(count > 0 ? [words.count(count, unitFor(unit, count))] : []),
    ...(busy ? [words.iconButton.busy] : []),
  ]);
  const reason = disabled ? disabledReason : undefined;
  const button = (
    <ButtonBase
      square
      aria-label={reason ? words.list([name, reason]) : name}
      aria-keyshortcuts={shortcut?.replace("Ctrl", "Control")}
      disabled={disabled}
      explainsDisabled={reason !== undefined}
      aria-pressed={pressed}
      data-tone="primary"
      variant={variant}
      className={pressed ? "text-tone-ink!" : undefined}
      {...props}
    >
      {icon}
      {count > 0 && (
        <span
          aria-hidden
          className={cn(
            "absolute -top-0.5 -right-0.5 min-w-4 rounded-full bg-primary px-1 text-center text-2xs text-primary-foreground tabular-nums",
            busy && BLINK,
          )}
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
      {busy && count === 0 && (
        <span aria-hidden className={cn("absolute top-1 right-1 size-2 rounded-full bg-primary", BLINK)} />
      )}
      {pressed !== undefined && (
        <span
          aria-hidden
          className={`absolute bottom-0.5 left-1/2 size-1! -translate-x-1/2 ${pressed ? "lamp lamp-on" : "hidden"}`}
        />
      )}
    </ButtonBase>
  );
  if (!tooltip) return button;
  const text = (
    <>
      {name}
      {shortcut && <kbd className="ms-2 font-mono text-muted-foreground">{shortcut}</kbd>}
      {reason && <span className="block text-muted-foreground">{reason}</span>}
    </>
  );
  return (
    <Tooltip text={text} side={tooltipSide}>
      {button}
    </Tooltip>
  );
}
