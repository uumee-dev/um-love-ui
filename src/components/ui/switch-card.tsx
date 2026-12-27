import { cn } from "cn";
import { type ReactNode, useId } from "react";
import type { StatusTone, Tone } from "../../lib/tone";
import { type Unit, unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";
import { IconTile } from "./icon-tile";
import { type LinkRender, PressFace } from "./press-face";
import { StatusIcon } from "./status-icon";
import { SwitchBase } from "./switch";
import { Tooltip } from "./tooltip";

interface SwitchCardProps {
  /** 機能の名前 */
  title: string;
  /** 左上のタイルに入れるアイコン（lucide-react など） */
  icon: ReactNode;
  /** 機能の色。オンの間だけ、タイルに付きます */
  tone?: Tone;
  /** オンかどうか。省くと、Switch を出しません */
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** いまの状況の 1 文。2 行まで出します。オフのときは、オフであることが分かる文にします */
  status: ReactNode;
  /** 注意や失敗のときに渡します。文の左に、印が付きます */
  statusTone?: StatusTone;
  /** 状況の下に小さく出す補足（最後に動いた時刻など） */
  note?: ReactNode;
  /** 答え待ちなどの数。タイルの角に出します。0 は出しません */
  count?: number;
  /** 数の呼び方（読み上げ用。「答え待ち」など） */
  countLabel?: Unit;
  /** 切り替えられない理由。渡すと Switch を無効にし、ツールチップと読み上げで伝えます。カードは開けます */
  disabledReason?: string;
  /** カードをクリックしたときに呼びます。Switch の操作では呼びません。省くと、開けないカードになります */
  onOpen?: () => void;
  /** カードをリンクにするときの要素（<a href="…" /> やルーターのリンク） */
  render?: LinkRender;
}

/** 機能 1 つのオンとオフ、いまの状況を 1 枚で見せるカードです。クリックすると詳しい画面へ移ります。CardGrid に並べます */
export function SwitchCard({
  title,
  icon,
  tone = "primary",
  checked,
  onCheckedChange,
  status,
  statusTone,
  note,
  count = 0,
  countLabel,
  disabledReason,
  onOpen,
  render,
}: SwitchCardProps) {
  const words = useMessages();
  const statusId = useId();
  const reasonId = useId();
  // 名前は省略しない。折り返すときは、最後の 1 文字だけが次の行に落ちないようにそろえる
  const name = <span className="block text-balance wrap-anywhere [word-break:auto-phrase]">{title}</span>;
  const toggle = checked !== undefined && (
    <SwitchBase
      checked={checked}
      onCheckedChange={(next) => onCheckedChange?.(next)}
      disabled={disabledReason !== undefined}
      explainsDisabled={disabledReason !== undefined}
      aria-label={words.switchCard.use(title)}
      aria-describedby={disabledReason ? reasonId : undefined}
    />
  );
  return (
    <div data-slot="switch-card" className="surface relative flex h-full min-w-0 flex-col gap-2 p-3">
      <div className="flex min-h-8 items-center gap-2">
        <span className="relative flex shrink-0">
          <IconTile tone={checked === false ? "neutral" : tone}>{icon}</IconTile>
          {count > 0 && (
            <span
              aria-hidden
              className="absolute -top-1.5 -right-1.5 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 font-bold text-2xs text-primary-foreground tabular-nums shadow-[0_0_0_2px_var(--card)]"
            >
              {count > 99 ? "99+" : count}
            </span>
          )}
        </span>
        <span className="min-w-0 flex-1 font-bold text-sm leading-4.5">
          {(onOpen ?? render) ? (
            // 押せる範囲だけをカードの全体に広げる。Switch はその上に重ねる（ボタンの中にボタンは置けない）
            <PressFace
              render={render}
              data-tone={tone}
              aria-describedby={statusId}
              onClick={onOpen}
              className="block w-full cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-xl after:transition-[background-color,box-shadow] after:duration-(--duration-fast) hover:after:bg-hover hover:after:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--tone)_80%,transparent)] focus-visible:after:outline-2 focus-visible:after:outline-ring focus-visible:after:outline-offset-2 active:after:bg-hover-2"
            >
              {name}
            </PressFace>
          ) : (
            name
          )}
        </span>
        {toggle && (
          <span className={cn("relative z-1 flex shrink-0", disabledReason && "opacity-45 *:cursor-not-allowed!")}>
            <Tooltip text={disabledReason} disabled={!disabledReason}>
              {toggle}
            </Tooltip>
            {disabledReason && (
              <span id={reasonId} hidden>
                {disabledReason}
              </span>
            )}
          </span>
        )}
      </div>
      {/* 状況が 1 行でも 2 行でも、カードの高さを変えない */}
      <div id={statusId} className="flex min-h-9 flex-col gap-0.5">
        {count > 0 && (
          <span className="sr-only">
            {countLabel
              ? words.switchCard.waiting(unitFor(countLabel, count), count)
              : words.count(count, unitFor(words.unit, count))}
          </span>
        )}
        <div
          data-tone={statusTone}
          className={cn(
            "flex min-w-0 items-start gap-1.5 text-[0.8125rem] leading-4.5 [&>svg]:mt-px [&>svg]:size-4",
            statusTone && "text-tone-ink",
          )}
        >
          {statusTone && <StatusIcon tone={statusTone} />}
          <span
            title={typeof status === "string" ? status : undefined}
            className="touch-full line-clamp-2 min-w-0 wrap-anywhere"
          >
            {status}
          </span>
        </div>
        {note && <div className="text-2xs text-muted-foreground wrap-anywhere">{note}</div>}
      </div>
    </div>
  );
}
