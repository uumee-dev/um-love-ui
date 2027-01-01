import { cn } from "cn";
import type { ReactNode } from "react";
import type { StatusTone, Tone } from "../../lib/tone";
import { useMessages } from "../../locale/use-messages";
import { Disclosure } from "./disclosure";
import { Spinner } from "./spinner";

interface ActivityFeedProps {
  /** ActivityItem・ActivityLog を、古いものから並べます */
  children?: ReactNode;
  /** 何の記録か（読み上げ用） */
  label?: string;
}

/** 自動の処理や作業でした事を、上から順に 1 本の線でつなぎます。結果の本文は線の外に置くと、見分けられます */
export function ActivityFeed({ children, label }: ActivityFeedProps) {
  return (
    <ol aria-label={label} className="flex w-full min-w-0 flex-col">
      {children}
    </ol>
  );
}

interface ActivityItemProps {
  /** 左の印にするアイコン */
  icon?: ReactNode;
  /** 印の色。emphasis のときは、印の地にも敷きます */
  tone?: Tone | StatusTone;
  /** した事の名前。省くと、中身だけを出します */
  title?: ReactNode;
  /** 名前の上に小さく出す種類（「途中経過」「判断」など） */
  category?: string;
  /** した時刻 */
  time?: ReactNode;
  /** 読み飛ばされたくない段。名前を本文と同じ大きさの太字にし、印に色を敷きます */
  emphasis?: boolean;
  /** いま動いている段。印の場所で輪が回ります */
  running?: boolean;
  /** 名前の下に続ける中身 */
  children?: ReactNode;
  /** 中身の下に置く操作 */
  actions?: ReactNode;
}

/** した事の 1 段です。ActivityFeed の中に置きます */
export function ActivityItem({
  icon,
  tone = "neutral",
  title,
  category,
  time,
  emphasis = false,
  running = false,
  children,
  actions,
}: ActivityItemProps) {
  return (
    <li data-tone={tone} className={cn("group/item relative flex min-w-0 gap-3 last:pb-0", emphasis ? "pb-6" : "pb-4")}>
      {/* 次の段の印までの線 */}
      <span aria-hidden className="absolute top-8 bottom-1 left-3.5 w-px bg-control-line group-last/item:hidden" />
      <span
        aria-hidden
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-full [&_svg]:size-4",
          emphasis ? "tone-tile" : tone === "neutral" ? "text-muted-foreground" : "text-tone-ink",
        )}
      >
        {running ? <Spinner size="sm" label="" /> : (icon ?? <span className="size-1.5 rounded-full bg-current" />)}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {title !== undefined && (
          <div className="flex min-h-7 items-baseline gap-3 pt-0.5">
            <span
              role={running ? "status" : undefined}
              className={cn("min-w-0 flex-1 wrap-anywhere", !emphasis && "text-muted-foreground text-sm leading-6")}
            >
              {category && (
                <span className={cn("block text-xs leading-6", emphasis ? "text-tone-ink" : "text-muted-foreground")}>
                  {category}
                </span>
              )}
              {emphasis ? <b>{title}</b> : title}
            </span>
            {time && <span className="shrink-0 text-muted-foreground text-xs tabular-nums">{time}</span>}
          </div>
        )}
        {children}
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </li>
  );
}

export interface ActivityEntry {
  /** 記録の中で重ならない id */
  id: string | number;
  /** 種類のアイコン */
  icon?: ReactNode;
  /** した事の種類（「編集」「検索」など） */
  label?: string;
  /** 対象（ファイルの場所・コマンド・検索した語）。等幅の字で出します */
  target?: string;
  /** 対象の後ろに添える補足（「新規作成」など） */
  note?: string;
  /** 追加した行の数 */
  added?: number;
  /** 削除した行の数 */
  removed?: number;
  /** 途中で書き残した文。渡すと、ほかの項目の代わりに文を出します */
  text?: ReactNode;
}

interface ActivityLogProps {
  /** 細かい作業。古いものから並べます */
  entries: readonly ActivityEntry[];
  /** 何を何回したか（「編集 2 件、コマンド 5 件」など）。たたんだ行に出すので、渡す関数は、たたむ分だけを受け取ります */
  summary: (entries: readonly ActivityEntry[]) => ReactNode;
  /** 左の印にするアイコン */
  icon?: ReactNode;
  /** 今も続いているか。最後の 3 件を、たたまずに出します */
  live?: boolean;
  /** はじめから開いておきます */
  defaultOpen?: boolean;
}

/** 動いている間に、たたまずに出す数。していることが分かれば足り、多いと結果の本文を押し出す */
const LIVE = 3;

function Entries({ entries }: { entries: readonly ActivityEntry[] }) {
  const words = useMessages().textDiff;
  return (
    <ul className="flex w-full flex-col gap-2 rounded-lg bg-field px-3 py-2.5 text-[0.8125rem] leading-5">
      {entries.map((entry) =>
        entry.text !== undefined ? (
          <li key={entry.id} className="whitespace-pre-line text-sm leading-relaxed wrap-anywhere">
            {entry.text}
          </li>
        ) : (
          <li key={entry.id} className="flex min-w-0 items-start gap-2">
            <span aria-hidden className="flex h-5 w-4 shrink-0 items-center text-muted-foreground [&_svg]:size-3.5">
              {entry.icon}
            </span>
            <span className="min-w-0 flex-1 wrap-anywhere">
              <span className="text-muted-foreground">{entry.label}</span>
              {entry.target && <code className="ml-2 font-mono text-xs">{entry.target}</code>}
            </span>
            <span className="flex shrink-0 gap-2 text-xs leading-5 tabular-nums">
              {entry.note && <span className="text-muted-foreground">{entry.note}</span>}
              {!!entry.added && (
                <span data-tone="success" className="text-tone-ink">
                  <span aria-hidden>+{entry.added}</span>
                  <span className="sr-only">{words.added(entry.added)}</span>
                </span>
              )}
              {!!entry.removed && (
                <span data-tone="danger" className="text-tone-ink">
                  <span aria-hidden>−{entry.removed}</span>
                  <span className="sr-only">{words.removed(entry.removed)}</span>
                </span>
              )}
            </span>
          </li>
        ),
      )}
    </ul>
  );
}

/** 続けてした細かい作業を 1 行にまとめ、開くと 1 つずつ読めます。ActivityFeed の中に置きます */
export function ActivityLog({ entries, summary, icon, live = false, defaultOpen = false }: ActivityLogProps) {
  const folded = live ? entries.slice(0, -LIVE) : entries;
  const shown = live ? entries.slice(-LIVE) : [];
  return (
    <>
      {folded.length > 0 && (
        <ActivityItem icon={icon}>
          <Disclosure variant="plain" title={summary(folded)} defaultOpen={defaultOpen}>
            <Entries entries={folded} />
          </Disclosure>
        </ActivityItem>
      )}
      {shown.length > 0 && (
        <ActivityItem>
          <Entries entries={shown} />
        </ActivityItem>
      )}
    </>
  );
}
