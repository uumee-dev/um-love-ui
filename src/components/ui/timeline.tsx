import { cn } from "cn";
import { type ReactNode, useState } from "react";
import type { StatusTone, Tone } from "../../lib/tone";
import { type Unit, unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";
import { Avatar } from "./avatar";
import { Button } from "./button";
import { Empty } from "./empty";

export interface TimelineItem {
  /** できごとを見分ける id */
  id: string;
  /** 日付。同じ日付が続くものは、1 つの見出しにまとめます */
  date: string;
  /** 時刻 */
  time?: string;
  /** した人。配送や設備の記録のように、人がいないときは省きます */
  actor?: { name: string; src?: string; tone?: Tone };
  /** 何をしたか */
  title: ReactNode;
  /** くわしい内容 */
  detail?: ReactNode;
  /** actor がないときの印 */
  icon?: ReactNode;
  /** 印の色（actor があるときは、顔の外の輪）。失敗などの状態は、title の文でも伝えます */
  tone?: Tone | StatusTone;
}

interface TimelineProps {
  /** 何の履歴か（読み上げ用） */
  label: string;
  /** 新しい順などに並べて渡します */
  items: readonly TimelineItem[];
  /** 最初に出す件数。残りは「さらに表示」で足します */
  limit?: number;
  /** 件数の数え方（「回」など） */
  unit?: Unit;
  /** 履歴がないときに出すもの */
  empty?: ReactNode;
}

/** いつ何が起きたかの履歴です。人の操作にも、配送や設備の記録にも使えます。日付ごとにまとめ、1 本の線で順につなぎます */
export function Timeline({
  label,
  items,
  limit,
  unit = useMessages().unit,
  empty = <Empty title={useMessages().timeline.empty} />,
}: TimelineProps) {
  const words = useMessages();
  const [more, setMore] = useState(0);
  if (items.length === 0) return empty;
  const count = limit === undefined ? items.length : limit + more;
  const days: { date: string; items: TimelineItem[] }[] = [];
  for (const item of items.slice(0, count)) {
    const last = days[days.length - 1];
    if (last?.date === item.date) last.items.push(item);
    else days.push({ date: item.date, items: [item] });
  }
  return (
    <div role="group" aria-label={label} className="w-full min-w-0">
      {days.map((day) => (
        <section key={day.items[0].id} className="pb-4 last:pb-0">
          <h4 data-tone="neutral" className="group-head pb-1">
            {day.date}
          </h4>
          <ol>
            {day.items.map((item) => (
              <li key={item.id} className="group/entry relative flex gap-3 pb-4 last:pb-0">
                <span
                  aria-hidden
                  className="absolute top-8 bottom-1 left-[0.8125rem] w-px bg-linear-to-b from-(--edge-light) to-border group-last/entry:hidden"
                />
                <span data-tone={item.tone ?? "neutral"} className="flex size-7 shrink-0 items-center justify-center">
                  {item.actor ? (
                    // 人の色は顔に、状態の色は外の輪に出す
                    <span
                      aria-hidden
                      className={cn(
                        "flex rounded-full",
                        item.tone && "ring-2 ring-tone ring-offset-2 ring-offset-background",
                      )}
                    >
                      <Avatar {...item.actor} size="sm" />
                    </span>
                  ) : (
                    <span className="tone-tile flex size-7 items-center justify-center rounded-full [&_svg]:size-3.5">
                      {item.icon ?? <span className="size-1.5 rounded-full bg-current" />}
                    </span>
                  )}
                </span>
                <div className="min-w-0 flex-1 pt-1 text-sm leading-5 wrap-anywhere">
                  <div className="flex items-start gap-3">
                    <p className="min-w-0 flex-1">
                      {item.actor && <b className="pr-2">{item.actor.name}</b>}
                      {item.title}
                    </p>
                    {item.time && (
                      <span className="shrink-0 text-muted-foreground text-xs tabular-nums">{item.time}</span>
                    )}
                  </div>
                  {item.detail && (
                    <div className="pt-1 text-muted-foreground text-xs leading-relaxed">{item.detail}</div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
      {count < items.length && limit !== undefined && (
        <Button variant="ghost" size="sm" onClick={() => setMore(more + limit)}>
          {words.timeline.more(items.length - count, unitFor(unit, items.length - count))}
        </Button>
      )}
    </div>
  );
}
