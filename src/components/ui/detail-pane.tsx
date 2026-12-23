import { cn } from "cn";
import type { ReactNode } from "react";
import type { Tone } from "../../lib/tone";

interface DetailPaneProps {
  /** 選んでいる 1 件の名前 */
  title: string;
  /** 名前の上に出す、どこのものか（会社名・フォルダ名など） */
  context?: ReactNode;
  /** 右上に出す番号や型番。名前と見分けられるように、枠を付けます */
  code?: string;
  /** 名前の下に並べる、判断に使う値（状態・担当・期限など） */
  facts?: readonly { label: string; value: ReactNode }[];
  /** 見出しに差す光の色。省くと、一覧で選んだ行と同じ色でつながります */
  tone?: Tone;
  /** 右上に置く操作（前後の 1 件へ送る Pager・メニューなど） */
  actions?: ReactNode;
  /** 下の端に残す操作や入力。中身をスクロールしても、いつも見えます */
  footer?: ReactNode;
  /** 中身が自分でスクロールするとき（MessageList など）に指定します。余白を付けず、高さいっぱいに広げます */
  fill?: boolean;
  children: ReactNode;
}

/** 選んでいる 1 件の中身です。見出し・中身・操作の 3 段に分け、中身だけをスクロールします。ListDetail の中のほか、高さの決まった場所にも置けます */
export function DetailPane({
  title,
  context,
  code,
  facts,
  tone = "primary",
  actions,
  footer,
  fill = false,
  children,
}: DetailPaneProps) {
  // 名前の上に出すものがないときは、操作を名前の横に置く（ボタンだけの段を作らない）
  const hasTop = Boolean(context || code);
  return (
    <section aria-label={title} className="flex h-full min-h-0 w-full flex-col [&:not([data-raised]_*)]:surface-raised">
      <header
        data-tone={tone}
        className="@container shrink-0 rounded-t-xl border-b bg-[linear-gradient(100deg,color-mix(in_oklab,var(--tone)_26%,transparent),color-mix(in_oklab,var(--tone)_4%,transparent)_70%)] bg-raised-head px-5 pt-4 pb-4"
      >
        {hasTop && (
          <div className="flex min-h-7 flex-wrap items-center gap-2 pb-1">
            {/* 狭い場所で番号と操作に押されて読めなくなるときは、上の段に分ける */}
            <span className="min-w-0 flex-1 basis-32 truncate text-muted-foreground text-xs">{context}</span>
            {code && (
              <span className="shrink-0 rounded-sm border border-control-line px-1.5 text-muted-foreground text-xs leading-5 tabular-nums">
                {code}
              </span>
            )}
            {actions}
          </div>
        )}
        <div className="flex items-start gap-2">
          <h2 className="min-w-0 flex-1 wrap-anywhere font-bold text-xl leading-snug">{title}</h2>
          {!hasTop && actions}
        </div>
        {facts && facts.length > 0 && (
          <dl className="flex flex-wrap gap-x-6 gap-y-2 pt-3 text-sm">
            {facts.map((fact) => (
              <div key={fact.label} className="min-w-0">
                <dt className="pb-1 text-muted-foreground text-xs">{fact.label}</dt>
                <dd className="flex min-h-6 items-center gap-2">{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </header>
      <div className={cn("min-h-0 flex-1", fill ? "overflow-hidden" : "overflow-y-auto p-5")}>{children}</div>
      {footer && (
        <footer
          data-toast-avoid=""
          className="shrink-0 rounded-b-xl border-t bg-raised-head px-4 py-3.5 shadow-[0_-12px_22px_-18px_oklch(0_0_0/45%)]"
        >
          {footer}
        </footer>
      )}
    </section>
  );
}
