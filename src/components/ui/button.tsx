import { Button as Base } from "@base-ui/react/button";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "cn";
import { type ComponentProps, type ReactElement, type ReactNode, useId } from "react";
import { withChildren } from "../../lib/with-children";
import { Spinner } from "./spinner";
import { Tooltip } from "./tooltip";

const VARIANTS = {
  solid:
    "bg-primary text-primary-foreground shadow-[inset_0_1px_0_0_oklch(1_0_0/35%),0_0_16px_-6px_var(--primary)] hover:shadow-[inset_0_1px_0_0_oklch(1_0_0/45%),0_0_26px_-2px_var(--primary)] active:shadow-[inset_0_0_0_1px_oklch(1_0_0/60%),0_0_40px_2px_var(--primary)]",
  outline:
    "bg-field shadow-[inset_0_0_0_1px_var(--control-line)] hover:bg-hover-2 hover:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary-ink)_70%,transparent)] active:shadow-[inset_0_0_0_1.5px_var(--primary-ink),0_0_28px_-2px_var(--primary)]",
  ghost:
    "text-muted-foreground hover:bg-hover-2 hover:text-foreground active:shadow-[inset_0_0_0_1px_var(--primary-ink),0_0_22px_-4px_var(--primary)]",
  link: "text-primary-ink underline decoration-current/40 underline-offset-4 hover:decoration-current",
  overlay: "bg-[oklch(0_0_0/55%)] text-white backdrop-blur-sm hover:bg-[oklch(0_0_0/72%)]",
};
const DANGERS = {
  solid:
    "bg-danger! shadow-[inset_0_1px_0_0_oklch(1_0_0/35%),0_0_16px_-6px_var(--danger)]! hover:shadow-[inset_0_1px_0_0_oklch(1_0_0/45%),0_0_26px_-2px_var(--danger)]!",
  outline: "text-danger-ink",
  ghost: "text-danger-ink! hover:text-danger-ink",
  link: "text-danger-ink!",
  overlay: "hover:bg-danger!",
};
const SIZES = {
  xs: "h-6 gap-1 px-2 text-xs pointer-coarse:h-9",
  sm: "h-8 gap-1.5 px-3 text-[0.8125rem] pointer-coarse:h-10",
  md: "h-10 gap-2 px-4 text-sm pointer-coarse:h-11",
  lg: "h-12 gap-2 px-6 text-base",
};
/** 文の中に置くリンク風のボタン。高さを持たず、タッチで押せる範囲だけを広げる */
const LINK_SIZES = {
  xs: "gap-1 text-xs after:absolute after:-inset-x-1 after:-inset-y-3",
  sm: "gap-1 text-xs after:absolute after:-inset-x-1 after:-inset-y-3",
  md: "gap-1 text-sm after:absolute after:-inset-x-1 after:-inset-y-3",
  lg: "gap-1.5 text-base after:absolute after:-inset-x-1 after:-inset-y-2",
};
const SQUARES = {
  xs: "px-0! w-6 pointer-coarse:w-9",
  sm: "px-0! w-8 pointer-coarse:w-10",
  md: "px-0! w-10 pointer-coarse:w-11",
  lg: "px-0! w-12",
};

/** 折り返すときは、高さを中身に合わせる。最低の高さは、折り返さないときと同じ */
const WRAPS = {
  xs: "min-h-6 py-0.5 pointer-coarse:min-h-9",
  sm: "min-h-8 py-1.5 pointer-coarse:min-h-10",
  md: "min-h-10 py-2 pointer-coarse:min-h-11",
  lg: "min-h-12 py-2.5",
};
const ALIGNS = { center: "", start: "justify-start", between: "justify-between" };

/** 理由を読ませるためにポインターを受けるボタンは、乗せても押しても光らせない（押せるように見えるため） */
const withoutReaction = (look: string) => look.replace(/(?:hover|active):\S+/g, "");

export interface ButtonProps extends Omit<ComponentProps<typeof Base>, "className" | "render" | "nativeButton"> {
  /**
   * solid は、その画面でいちばん大事な操作 1 つだけに使います。
   * link は文や見出しの横に置く文字だけの操作、overlay は画像の上に重ねる操作です
   */
  variant?: keyof typeof VARIANTS;
  /** xs は、一覧の行や見出しの横のような狭い所だけに使います */
  size?: keyof typeof SIZES;
  /** 元に戻せない操作で指定します */
  danger?: boolean;
  /** 名前の左に出すアイコン */
  icon?: ReactNode;
  /** 名前の右に出すアイコン（移動の矢印や、開く印） */
  iconEnd?: ReactNode;
  /** 画面を移るリンクにするときに渡します（<a href="…" /> や、ルーターのリンク）。読み上げでもリンクになります */
  render?: ReactElement<Record<string, unknown>>;
  /** 処理している間か。幅を変えずに、読み込みの印を出します */
  loading?: boolean;
  /** 置いた場所の幅いっぱいに広げます */
  block?: boolean;
  /** 幅が余るときの寄せ方。縦に並べる操作は start、名前と iconEnd を両端に離すときは between にします */
  align?: keyof typeof ALIGNS;
  /** 長い名前を、省略せずに折り返します */
  wrap?: boolean;
  /** 押せない理由。disabled のときだけ、ツールチップと読み上げで伝えます。ときどき押せなくなるボタンでは、いつも渡しておきます */
  disabledReason?: string;
}

/** 操作を実行するボタンです。リンクにするときは、render に a 要素を渡します */
export function Button({ variant = "outline", size = "md", block = false, ...props }: ButtonProps) {
  const button = (
    <ButtonBase
      variant={variant}
      size={size}
      className={block ? "w-full min-w-0 shrink overflow-hidden" : undefined}
      {...props}
    />
  );
  // 押せるかどうかが変わっても同じ組み立てにする（ボタンを作り直すと、フォーカスが外れる）
  if (!("disabledReason" in props)) return button;
  return (
    <Tooltip text={props.disabledReason} disabled={!props.disabled || !props.disabledReason}>
      {button}
    </Tooltip>
  );
}

interface ButtonBaseProps extends Omit<ButtonProps, "block"> {
  className?: string;
  /** アイコンだけの正方形にします */
  square?: boolean;
  /** 押せない間も、理由を読めるようにフォーカスとポインターを受ける。disabledReason を渡したときは、自分で決まる */
  explainsDisabled?: boolean;
}

/** Button と IconButton の共通の形。公開しません */
export function ButtonBase({
  variant = "outline",
  size = "md",
  danger = false,
  icon,
  iconEnd,
  align = "center",
  wrap = false,
  loading = false,
  square = false,
  disabled,
  disabledReason,
  explainsDisabled = Boolean(disabled && disabledReason),
  className,
  render,
  children,
  ...props
}: ButtonBaseProps) {
  const reasonId = useId();
  const reason = disabled ? disabledReason : undefined;
  const reacts = explainsDisabled ? withoutReaction : (look: string) => look;
  const look = cn(
    "focus-ring relative inline-flex max-w-full shrink-0 select-none items-center justify-center whitespace-nowrap rounded-md font-bold transition-[background-color,box-shadow,color,translate] duration-(--duration-slow) active:translate-y-px active:transition-none [&_svg]:size-4 [&_svg]:shrink-0",
    reacts(VARIANTS[variant]),
    danger && reacts(DANGERS[variant]),
    variant === "link" ? LINK_SIZES[size] : SIZES[size],
    square && SQUARES[size],
    ALIGNS[align],
    wrap && ["h-auto! shrink whitespace-normal text-start", WRAPS[size]],
    explainsDisabled ? "cursor-not-allowed! active:translate-y-0" : "data-disabled:pointer-events-none",
    disabled && !loading && "opacity-45",
    loading && "cursor-wait! active:translate-y-0",
    className,
  );
  // 名前は render の要素の中にも書ける（<a href="…">開く</a>）。どちらに書いても、アイコンと一緒に出す
  const text = children ?? (render?.props.children as ReactNode);
  const content = (
    <>
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center">
          <Spinner />
        </span>
      )}
      <span className={cn("inline-flex min-w-0 items-center gap-[inherit]", loading && "invisible")}>
        {icon}
        {typeof text === "string" ? <span className={wrap ? "wrap-anywhere" : "truncate"}>{text}</span> : text}
      </span>
      {iconEnd && <span className={cn("inline-flex shrink-0", loading && "invisible")}>{iconEnd}</span>}
      {/* 名前には混ぜず、説明として読ませる */}
      {reason && (
        <span id={reasonId} hidden>
          {reason}
        </span>
      )}
    </>
  );
  // Base UI の Button に a を渡すと role="button" が付き、読み上げでリンクだと分からなくなるので、分けて描く
  // 無効と処理中は、移れないようにボタンとして描く（a には無効がなく、中ボタンや右クリックでも開ける）
  if (render && !disabled && !loading) {
    return <LinkElement render={withChildren(render, content)} className={look} {...(props as ComponentProps<"a">)} />;
  }
  return (
    <Base
      type="button"
      disabled={disabled || loading}
      focusableWhenDisabled={loading || explainsDisabled}
      aria-busy={loading || undefined}
      className={look}
      {...props}
      aria-describedby={cn(props["aria-describedby"], reason && reasonId) || undefined}
    >
      {content}
    </Base>
  );
}

function LinkElement({ render, ...props }: ComponentProps<"a"> & { render: ReactElement<Record<string, unknown>> }) {
  return useRender({ render, defaultTagName: "a", props });
}
