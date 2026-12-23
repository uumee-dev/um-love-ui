import { cn } from "cn";
import { ArrowDown, ArrowUp, ChevronDown, ListFilter, X } from "lucide-react";
import { type ReactNode, use, useId, useState } from "react";
import { formatDate } from "../../lib/date";
import type { Option } from "../../lib/option";
import { useElementWidth } from "../../lib/use-element-width";
import type { Messages } from "../../locale/ja";
import { type Unit, unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import type { CalendarOptions } from "./calendar";
import { Combobox } from "./combobox";
import { type DateRange, DateRangeInput, type DateRangePreset } from "./date-range-input";
import { Field } from "./field";
import { IconButton } from "./icon-button";
import { Popover } from "./popover";
import { SearchInput } from "./search-input";
import { Select } from "./select";
import { InSidePanel } from "./side-panel";
import { ToggleGroup } from "./toggle-group";

export interface ToolbarFilter {
  /** 絞り込みを見分ける id */
  id: string;
  /** 絞り込みの名前（「タグ」など）。何も選んでいないときは、この名前が出ます */
  label: string;
  /** 選択肢。絞り込まない選択肢（allLabel）は自動で足します。10 件を超えると、文字で絞り込めます */
  options: readonly Option[];
  /** 選んでいる値。絞り込んでいないときは null */
  value: string | null;
  onValueChange: (value: string | null) => void;
}

export interface ToolbarPeriod extends CalendarOptions {
  /** 何の日で絞るか（「入社日」など）。選んでいないときは、この名前が出ます */
  label: string;
  value: DateRange | null;
  onValueChange: (value: DateRange | null) => void;
  /** よく使う期間 */
  presets?: readonly DateRangePreset[];
}

/** 並び順の 1 件 */
export type SortOption = Option & {
  /** この並び順を選んだときの向き。日付なら desc で、新しい順から始まります */
  firstDirection?: "asc" | "desc";
  /** 向きのない並び順（おすすめ順・関連度順など）。選んでいる間は、昇順と降順のボタンを出しません */
  directionless?: boolean;
};

export interface ToolbarSort {
  /** 並び順の選択肢 */
  options: readonly SortOption[];
  value: string;
  /** 昇順（asc）か降順（desc）か */
  direction: "asc" | "desc";
  /** 並び順か向きを変えたときに呼びます */
  onChange: (value: string, direction: "asc" | "desc") => void;
}

/** 選択肢で表せない絞り込み（複数の値・数の範囲など）。入力は利用側が作ります */
export interface ToolbarExtra {
  /** 何の絞り込みか（「価格」など） */
  label: string;
  /** 利用側の入力。広い場所ではボタンから開く面に、狭い場所では「絞り込み」の面の中に置きます */
  control: ReactNode;
  /** 当てている値の短い書き方（「1,000〜3,000 円」など）。絞り込んでいないときは null */
  summary: string | null;
  /** 絞り込みを外します */
  onClear: () => void;
}

interface ListToolbarProps {
  /** 検索の文字 */
  query: string;
  /** 検索の文字が変わったときに呼びます */
  onQueryChange: (query: string) => void;
  /** 何を検索するか（「社員を検索」など） */
  placeholder: string;
  /** 絞り込みの一覧 */
  filters?: readonly ToolbarFilter[];
  /** 期間での絞り込み */
  period?: ToolbarPeriod;
  /** 利用側の入力で絞り込むもの（複数の値・範囲など） */
  extra?: ToolbarExtra;
  /** 並び順の選択 */
  sort?: ToolbarSort;
  /** 一覧の見せ方の切り替え（カード・表など） */
  view?: { options: readonly Option[]; value: string; onValueChange: (value: string) => void };
  /** 見せ方のところに足すもの（まとめ方の Switch など） */
  display?: ReactNode;
  /** いま出ている件数 */
  count: number;
  /** 絞り込む前の件数 */
  total: number;
  /** 右端に置く操作（保存したビューなど） */
  actions?: ReactNode;
  /** 件数の単位（「人」「点」など） */
  unit?: Unit;
  /** 絞り込まない選択肢の名前 */
  allLabel?: string;
  /** 文（filters は絞り込み、sort は並べ替え、view は見せ方、clear は解除） */
  labels?: Partial<Messages["listToolbar"]["labels"]>;
}

function Range({ label, ...props }: ToolbarPeriod) {
  return <DateRangeInput {...props} optional aria-label={label} placeholder={label} />;
}

/** 当てている期間の書き方。よく使う期間は、その名前で出す */
const rangeName = ({ value, presets }: ToolbarPeriod, range: Messages["range"]) => {
  if (!value) return "";
  const preset = presets?.find((item) => item.range.start === value.start && item.range.end === value.end);
  return preset?.label ?? range(formatDate(value.start).slice(5), formatDate(value.end).slice(5));
};

/** 選んでいない状態を表す値。Select は空の文字を値にできないため */
const ALL = "__all__";

/** 候補がこの件数を超える絞り込みは、文字で絞り込めるようにする（Select の使い分けと同じ） */
const SEARCHABLE_OVER = 10;

/**
 * 一覧の上に置く、検索・絞り込み・並び順です。何件に絞ったかと、解除の操作をいつも同じ場所に出します。
 * SidePanel の中に置くと、縦の並びになり、いつも見えるようになります。
 * 置いた場所が狭いと、検索のほかは「絞り込み」のボタンから開く面にまとめ、当てている条件はボタンの下に並べます
 */
export function ListToolbar({
  query,
  onQueryChange,
  placeholder,
  filters = [],
  period,
  extra,
  sort,
  view,
  display,
  count,
  total,
  actions,
  unit = useMessages().unit,
  allLabel = useMessages().listToolbar.all,
  labels,
}: ListToolbarProps) {
  const words = useMessages();
  const text = { ...words.listToolbar.labels, ...labels };
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const active = filters.filter((filter) => filter.value !== null);
  const isExtra = Boolean(extra?.summary);
  const isFiltered = query !== "" || active.length > 0 || Boolean(period?.value) || isExtra;
  // 狭い所に並べると何段にも積まれて、一覧が最初の画面から押し出されるので、ボタンで開閉する。一覧に面を重ねず、結果を見ながら変えられる
  const controls = filters.length + (period ? 1 : 0) + (extra ? 1 : 0) + (sort ? 1 : 0);
  const isCollapsed = controls > 1 && width > 0 && width < 576;
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const isPanel = use(InSidePanel);
  const applied = active.length + (period?.value ? 1 : 0) + (isExtra ? 1 : 0);
  const isDirectionless = sort?.options.find((option) => option.value === sort.value)?.directionless;
  const clear = () => {
    onQueryChange("");
    for (const filter of active) filter.onValueChange(null);
    period?.onValueChange(null);
    if (isExtra) extra?.onClear();
  };
  const select = (filter: ToolbarFilter) => {
    // 名前は欄の中の左に固定し、選んだ値と両方読めるようにする。縦の並びでは、名前は欄の上に出す
    const name = isPanel ? { label: filter.label } : { "aria-label": filter.label };
    const start = !isPanel && (
      <span className="flex shrink-0 items-center gap-1.5">
        {filter.value !== null && <span aria-hidden data-tone="primary" className="lamp lamp-on" />}
        {filter.label}
      </span>
    );
    const options = [{ value: ALL, label: allLabel }, ...filter.options];
    const value = filter.value ?? ALL;
    const change = (next: string | null) => filter.onValueChange(next === null || next === ALL ? null : next);
    return filter.options.length > SEARCHABLE_OVER ? (
      <Combobox {...name} start={start} options={options} value={value} onValueChange={change} />
    ) : (
      <Select {...name} start={start} options={options} value={value} onValueChange={change} />
    );
  };
  const order = sort && (
    <>
      <span className="min-w-0 flex-1">
        <Select
          aria-label={text.sort}
          start={isCollapsed && !isPanel ? text.sort : undefined}
          options={sort.options}
          value={sort.value}
          onValueChange={(next) =>
            sort.onChange(next, sort.options.find((option) => option.value === next)?.firstDirection ?? sort.direction)
          }
        />
      </span>
      {!isDirectionless && (
        <IconButton
          variant="outline"
          label={sort.direction === "asc" ? words.listToolbar.ascending : words.listToolbar.descending}
          icon={sort.direction === "asc" ? <ArrowUp /> : <ArrowDown />}
          onClick={() => sort.onChange(sort.value, sort.direction === "asc" ? "desc" : "asc")}
        />
      )}
    </>
  );
  const chip = (key: string, label: string, value: string | undefined, remove: () => void) => (
    <Button key={key} size="sm" aria-label={words.listToolbar.remove(label)} onClick={remove}>
      <span className="font-normal text-muted-foreground">{label}</span>
      <span className="max-w-40 truncate">{value}</span>
      <X />
    </Button>
  );
  const shape = view && (
    <ToggleGroup
      size="sm"
      iconOnly={!isPanel && view.options.every((option) => option.icon !== undefined)}
      aria-label={text.view}
      options={view.options}
      value={view.value}
      onValueChange={view.onValueChange}
    />
  );
  if (isPanel)
    return (
      <div role="search" aria-label={placeholder} className="flex flex-1 flex-col gap-4">
        {actions && <div className="border-b pb-4">{actions}</div>}
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <h2 className="font-bold">{text.filters}</h2>
          <span aria-live="polite" className="text-muted-foreground text-xs tabular-nums">
            {isFiltered
              ? words.listToolbar.filtered(count, total, unitFor(unit, count), unitFor(unit, total))
              : words.count(total, unitFor(unit, total))}
          </span>
        </div>
        <SearchInput value={query} onValueChange={onQueryChange} placeholder={placeholder} />
        {filters.map((filter) => (
          <div key={filter.id}>{select(filter)}</div>
        ))}
        {period && (
          <Field label={period.label}>
            <Range {...period} />
          </Field>
        )}
        {extra && (
          <Field group label={extra.label}>
            {extra.control}
          </Field>
        )}
        {isFiltered && (
          <Button icon={<X />} block onClick={clear}>
            {text.clear}
          </Button>
        )}
        {order && (
          <div className="flex flex-col gap-1.5 border-t pt-4">
            <span className="font-bold text-sm">{text.sort}</span>
            <span className="flex items-center gap-1.5">{order}</span>
          </div>
        )}
        {(shape || display) && (
          <div className="mt-auto flex flex-col gap-2 border-t pt-4">
            <span className="font-bold text-sm">{text.view}</span>
            {shape}
            {display}
          </div>
        )}
      </div>
    );
  return (
    <div ref={ref} role="search" aria-label={placeholder} className="@container w-full">
      <div className="flex flex-wrap items-center gap-2">
        <span className={isCollapsed ? "min-w-0 flex-1" : "min-w-0 flex-1 basis-56"}>
          <SearchInput value={query} onValueChange={onQueryChange} placeholder={placeholder} />
        </span>
        {isCollapsed ? (
          <Button
            icon={<ListFilter />}
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={() => setIsOpen(!isOpen)}
          >
            {text.filters}
            {applied > 0 && (
              <span className="rounded-full bg-primary px-1.5 text-2xs text-primary-foreground tabular-nums">
                {applied}
              </span>
            )}
            <ChevronDown
              aria-hidden
              className={cn(
                "size-4 text-muted-foreground transition-[rotate] duration-(--duration-base)",
                isOpen && "rotate-180",
              )}
            />
          </Button>
        ) : (
          <>
            {filters.map((filter) => (
              // 中身の幅を基準にする。長い値を選んだ欄は、次の段に回って全部読める
              <span key={filter.id} className="min-w-32 max-w-full flex-[1_1_auto] @2xl:max-w-72 @2xl:flex-[0_1_auto]">
                {select(filter)}
              </span>
            ))}
            {period && (
              // 選ぶと日付と日数が出るので、filters より広く取る
              <span className="min-w-56 max-w-full flex-[1_1_auto] @2xl:max-w-80 @2xl:flex-[0_1_auto]">
                <Range {...period} />
              </span>
            )}
            {extra && (
              // 入力の高さや見出しで段がずれないように、並びにはボタンだけを置いて、入力は開いた面に出す
              <Popover
                align="start"
                trigger={
                  <Button>
                    {extra.summary && <span aria-hidden data-tone="primary" className="lamp lamp-on" />}
                    {extra.label}
                    {extra.summary && <span className="max-w-40 truncate font-normal">{extra.summary}</span>}
                    <ChevronDown aria-hidden className="size-4 text-muted-foreground" />
                  </Button>
                }
              >
                {extra.control}
              </Popover>
            )}
            {order && (
              // 折り返して 1 つだけの段になっても、幅いっぱいには広げない
              <span className="flex min-w-0 max-w-64 flex-1 basis-36 items-center gap-1 @2xl:max-w-52">{order}</span>
            )}
          </>
        )}
      </div>
      {isCollapsed && isOpen && (
        <div id={panelId} className="flex flex-col gap-2 pt-2">
          {filters.map((filter) => (
            <span key={filter.id}>{select(filter)}</span>
          ))}
          {period && <Range {...period} />}
          {extra?.control}
          {order && <span className="flex items-center gap-1">{order}</span>}
        </div>
      )}
      <div className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-muted-foreground text-sm">
        <span aria-live="polite" className="tabular-nums">
          <b className="text-foreground">{count}</b> {unitFor(unit, count)}
          {isFiltered && ` / ${words.count(total, unitFor(unit, total))}`}
        </span>
        {isCollapsed &&
          active.map((filter) =>
            chip(filter.id, filter.label, filter.options.find((option) => option.value === filter.value)?.label, () =>
              filter.onValueChange(null),
            ),
          )}
        {isCollapsed &&
          period?.value &&
          chip("period", period.label, rangeName(period, words.range), () => period.onValueChange(null))}
        {isCollapsed && extra?.summary && chip("extra", extra.label, extra.summary, extra.onClear)}
        {isFiltered && (
          <Button variant="ghost" size="sm" onClick={clear}>
            {text.clear}
          </Button>
        )}
        <span className="ml-auto flex items-center gap-2">
          {actions}
          {display}
          {shape}
        </span>
      </div>
    </div>
  );
}
