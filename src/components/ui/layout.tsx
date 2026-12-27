import { Field } from "@base-ui/react/field";
import { cn } from "cn";
import { type ReactNode, useContext, useId, useLayoutEffect } from "react";
import { useRevertSlot } from "../../lib/revert-slot";
import { SideButtonContext } from "../../lib/side-button";
import type { Tone } from "../../lib/tone";
import { InField } from "./field";
import { useFormProblem } from "./form-problem";

const GAPS = { none: "gap-0", xs: "gap-1", sm: "gap-2", md: "gap-4", lg: "gap-6", xl: "gap-10" };
const ALIGNS = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "items-baseline",
};
const JUSTIFIES = { start: "justify-start", center: "justify-center", end: "justify-end", between: "justify-between" };

interface StackProps {
  children: ReactNode;
  /** 並べる向き */
  direction?: "column" | "row";
  /** 要素の間隔 */
  gap?: keyof typeof GAPS;
  /** 並びと交わる方向の寄せ方 */
  align?: keyof typeof ALIGNS;
  /** 並ぶ方向の寄せ方 */
  justify?: keyof typeof JUSTIFIES;
  /** reading は、設定や文章のように読む画面の幅にそろえ、中央に置きます */
  width?: "full" | "reading";
  /** 余った高さを受け取ります（AppFrame の中で、下の端に SaveBar を置くとき） */
  grow?: boolean;
  /** 入りきらないときに折り返します（row のとき） */
  wrap?: boolean;
  className?: string;
}

/** 子を縦か横に、等しい間隔で並べます */
export function Stack({
  children,
  direction = "column",
  gap = "md",
  align,
  justify,
  wrap = false,
  width = "full",
  grow = false,
  className,
}: StackProps) {
  return (
    <div
      className={cn(
        "flex min-w-0",
        direction === "column" ? "flex-col" : "flex-row",
        GAPS[gap],
        ALIGNS[align ?? (direction === "row" ? "center" : "stretch")],
        justify && JUSTIFIES[justify],
        wrap && "flex-wrap",
        width === "reading" && "mx-auto w-full max-w-3xl",
        grow && "flex-1",
        className,
      )}
    >
      {children}
    </div>
  );
}

interface CardGridProps {
  children: ReactNode;
  /** 1 列の最小の幅（rem）。入る数だけ横に並びます */
  min?: number;
  /** カードの間隔 */
  gap?: "sm" | "md" | "lg";
  /** 子の数より多い列を作らず、余った幅を子で分けます。枚数が決まっている面の並びに使います */
  fill?: boolean;
}

/** カードを並べるグリッドです。画面の幅ではなく、置いた場所の幅で列の数が決まります */
export function CardGrid({ children, min = 13, gap = "md", fill = false }: CardGridProps) {
  return (
    <div
      data-slot="card-grid"
      className={cn("grid", GAPS[gap])}
      style={{ gridTemplateColumns: `repeat(${fill ? "auto-fit" : "auto-fill"}, minmax(min(100%, ${min}rem), 1fr))` }}
    >
      {children}
    </div>
  );
}

interface PageHeaderProps {
  /** ページの見出し */
  title: string;
  /** タイトルの後ろに添える印（「未保存」の Badge など） */
  mark?: ReactNode;
  /** 画面の説明や件数 */
  description?: ReactNode;
  /** タイトルの左に出すアイコン。タイトルと同じ色になります */
  icon?: ReactNode;
  /** タイトルの色。ナビの項目と同じ色にすると、いまいる画面が分かります。省くとプライマリカラーです */
  tone?: Tone;
  /** 右に置く、画面の主な操作 */
  actions?: ReactNode;
}

/** 画面の見出しです。タイトルと主な操作を 1 行に置きます */
export function PageHeader({ title, mark, description, icon, tone = "primary", actions }: PageHeaderProps) {
  const side = useContext(SideButtonContext);
  const claim = side?.claim;
  useLayoutEffect(() => claim?.(), [claim]);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 pb-6">
      <div className="min-w-0 flex-1 basis-60">
        <div
          data-tone={tone}
          className={cn(
            "flex w-fit max-w-full items-center gap-3 [&>svg]:size-8 [&>svg]:shrink-0 [&>svg]:text-(--title-tone,var(--title)) [&>svg]:[stroke-width:2.5]",
            tone !== "primary" && "[--title-tone:var(--tone)]",
          )}
        >
          {icon}
          <h1 className="title-glow min-w-0 wrap-anywhere font-extrabold text-[1.875rem] leading-snug">{title}</h1>
          {mark && <span className="flex shrink-0">{mark}</span>}
        </div>
        {description && <p className="pt-1 text-muted-foreground text-sm">{description}</p>}
      </div>
      {(side?.button || actions) && (
        <div className="flex flex-wrap items-center gap-2">
          {side?.button}
          {actions}
        </div>
      )}
    </div>
  );
}

interface PanelProps {
  /** まとまりの見出し。後ろに、使い方のヒントや Badge を添えられます */
  title?: ReactNode;
  /** 見出しの下に出す説明 */
  description?: ReactNode;
  /** タイトルの右に置く操作 */
  action?: ReactNode;
  /** ほかの Panel や Dialog の中で、1 件ずつ・ひとまとまりずつを分ける、くぼんだ面にします。影と縁の光を持たず、余白も狭くなります */
  inset?: boolean;
  children: ReactNode;
}

/** 関係のある設定や値をまとめる面です。中に PanelRow を並べるか、好きな中身を置きます */
export function Panel({ title, description, action, inset = false, children }: PanelProps) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={title ? titleId : undefined}
      data-slot="panel"
      className={cn("overflow-clip", inset ? "rounded-lg bg-inset shadow-[inset_0_0_0_1px_var(--border)]" : "surface")}
    >
      {(title || description || action) && (
        <div
          data-slot="panel-head"
          className={cn(
            "flex flex-wrap items-center gap-x-3 gap-y-2",
            inset ? "px-3 pt-2.5 text-sm" : "min-h-12 border-b bg-head px-5 py-3",
          )}
        >
          <div className={cn("min-w-0 flex-1", inset ? "basis-16" : "basis-40")}>
            {title && (
              <h2 id={titleId} className="flex flex-wrap items-center gap-x-1.5 gap-y-1 font-bold [&_svg]:size-4">
                {title}
              </h2>
            )}
            {description && <p className="pt-0.5 text-muted-foreground text-sm">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {/* PanelRow は自分で上下の余白を持つ（ChangeMark で包んだものも同じ）。一緒に置いたほかの中身には、同じだけの余白をここで付ける */}
      <div
        data-slot="panel-body"
        className={cn(
          inset ? "px-3 py-3" : "px-5 py-4",
          "flex flex-col gap-3 has-[>[data-slot=panel-row],>[data-slot=change-mark]>[data-slot=panel-row]]:gap-0 has-[>[data-slot=panel-row],>[data-slot=change-mark]>[data-slot=panel-row]]:py-1 has-[>[data-slot=panel-row],>[data-slot=change-mark]>[data-slot=panel-row]]:[&>*:not([data-slot=panel-row],:has(>[data-slot=panel-row]))]:my-3.5",
        )}
      >
        {children}
      </div>
    </section>
  );
}

interface PanelRowProps {
  /** 左に置く項目の名前 */
  label: ReactNode;
  /** 項目の名前の下に出す説明 */
  description?: ReactNode;
  /** 右に置く入力や値。狭い場所では下に回ります。入力の名前は label になるので、入力の側には付けません */
  children: ReactNode;
}

/** Panel の中の 1 行です。左に名前、右に入力や値を置きます */
export function PanelRow({ label, description, children }: PanelRowProps) {
  const [problemRef, problem] = useFormProblem<HTMLDivElement>();
  const revert = useRevertSlot(label);
  return (
    <InField value={true}>
      <Field.Root
        ref={problemRef}
        invalid={problem !== undefined}
        data-slot="panel-row"
        className="@container flex flex-wrap items-center gap-x-6 gap-y-2 border-b py-3.5 last:border-0"
      >
        <div className="min-w-0 flex-1 basis-52">
          <div className="flex min-w-0 items-center gap-2">
            <Field.Label className="block w-fit min-w-0 text-sm">{label}</Field.Label>
            {revert?.place}
          </div>
          {description && (
            <Field.Description className="pt-0.5 text-muted-foreground text-xs">{description}</Field.Description>
          )}
        </div>
        <div className="flex min-w-0 max-w-full items-center gap-2">{children}</div>
        {problem && (
          <Field.Error match className="basis-full text-danger-ink text-xs leading-relaxed">
            {problem}
          </Field.Error>
        )}
      </Field.Root>
    </InField>
  );
}

const TEXT_SIZES = { xs: "text-xs", sm: "text-sm", md: "text-base", lg: "text-lg", xl: "text-xl" };
const TEXT_COLORS = {
  default: "",
  muted: "text-muted-foreground",
  primary: "text-primary-ink",
  danger: "text-danger-ink",
};

interface TextProps {
  children: ReactNode;
  /** 描く HTML の要素 */
  as?: "p" | "span" | "h2" | "h3" | "div";
  size?: keyof typeof TEXT_SIZES;
  /** 文字の色 */
  color?: keyof typeof TEXT_COLORS;
  /** 太字にします */
  bold?: boolean;
  /** 1 行に収め、入りきらない分を省略します */
  truncate?: boolean;
}

/** 文章です。大きさと色を、決まった段から選びます */
export function Text({
  children,
  as: Tag = "p",
  size = "md",
  color = "default",
  bold = false,
  truncate = false,
}: TextProps) {
  return (
    <Tag className={cn(TEXT_SIZES[size], TEXT_COLORS[color], bold && "font-bold", truncate && "truncate")}>
      {children}
    </Tag>
  );
}
