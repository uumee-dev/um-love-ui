import type { ReactNode } from "react";

interface EmptyProps {
  /** 何がないかを伝える 1 文 */
  title: string;
  /** なぜ空か、何をすれば増えるか */
  description?: ReactNode;
  /** 文の上に出すアイコン */
  icon?: ReactNode;
  /** 次にすること（Button）。1 つだけ置きます */
  action?: ReactNode;
}

/** 何もないときの表示です。「まだない」と「絞り込みに当てはまらない」では、文を分けます */
export function Empty({ title, description, icon, action }: EmptyProps) {
  return (
    <div className="flex w-full flex-col items-center gap-1.5 py-10 pr-[calc(1.5rem+var(--covered,0px))] pl-6 text-center">
      {icon && (
        <span
          aria-hidden
          data-tone="primary"
          className="mb-3 flex size-18 items-center justify-center rounded-full bg-hover text-tone-ink shadow-[inset_0_1px_0_0_var(--edge-light),inset_0_0_0_1px_var(--border),0_0_48px_-12px_var(--tone)] [&_svg]:size-8 [&_svg]:stroke-[1.5]"
        >
          {icon}
        </span>
      )}
      <p className="max-w-full font-bold wrap-anywhere">{title}</p>
      {description && <p className="max-w-80 text-muted-foreground text-sm leading-relaxed">{description}</p>}
      {action && <div className="pt-3">{action}</div>}
    </div>
  );
}
