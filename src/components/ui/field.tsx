import { Field as Base } from "@base-ui/react/field";
import { Popover } from "@base-ui/react/popover";
import { cn } from "cn";
import { CircleHelp } from "lucide-react";
import { createContext, type ReactNode, use, useId, useRef } from "react";
import { useRevertSlot } from "../../lib/revert-slot";
import { useMessages } from "../../locale/use-messages";
import { useFormProblem } from "./form-problem";

/** 入力と選択のコンポーネントが、共通で受け取る文。渡したものだけを出します */
export interface FieldTexts {
  /** 上に出す名前。PanelRow の中など、名前がほかにあるときは省きます */
  label?: ReactNode;
  /** 下に出す説明 */
  description?: ReactNode;
  /** 直し方を書いたエラーの文。渡すと、縁が赤くなります */
  error?: ReactNode;
  /** 名前の右に「任意」と出します。文字を渡すと、その文字を出します（「空欄可」など） */
  optional?: boolean | string;
  /** 名前の横の「?」をクリックすると出る説明。label があるときに出ます。長い補足に使います（いつも読ませる短い文は description） */
  help?: ReactNode;
  /** 名前の行の右端に置く操作（小さな Button など） */
  action?: ReactNode;
}

/** 値を持つ入力が、共通で受け取るもの */
export interface FormProps {
  /** 渡すと、<form> で送るときに値が入ります。いくつも選ぶ入力は、同じ名前で選んだ数だけ入ります */
  name?: string;
  /** 空のままでは送れないようにします */
  required?: boolean;
  disabled?: boolean;
  /** 値を読めて送れますが、変えられないようにします */
  readOnly?: boolean;
}

/** 自作の入力に付ける属性。children を関数で渡すと受け取れます */
interface FieldControl {
  /** 名前の label と結ぶ id */
  id: string;
  /** 名前の要素の id */
  "aria-labelledby"?: string;
  /** 説明かエラーの文の id */
  "aria-describedby"?: string;
  /** エラーを渡している間は true */
  "aria-invalid"?: true;
}

/** Field の並べ方 */
const FieldSide = createContext(false);

interface FieldLayoutProps {
  /**
   * stack は、名前の下に入力を置きます。
   * side は、置いた場所が広いときに、名前と説明を左、入力を右の列に置きます。狭いときは stack と同じです
   */
  layout: "stack" | "side";
  children: ReactNode;
}

/** 中にあるすべての入力の、名前と入力の並べ方を決めます。設定や編集の画面を囲みます */
export function FieldLayout({ layout, children }: FieldLayoutProps) {
  return <FieldSide value={layout === "side"}>{children}</FieldSide>;
}

/** 左右に分けるときの枠。広いかどうかは、外側の @container で測る */
const SIDE_GRID =
  "grid w-full min-w-0 grid-cols-[minmax(0,1fr)] [grid-template-areas:'name'_'control'_'note'] @2xl:grid-cols-[16rem_minmax(0,1fr)] @2xl:grid-rows-[auto_1fr] @2xl:gap-x-8 @2xl:[grid-template-areas:'name_control'_'note_control']";
/** 小さい入力を、狭いときも名前の右に置く枠 */
const INLINE_GRID =
  "grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-x-3 [grid-template-areas:'name_control'_'note_control']";

/** 名前・入力・説明を、並べ方に合わせて置く */
function Arrange({
  side,
  inline,
  name,
  note,
  error,
  children,
}: {
  side: boolean;
  inline: boolean;
  name: ReactNode;
  note: ReactNode;
  error: ReactNode;
  children: ReactNode;
}) {
  if (!side && !inline)
    return (
      <>
        {name}
        {children}
        {error || note}
      </>
    );
  return (
    <div
      className={cn(
        inline ? INLINE_GRID : SIDE_GRID,
        inline && side && "@2xl:grid-cols-[16rem_minmax(0,1fr)] @2xl:gap-x-8",
      )}
    >
      <div className={cn("flex min-w-0 items-center [grid-area:name] *:min-w-0 *:flex-1", side && "@2xl:min-h-10")}>
        {name}
      </div>
      <div
        className={cn(
          "flex min-w-0 flex-col gap-1.5 [grid-area:control]",
          inline ? "min-h-6 justify-center self-start" : "mt-1.5 @2xl:mt-0",
          // 1 行の入力は短く、長い文は広めに止める（幅いっぱいに伸ばすと、目で追いにくい）
          side && "@2xl:min-h-10 @2xl:max-w-3xl @2xl:**:data-[slot=control-line]:max-w-md",
        )}
      >
        {children}
        {!inline && error}
      </div>
      <div className="flex min-w-0 flex-col gap-1 pt-1 [grid-area:note] empty:hidden">
        {inline && error}
        {!error && note}
      </div>
    </div>
  );
}

// 名前も文もない入力の包み。箱を持たないので、親の space-y などが付けた余白を中身に引き継ぐ
const BARE = "contents [:where(&>*)]:m-[inherit]";

interface FieldProps extends FieldTexts {
  /** 名前を付ける入力。自作の入力は、関数で渡して、受け取った属性を付けます（(control) => <input {...control} />） */
  children: ReactNode | ((control: FieldControl) => ReactNode);
  /** 入力をいくつもまとめて 1 つの名前を付けるとき。中の入力には、それぞれ名前を付けます */
  group?: boolean;
  /** 置いた場所の高さいっぱいに広げます。中の入力も伸びるようにします */
  fill?: boolean;
  /** 狭いときも、入力を名前の右に置きます。Switch のような小さい入力に使います */
  inline?: boolean;
}

/** Field か PanelRow の中か。中の選択肢（ChoiceLine）は Field.Item になり、外では自分が Field.Root になる */
export const InField = createContext(false);

/** 名前の横の「?」。ツールチップはタッチの端末で出ないので、クリックで開く面にする */
function Help({ children }: { children: ReactNode }) {
  const words = useMessages();
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <Popover.Root>
      <Popover.Trigger
        ref={trigger}
        aria-label={words.field.help}
        className="focus-ring relative flex size-4 shrink-0 cursor-pointer self-center rounded-full text-muted-foreground after:absolute after:-inset-3 hover:text-foreground data-popup-open:text-foreground [&_svg]:size-4"
      >
        <CircleHelp aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        {/* 「?」ではなく欄の全体を避ける。上に入りきらなければ下に出し、どちらでも入力欄を隠さない */}
        <Popover.Positioner
          anchor={() => trigger.current?.closest('[data-slot="field"]') ?? trigger.current}
          side="top"
          align="start"
          sideOffset={8}
          collisionPadding={8}
          collisionAvoidance={{ side: "flip", align: "shift", fallbackAxisSide: "none" }}
          className="z-60"
        >
          <Popover.Popup className="surface-float float-motion max-h-(--available-height) w-72 max-w-(--available-width) overflow-y-auto p-4 text-sm leading-relaxed outline-none whitespace-pre-line wrap-anywhere">
            {children}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

interface LabelRowProps {
  /** 名前の要素 */
  name: ReactNode;
  /** 名前の文 */
  label: ReactNode;
  help?: ReactNode;
  action?: ReactNode;
}

/** 名前の行。「?」は名前の Label の外に置く（中に置くと、クリックが入力へのフォーカスになる） */
function LabelRow({ name, label, help, action }: LabelRowProps) {
  const revert = useRevertSlot(label);
  if (!help && !action && !revert) return name;
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
      {name}
      {help && <Help>{help}</Help>}
      {revert?.place}
      {action && <div className="ml-auto flex shrink-0 items-center gap-2 text-xs">{action}</div>}
    </div>
  );
}

/**
 * 名前・説明・エラーを、入力に結び付けます。
 * Input や Select は自分で名前を受け取るので、Field を使うのは、自作の入力や、入力を 2 つ並べるときだけです
 */
export function Field({
  label,
  description,
  error: givenError,
  optional = false,
  help,
  action,
  group = false,
  fill = false,
  inline = false,
  children,
}: FieldProps) {
  const words = useMessages();
  const inField = use(InField);
  const labelId = useId();
  const controlId = useId();
  const noteId = useId();
  const isCustom = typeof children === "function";
  // 囲んでいる Form が見つけた理由も、渡された error と同じ形で出す
  const [problemRef, problem] = useFormProblem<HTMLDivElement>();
  const error = givenError ?? problem;
  const isBare = !label && !description && !givenError;
  // 名前がないものは、左の列に置くものがない
  const isSide = use(FieldSide) && Boolean(label) && !fill;
  const mark = optional && (
    <span className="font-normal text-muted-foreground text-xs">
      {optional === true ? words.field.optional : optional}
    </span>
  );
  const problemLine = error && (
    <p id={noteId} role="alert" className="text-danger-ink text-xs leading-relaxed">
      {error}
    </p>
  );
  const descriptionLine = !error && description && (
    <p id={noteId} className="text-muted-foreground text-xs leading-relaxed">
      {description}
    </p>
  );
  const note = problemLine || descriptionLine;
  // まとまりと自作の入力は、Base UI の Field を使わずに、自分で名前と説明を結ぶ
  if (group || isCustom) {
    const Name = group ? "span" : "label";
    return (
      <div
        ref={problemRef}
        data-slot="field"
        role={group ? "group" : undefined}
        aria-labelledby={group && label ? labelId : undefined}
        aria-describedby={group && note ? noteId : undefined}
        data-field-error={isCustom && error ? true : undefined}
        className={cn(
          "flex w-full min-w-0 flex-col gap-2",
          !group && "gap-1.5",
          fill && "h-full min-h-0 flex-1",
          isSide && "@container",
        )}
      >
        <Arrange
          side={isSide}
          inline={inline}
          error={problemLine}
          note={descriptionLine}
          name={
            label && (
              <LabelRow
                label={label}
                help={help}
                action={action}
                name={
                  <Name
                    id={labelId}
                    {...(!group && { htmlFor: controlId })}
                    className="flex w-fit items-baseline gap-2 font-bold text-sm"
                  >
                    {label}
                    {mark}
                  </Name>
                }
              />
            )
          }
        >
          {typeof children === "function" ? (
            <InField value={false}>
              {children({
                id: controlId,
                "aria-labelledby": label ? labelId : undefined,
                "aria-describedby": note ? noteId : undefined,
                "aria-invalid": error ? true : undefined,
              })}
            </InField>
          ) : (
            children
          )}
        </Arrange>
      </div>
    );
  }
  // PanelRow の中などで名前がないときは、Root を重ねない（外の名前が、そのまま入力の名前になるように）。
  // エラーは data-field-error で入力の縁に伝える。包む要素はいつも同じにして、入力を作り直さない
  if (inField && !label)
    return (
      <div
        data-field-error={error ? true : undefined}
        className={isBare ? BARE : cn("flex w-full min-w-0 flex-col gap-1.5", fill && "h-full min-h-0 flex-1")}
      >
        {children}
        {note}
      </div>
    );
  // 文のないときも Root で包む。エラーが出た瞬間に入力が作り直され、フォーカスと入力中の文字が失われないように
  return (
    <InField value={!isBare}>
      <Base.Root
        // 名前も文もない入力は、理由を出す場所を持たない。外の Field か PanelRow が受け持つ
        ref={isBare ? undefined : problemRef}
        data-slot="field"
        invalid={Boolean(error)}
        className={
          isBare
            ? BARE
            : cn("flex w-full min-w-0 flex-col gap-1.5", fill && "h-full min-h-0 flex-1", isSide && "@container")
        }
      >
        <Arrange
          side={isSide}
          inline={inline}
          name={
            label && (
              <LabelRow
                label={label}
                help={help}
                action={action}
                name={
                  <Base.Label className="flex w-fit items-baseline gap-2 font-bold text-sm">
                    {label}
                    {mark}
                  </Base.Label>
                }
              />
            )
          }
          error={
            error && (
              <Base.Error match className="text-danger-ink text-xs leading-relaxed">
                {error}
              </Base.Error>
            )
          }
          note={
            description && (
              <Base.Description className="text-muted-foreground text-xs leading-relaxed">
                {description}
              </Base.Description>
            )
          }
        >
          {children}
        </Arrange>
      </Base.Root>
    </InField>
  );
}
