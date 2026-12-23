import { cn } from "cn";
import { ChevronDown } from "lucide-react";
import { type ReactNode, useState } from "react";
import { barSpan } from "../../lib/bar";
import type { Tone } from "../../lib/tone";
import { type Unit, unitFor } from "../../locale/unit";
import { useMessages, useNumberFormat } from "../../locale/use-messages";
import { Empty } from "./empty";
import { type LinkRender, PressFace } from "./press-face";

export interface BarItem {
  /** 項目を見分ける id。onOpen と current で使います */
  id: string;
  /** 項目の名前 */
  label: string;
  /** 量。棒の長さと並び順になります。負の値は、0 の位置から左へ伸びます */
  value: number;
  /** 名前の左に出すアイコンや画像 */
  icon?: ReactNode;
  /** 名前の後ろの補足 */
  note?: ReactNode;
  /** 分類の色。省くと、BarList の tone になります */
  tone?: Tone;
  /** 行をリンクにするときの要素（<a href="…" /> やルーターのリンク） */
  render?: LinkRender;
}

interface BarListProps {
  /** 何を比べているか（読み上げ用） */
  label: string;
  /** 比べる項目 */
  items: readonly BarItem[];
  /** 値の書き方（「12 GB」など） */
  format?: (value: number) => string;
  /** 棒の端にする量。割合を出すときは 100 を渡します。省くと、いちばん多い値です */
  max?: number;
  /** 量の多い順に並べ替えます。曜日や段階のように順番に意味があるときは false にします */
  sort?: boolean;
  /** まとめた残りの量を足して出します。割合や平均のように、足せない値では false にします */
  sumRest?: boolean;
  /** 出す数。残りは「ほか N 件」にまとめて、クリックで開きます */
  limit?: number;
  /** 項目の数え方（「人」「枚」など） */
  unit?: Unit;
  /** 行をクリックしたときの動き */
  onOpen?: (id: string) => void;
  /** いま開いている項目の id */
  current?: string;
  tone?: Tone;
  /** 項目がないときに出すもの */
  empty?: ReactNode;
}

/** 項目どうしの量を、棒の長さで比べます */
export function BarList({
  label,
  items,
  format = useNumberFormat(),
  max,
  sort = true,
  sumRest = true,
  limit,
  unit = useMessages().unit,
  onOpen,
  current,
  tone = "primary",
  empty = <Empty title={useMessages().noData} />,
}: BarListProps) {
  const words = useMessages();
  const [isAll, setIsAll] = useState(false);
  if (items.length === 0) return empty;
  const sorted = sort ? items.toSorted((a, b) => b.value - a.value) : items;
  const values = items.map((item) => item.value);
  // 残りが 1 件だけなら、まとめるより出すほうが分かる
  const isFolded = limit !== undefined && sorted.length > limit + 1;
  const shown = isFolded && !isAll ? sorted.slice(0, limit) : sorted;
  const rest = isFolded ? sorted.slice(limit) : [];
  return (
    <div className="w-full min-w-0">
      <ul aria-label={label} className="flex flex-col gap-0.5">
        {shown.map((item) => {
          const opens = onOpen !== undefined || item.render !== undefined;
          const Row = opens ? PressFace : "div";
          return (
            <li key={item.id} data-tone={item.tone ?? tone}>
              <Row
                {...(opens && { render: item.render, onClick: () => onOpen?.(item.id) })}
                aria-current={item.id === current || undefined}
                className={cn(
                  "block w-full rounded-md px-2 py-1.5 text-left text-sm [&_svg]:size-4 [&_svg]:shrink-0",
                  opens && "focus-ring -outline-offset-2! cursor-pointer",
                  opens && item.id !== current && "row-glow",
                  item.id === current && "tone-chosen",
                )}
              >
                <span className="flex items-center gap-2 pb-1.5">
                  {item.icon}
                  <span className="min-w-0 flex-1 wrap-anywhere">
                    {item.label}
                    {item.note && <span className="pl-2 text-muted-foreground text-xs">{item.note}</span>}
                  </span>
                  <span className="shrink-0 font-bold tabular-nums">{format(item.value)}</span>
                </span>
                <span aria-hidden className="gauge block h-1.5">
                  <span
                    className="gauge-fill"
                    style={{
                      marginLeft: `${barSpan(item.value, values, max).start}%`,
                      width: `${barSpan(item.value, values, max).width}%`,
                    }}
                  />
                </span>
              </Row>
            </li>
          );
        })}
      </ul>
      {isFolded && (
        <button
          type="button"
          aria-expanded={isAll}
          onClick={() => setIsAll((now) => !now)}
          className="focus-ring mt-1 flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-muted-foreground text-sm hover:bg-hover pointer-coarse:min-h-11"
        >
          <ChevronDown
            aria-hidden
            className={cn("size-4 transition-[rotate] duration-(--duration-base)", isAll && "rotate-180")}
          />
          <span className="flex-1">
            {isAll && limit !== undefined
              ? (sort ? words.barList.onlyTop : words.barList.onlyFirst)(limit, unitFor(unit, limit))
              : words.barList.rest(rest.length, unitFor(unit, rest.length))}
          </span>
          {!isAll && sumRest && (
            <span className="tabular-nums">
              {words.barList.sum(format(rest.reduce((sum, item) => sum + item.value, 0)))}
            </span>
          )}
        </button>
      )}
    </div>
  );
}
