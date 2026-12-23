import type { ReactNode } from "react";
import { useMessages } from "../../locale/use-messages";

interface FormSectionProps {
  /** まとまりの名前（「行事」「公開」など） */
  title: string;
  /** 何を入れるまとまりか */
  description?: ReactNode;
  /** 並べる入力。広い場所では 2 列になります */
  children: ReactNode;
  /** 入力の最小の幅（rem）。入る数だけ横に並びます */
  min?: number;
}

/** 長いフォームを、意味ごとに分けるまとまりです。必須の入力がすべて埋まると、名前の横の印が灯ります */
export function FormSection({ title, description, children, min = 16 }: FormSectionProps) {
  const words = useMessages();
  return (
    <section
      aria-label={title}
      data-tone="primary"
      data-slot="form-section"
      className="group/section surface @container w-full overflow-clip [[data-slot=form-section]+&]:mt-3"
    >
      <div className="grid @3xl:grid-cols-[13rem_minmax(0,1fr)]">
        <header className="flex flex-col gap-1 border-b bg-head px-5 py-4 @3xl:border-r @3xl:border-b-0 @3xl:py-5">
          <h3 className="flex items-center gap-2.5 font-bold">
            {/* 埋まったかどうかは、入力の検証（:invalid）を CSS で見る。書くたびに描き直さない */}
            <span
              aria-hidden
              className="lamp not-group-has-[:is(:required,[data-required])]/section:hidden not-group-has-[:is(input,textarea):invalid]/section:lamp-on"
            />
            {title}
          </h3>
          {description && <p className="text-muted-foreground text-xs leading-relaxed">{description}</p>}
          <p className="pt-1 text-muted-foreground text-xs not-group-has-[:is(:required,[data-required])]/section:hidden">
            <span className="group-has-[:is(input,textarea):invalid]/section:hidden">{words.formSection.done}</span>
            <span className="not-group-has-[:is(input,textarea):invalid]/section:hidden">{words.formSection.rest}</span>
          </p>
        </header>
        <div
          style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${min}rem), 1fr))` }}
          // 長い文・ファイル・選択肢の並びは、1 段いっぱいに置く
          className="grid items-start gap-x-5 gap-y-5 p-5 *:has-[[role=radiogroup],input[type=file],textarea]:col-span-full"
        >
          {children}
        </div>
      </div>
    </section>
  );
}
