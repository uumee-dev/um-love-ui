import { Field as Base } from "@base-ui/react/field";
import { cn } from "cn";
import { Check } from "lucide-react";
import { type ReactNode, use } from "react";
import type { Option } from "../../lib/option";
import type { StatusTone } from "../../lib/tone";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { InField } from "./field";
import { useFormProblem } from "./form-problem";
import { Spinner } from "./spinner";

/** 入力の高さ。Button の size と同じ高さになります */
export const CONTROL_SIZES = {
  // タッチの端末では 16px にする（小さいと、iOS はフォーカスしたときに画面を拡大する）
  sm: "h-8 text-[0.8125rem] pointer-coarse:h-10 pointer-coarse:text-base",
  md: "h-10 text-sm pointer-coarse:h-11 pointer-coarse:text-base",
  lg: "h-12 text-base",
};
export type ControlSize = keyof typeof CONTROL_SIZES;

/** 開いた候補の面。Select・Combobox・TagInput・SuggestInput で同じ */
export const LIST_POPUP =
  "surface-float float-motion flex max-h-[min(22rem,var(--available-height))] w-(--anchor-width) min-w-44 max-w-(--available-width) flex-col overflow-y-auto p-1.5 outline-none";
export const GROUP_LABEL = "group-head px-2.5";

/** 候補 1 行の中身。選んでいるものには、右に印が付きます */
export function OptionBody({ option, indicator }: { option: Option; indicator?: ReactNode }) {
  return (
    <>
      {option.icon}
      <span className="min-w-0 flex-1">
        <span className="block wrap-anywhere">{option.label}</span>
        {option.description && (
          <span className="wrap-anywhere block font-normal text-muted-foreground text-xs">{option.description}</span>
        )}
      </span>
      {option.meta && <span className="font-normal text-muted-foreground text-xs tabular-nums">{option.meta}</span>}
      {indicator && <span className="flex size-4 text-primary-ink">{indicator}</span>}
    </>
  );
}

/** 候補を取りに行っている間の行 */
export function Loading() {
  const words = useMessages();
  return (
    <p role="status" className="flex shrink-0 items-center gap-2 px-2.5 py-3 text-muted-foreground text-sm">
      <Spinner />
      {words.choice.loading}
    </p>
  );
}

/** 候補の取得に失敗したときの行 */
export function SearchFailure({ children, onRetry }: { children: ReactNode; onRetry?: () => void }) {
  const words = useMessages();
  return (
    <div role="alert" className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 px-2.5 py-3 text-sm">
      <span className="min-w-0 text-danger-ink wrap-anywhere">{children}</span>
      {onRetry && (
        // 入力欄からフォーカスを移さない（移すと、候補の面が閉じる）
        <Button variant="link" onMouseDown={(event) => event.preventDefault()} onClick={onRetry}>
          {words.retry}
        </Button>
      )}
    </div>
  );
}

/** 選んでいる候補の印 */
export function Chosen() {
  return <Check aria-label={useMessages().choice.chosen} />;
}

/** 選ぶものが 1 件もないときの文 */
export function NoOptions() {
  return <p className="px-2.5 py-2 text-muted-foreground text-sm">{useMessages().choice.none}</p>;
}

/** ラジオボタン・チェックボックスの選択肢。選ぶ前に、何が変わるかと、選べない理由を読めます */
export interface ChoiceOption<Value extends string = string> extends Option<Value> {
  /** 選ぶと変わる値。名前と、変わった後の値や差を書きます */
  effects?: readonly { label: string; value: ReactNode; tone?: StatusTone }[];
  /** 選べない理由。渡すと無効になり、理由を出します */
  disabledReason?: string;
}

interface ChoiceLineProps {
  /** 印（チェックボックス・ラジオ・スイッチ） */
  control: ReactNode;
  label?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  meta?: ReactNode;
  disabled?: boolean;
  /** 枠の付いたカードにします。選んでいる間は灯ります */
  card?: boolean;
  error?: ReactNode;
  effects?: ChoiceOption["effects"];
  disabledReason?: string;
  onPreviewChange?: (isPreviewing: boolean) => void;
}

/** 印と名前の 1 行。Checkbox・CheckboxGroup・RadioGroup・Switch で同じ。名前をクリックしても切り替わります */
export function ChoiceLine({
  control,
  label,
  description,
  icon,
  meta,
  disabled = false,
  card = false,
  error: givenError,
  effects,
  disabledReason,
  onPreviewChange,
}: ChoiceLineProps) {
  const inField = use(InField);
  const Line = inField ? Base.Item : Base.Root;
  const [problemRef, problem] = useFormProblem<HTMLDivElement>();
  const error = givenError ?? problem;
  // 名前がないときは Field を作らない（PanelRow の行の名前が、そのまま印の名前になるように）
  if (!label)
    return (
      <span
        data-field-error={error ? true : undefined}
        className={error ? "flex flex-col items-start gap-1 @sm:items-end" : "contents"}
      >
        {control}
        {error && (
          <span role="alert" className="text-danger-ink text-xs leading-relaxed">
            {error}
          </span>
        )}
      </span>
    );
  return (
    <Line
      disabled={disabled}
      {...(!inField && { ref: problemRef, invalid: Boolean(error) })}
      className={cn("group/line min-w-0", disabled && "opacity-45")}
    >
      <Base.Label
        data-tone="primary"
        {...(onPreviewChange && {
          onPointerEnter: () => onPreviewChange(true),
          onPointerLeave: () => onPreviewChange(false),
          onFocus: () => onPreviewChange(true),
          onBlur: () => onPreviewChange(false),
        })}
        className={cn(
          "flex min-w-0 items-start gap-3 text-sm [overflow-wrap:anywhere]",
          disabled ? "cursor-default" : "cursor-pointer",
          card &&
            "h-full rounded-lg bg-field px-4 py-3 shadow-[inset_0_0_0_1px_var(--control-line)] transition-[background-color,box-shadow] duration-(--duration-fast) hover:bg-hover-2 has-data-checked:tone-picked",
        )}
      >
        <span className="flex h-5 items-center">{control}</span>
        {icon && <span className="flex h-5 items-center [&_svg]:size-4">{icon}</span>}
        <span className="min-w-0 flex-1 leading-5">
          <span className="block">{label}</span>
          {description && (
            <span className="block pt-0.5 text-muted-foreground text-xs leading-relaxed">{description}</span>
          )}
          {effects && effects.length > 0 && (
            <span className="flex flex-wrap gap-x-3 pt-0.5 text-xs leading-relaxed">
              {effects.map((effect) => (
                <span key={effect.label} data-tone={effect.tone ?? "neutral"} className="tabular-nums">
                  <span className="text-muted-foreground">{effect.label} </span>
                  <b className="text-tone-ink">{effect.value}</b>
                </span>
              ))}
            </span>
          )}
          {disabledReason && <span className="block pt-0.5 text-xs leading-relaxed">{disabledReason}</span>}
        </span>
        {meta && <span className="text-muted-foreground text-xs leading-5 tabular-nums">{meta}</span>}
      </Base.Label>
      {error && (
        <Base.Error
          match
          className="block pt-1 pl-7.5 text-danger-ink text-xs leading-relaxed group-has-[[role=switch]]/line:pl-14"
        >
          {error}
        </Base.Error>
      )}
    </Line>
  );
}
