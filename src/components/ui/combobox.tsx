import { Combobox as Base } from "@base-ui/react/combobox";
import { cn } from "cn";
import { ChevronDown, Plus, X } from "lucide-react";
import { type ReactElement, type ReactNode, useState } from "react";
import { isImeComposing } from "../../lib/ime";
import { matchesQuery, normalizeText } from "../../lib/match";
import { groupOptions, type Option } from "../../lib/option";
import { useOptionMemory } from "../../lib/use-option-memory";
import { type Unit, unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";
import {
  Chosen,
  CONTROL_SIZES,
  type ControlSize,
  GROUP_LABEL,
  LIST_POPUP,
  Loading,
  OptionBody,
  SearchFailure,
} from "./choice-parts";
import { Field, type FieldTexts, type FormProps } from "./field";
import { useFormValue } from "./form-reset";

type OptionGroup = { value: string; items: Option[] };

interface OptionPopupProps {
  empty: ReactNode;
  /** 候補を取りに行っている間か */
  loading?: boolean;
  /** 候補の上に置くもの */
  header?: ReactNode;
  className?: string;
}

/** 候補の面。Combobox と TagInput で同じ */
export function OptionPopup({ empty, loading = false, header, className }: OptionPopupProps) {
  return (
    <Base.Portal>
      <Base.Positioner sideOffset={6} collisionPadding={8} className="z-60">
        <Base.Popup className={cn(LIST_POPUP, className)} aria-busy={loading || undefined}>
          {header}
          {loading && <Loading />}
          <Base.Empty>
            {!loading && empty && <p className="px-2.5 py-3 text-muted-foreground text-sm">{empty}</p>}
          </Base.Empty>
          <Base.List>
            {(group: OptionGroup) => (
              <Base.Group key={group.value} items={group.items}>
                {group.value && <Base.GroupLabel className={GROUP_LABEL}>{group.value}</Base.GroupLabel>}
                <Base.Collection>
                  {(option: Option) => (
                    <Base.Item
                      key={option.value}
                      value={option}
                      disabled={option.disabled}
                      className="row data-selected:font-bold"
                    >
                      <OptionBody
                        option={option}
                        indicator={
                          <Base.ItemIndicator>
                            <Chosen />
                          </Base.ItemIndicator>
                        }
                      />
                    </Base.Item>
                  )}
                </Base.Collection>
              </Base.Group>
            )}
          </Base.List>
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}

/** 「作る」の行の値。選択肢の値と重ならないもの */
const CREATE = "\u0000create";

/** いま出ている候補の件数。絞り込んでいる間は、全体の件数も出す */
function ResultCount({ unit, total }: { unit: Unit; total?: number }) {
  const words = useMessages();
  const groups = Base.useFilteredItems<OptionGroup>();
  const count = groups.flatMap((group) => group.items).filter((item) => item.value !== CREATE).length;
  return (
    <Base.Status className="shrink-0 px-2.5 pt-0.5 pb-1.5 text-muted-foreground text-xs tabular-nums">
      {total === undefined || total === count
        ? `${count} ${unitFor(unit, count)}`
        : words.combobox.countOf(count, total, unitFor(unit, total))}
    </Base.Status>
  );
}

interface ComboboxProps extends FieldTexts, FormProps {
  /** 選択肢 */
  options: readonly Option[];
  /** 選んでいる値。選んでいないときは null */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** 何も選んでいないときに出す文 */
  placeholder?: string;
  /** 当てはまる候補がないときの文 */
  empty?: ReactNode;
  /** 渡すと、絞り込みは呼び出し側で行います。文字を書くたびに呼ぶので、当てはまる選択肢を options に渡します */
  onSearch?: (query: string) => void;
  /** 選択肢を取りに行っている間か */
  loading?: boolean;
  /** 候補を取りに行くのに失敗したときの文。渡している間、候補の面に出します */
  searchError?: ReactNode;
  /** searchError の横に「やり直す」を出し、クリックされたら呼びます */
  onRetry?: () => void;
  /** 名前と説明のほかに、value（番号や ID）でも見つかるようにします */
  searchValue?: boolean;
  /** 当てはまる件数を、候補の上に出します。絞り込んでいる間は、全体の件数も出ます */
  showsCount?: boolean;
  /** showsCount の数え方（「人」など） */
  unit?: Unit;
  /** 渡すと、同じ名前がないときに「作る」を出します。作った選択肢の value を返すと、そのまま選びます */
  onCreate?: (label: string) => string | void;
  /** 渡すと、入力欄の代わりにこのボタンを置き、開いた面の中で絞り込みます */
  trigger?: ReactElement<Record<string, unknown>>;
  /** 最初から候補を開いておきます。表のセルのように、クリックしてから欄を出すときに使います */
  defaultOpen?: boolean;
  /** 候補を開いた・閉じたときに呼びます */
  onOpenChange?: (open: boolean) => void;
  /** 欄の中の左に置くもの（アイコンや「担当」のような短い名前）。省くと、選んでいる選択肢の icon を出します */
  start?: ReactNode;
  size?: ControlSize;
  "aria-label"?: string;
}

/**
 * 文字で絞り込んで、一覧から 1 つを選びます。名前と説明のどちらでも見つかります。
 * 空白で区切ると、すべての言葉を含むものに絞ります。全角と半角、大文字と小文字は区別しません
 */
export function Combobox({
  label,
  description,
  error,
  optional,
  help,
  action,
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  empty = useMessages().combobox.empty,
  onSearch,
  loading = false,
  searchError,
  onRetry,
  searchValue = false,
  showsCount = false,
  unit = useMessages().unit,
  onCreate,
  trigger,
  defaultOpen,
  onOpenChange,
  start,
  size = "md",
  disabled,
  name,
  required,
  readOnly,
  "aria-label": ariaLabel,
}: ComboboxProps) {
  const words = useMessages();
  const [typed, setTyped] = useState<string | null>(null);
  const seen = useOptionMemory(options);
  const [now, setNow, reset] = useFormValue<string | null>(value, defaultValue, null, onValueChange, () =>
    setTyped(null),
  );
  const chosen = (now === null ? undefined : seen.get(now)) ?? null;
  // typed は書いている途中の文字。離れたら捨て、欄にはいつも選んでいる名前を出す
  const query = (typed ?? "").trim();
  const creates =
    onCreate &&
    query !== "" &&
    !loading &&
    !options.some((option) => normalizeText(option.label) === normalizeText(query));
  const items: Option[] = [
    ...options,
    ...(creates ? [{ value: CREATE, label: words.combobox.create(query), icon: <Plus /> }] : []),
  ];
  const filter = (option: Option, text: string) =>
    option.value === CREATE ||
    text === chosen?.label ||
    matchesQuery(text, [option.label, option.description, searchValue && option.value]);
  const clear = optional && !readOnly && !disabled && (
    <Base.Clear
      aria-label={words.combobox.clear}
      className="focus-ring flex aspect-square h-full items-center justify-center rounded-md text-muted-foreground hover:text-foreground [&_svg]:size-4"
    >
      <X />
    </Base.Clear>
  );
  const input = (
    <Base.Input
      aria-label={trigger ? (ariaLabel ?? placeholder ?? words.combobox.filter) : ariaLabel}
      placeholder={placeholder}
      // 欄に入りきらない長い名前も、ポインターを乗せれば読める
      title={chosen?.label}
      onKeyDown={(event) => {
        // 変換中の Enter と矢印は、変換に任せる
        if (isImeComposing(event.nativeEvent)) event.preventBaseUIHandler();
      }}
      onBlur={() => setTyped(null)}
      // 選んである名前が残ったままだと、打った文字が後ろに続いて何も当たらない
      onFocus={(event) => event.currentTarget.select()}
      className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
    />
  );
  return (
    <Field label={label} description={description} error={error} optional={optional} help={help} action={action}>
      {reset}
      <Base.Root
        items={groupOptions(items)}
        value={chosen}
        onValueChange={(next: Option | null, details) => {
          // 閉じている間の Esc では外さない。任意でないときは、文字を消しても前の選択を残す
          if (details.reason === "escape-key" || (next === null && !optional)) return;
          if (next?.value === CREATE) {
            const made = onCreate?.(query);
            setTyped(null);
            if (made === undefined) return;
            seen.set(made, { value: made, label: query });
            setNow(made);
            return;
          }
          setNow(next?.value ?? null);
        }}
        isItemEqualToValue={(a: Option, b: Option) => a.value === b.value}
        inputValue={typed ?? (trigger ? "" : (chosen?.label ?? ""))}
        onInputValueChange={(next, details) => {
          setTyped(next);
          if (details.reason === "input-change") onSearch?.(next);
        }}
        defaultOpen={defaultOpen}
        onOpenChange={(open) => {
          if (open) onSearch?.("");
          else if (trigger) setTyped(null);
          onOpenChange?.(open);
        }}
        filter={onSearch ? null : filter}
        disabled={disabled}
        name={name}
        required={required}
        readOnly={readOnly}
        autoHighlight
      >
        {trigger ? (
          <Base.Trigger render={trigger} />
        ) : (
          <Base.InputGroup
            data-slot="control-line"
            className={cn("control control-well flex w-full min-w-0 items-center pl-3", CONTROL_SIZES[size])}
          >
            {(start ?? chosen?.icon) && (
              <span className="flex pr-2 text-muted-foreground [&_svg]:size-4">{start ?? chosen?.icon}</span>
            )}
            {input}
            {clear}
            <Base.Trigger
              aria-label={words.combobox.open}
              data-control-open=""
              className="flex h-full items-center pr-3 pl-1 text-muted-foreground transition-[rotate] duration-(--duration-base) [&_svg]:size-4"
            >
              <ChevronDown />
            </Base.Trigger>
          </Base.InputGroup>
        )}
        <OptionPopup
          empty={searchError ? null : empty}
          loading={loading}
          className={trigger ? "w-72" : undefined}
          header={
            <>
              {trigger && (
                <div
                  className={cn("control control-well mb-1.5 flex w-full shrink-0 items-center pl-3", CONTROL_SIZES.md)}
                >
                  {input}
                  {clear}
                </div>
              )}
              {searchError && !loading && <SearchFailure onRetry={onRetry}>{searchError}</SearchFailure>}
              {showsCount && !loading && !searchError && (
                <ResultCount unit={unit} total={onSearch ? undefined : options.length} />
              )}
            </>
          }
        />
      </Base.Root>
    </Field>
  );
}
