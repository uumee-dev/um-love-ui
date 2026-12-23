import { cn } from "cn";
import { Check, ImageOff } from "lucide-react";
import { type ReactNode, useState } from "react";
import { type Aspect, type Fit, ratioOf } from "../../lib/aspect";
import { trackSpot } from "../../lib/spot-light";
import type { Tone } from "../../lib/tone";
import { useColumns } from "../../lib/use-columns";
import { type Unit, unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";
import { ActionMenu } from "./action-menu";
import { Checkbox } from "./checkbox";
import type { MenuEntry } from "./menu";
import { type LinkRender, PressFace } from "./press-face";

/** 画像がないときの印が、下の端の名前の幕に隠れないように空ける */
const CAPTION_SPACE = { title: "pb-10", tall: "pb-24" };

interface CoverProps {
  title: string;
  src?: string;
  icon?: ReactNode;
  /** 画像の代わりに敷く中身 */
  cover?: ReactNode;
  zoom?: boolean;
  fit: Fit;
  captioned?: keyof typeof CAPTION_SPACE;
}

function Cover({ title, src, icon, cover, zoom = false, fit, captioned }: CoverProps) {
  const words = useMessages();
  const [brokenSrc, setBrokenSrc] = useState<string>();
  const zooming = zoom && "transition-[scale] duration-(--duration-slow) ease-standard group-hover/media:scale-103";
  if (cover) return <span className={cn("block size-full", zooming)}>{cover}</span>;
  if (src && brokenSrc === src)
    return (
      <span
        className={cn(
          "flex size-full flex-col items-center justify-center gap-1 bg-muted p-2 text-center text-muted-foreground text-xs",
          captioned && CAPTION_SPACE[captioned],
        )}
      >
        <ImageOff aria-hidden className="size-6" />
        {words.mediaCard.broken}
      </span>
    );
  return src ? (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setBrokenSrc(src)}
      className={cn("size-full", fit === "contain" ? "object-contain" : "object-cover", zooming)}
    />
  ) : (
    <span
      aria-hidden
      className={cn(
        // 小さいカードでは、名前の幕の上に収まる大きさに縮める
        "tone-tile flex size-full items-center justify-center font-bold text-[length:min(3.75rem,22cqw)] leading-none [&_svg]:size-[min(3.5rem,22cqw)]",
        captioned && CAPTION_SPACE[captioned],
      )}
    >
      {icon ?? [...title][0]}
    </span>
  );
}

interface MediaCardProps {
  /** 画像の下に出す名前 */
  title: string;
  /** 画像の URL。ないときは、icon かタイトルの 1 文字目を tone の色で出します */
  src?: string;
  /** 画像がないときに出すアイコン（ファイルの種類や道具の形） */
  icon?: ReactNode;
  /** 画像の代わりに、枠いっぱいに敷く中身（切り抜いた画像・重ねた顔など）。渡すと src と icon は使いません。中に押せるものは置けません */
  cover?: ReactNode;
  /** 画像の枠の形。名前か、幅 ÷ 高さの数（3 / 4 など） */
  aspect?: Aspect;
  /** contain は切り抜かずに全体を出し、名前を画像の下に置きます（レシート・ロゴ・看板など） */
  fit?: Fit;
  /** 短い説明。portrait では画像の上、ほかは画像の下に出します */
  description?: ReactNode;
  /** 画像の左上に置く分類（Badge の onImage など） */
  tags?: ReactNode;
  /** 画像の下に、自由に置く中身（絞り込みに使う BadgeList・続きを読むボタンなど）。中のボタンを押しても、カードは開きません */
  children?: ReactNode;
  /** 画像の下に並べる補足（作った人・日付など）。1 行で出し、入りきらない項目は後ろから省きます */
  meta?: ReactNode;
  /** 主な操作。幅いっぱいに広がります */
  action?: ReactNode;
  /** ポインターを乗せたときの光と、画像がないときの地の色 */
  tone?: Tone;
  /** 画像とタイトルをクリックしたときの動き。渡したカードだけが、ポインターを乗せると反応します */
  onOpen?: () => void;
  /** クリックしたときの動きの名前。省くと「〜を開く」です（選ぶ一覧では「〜を選ぶ」など） */
  openLabel?: string;
  /** 画像とタイトルをリンクにするときの要素（<a href="…" /> やルーターのリンク） */
  render?: LinkRender;
  /** 選んでいるか。onCheckedChange と一緒に渡すと、画像の右上にチェックボックスを出します（複数を選ぶ一覧） */
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** いま開いている 1 件か（横に詳細を出しているときなど） */
  current?: boolean;
  /** 画像の右上の「…」から開く操作。ContextMenu にも同じ配列を渡すと、右クリックでも開きます */
  menu?: readonly MenuEntry[];
}

/** 見た目で見分けるもの（商品・物件・人・ファイルなど）のカードです。タイトルは画像の下の端に重ねます */
export function MediaCard({
  title,
  src,
  icon,
  cover: customCover,
  aspect = "landscape",
  fit = "cover",
  description,
  tags,
  children,
  meta,
  action,
  tone = "neutral",
  onOpen,
  openLabel,
  render,
  checked = false,
  onCheckedChange,
  current = false,
  menu,
}: MediaCardProps) {
  const words = useMessages();
  const isMarked = checked || current;
  const ratio = ratioOf(aspect);
  // 名前を画像に重ねると中身が隠れるので、全体を出すときは下に置く
  const isOverlaid = fit === "cover";
  const isTall = isOverlaid && ratio < 0.8;
  const opens = onOpen !== undefined || render !== undefined;
  const cover = (
    <>
      <Cover
        title={title}
        src={src}
        icon={icon}
        cover={customCover}
        zoom={opens}
        fit={fit}
        captioned={isOverlaid ? (isTall && description ? "tall" : "title") : undefined}
      />
      {opens && (
        <span
          aria-hidden
          className="tone-spot absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-(--duration-base) group-hover/media:opacity-100"
        />
      )}
      {isOverlaid && (
        <span className="veil-caption absolute inset-x-0 bottom-0 flex flex-col gap-1 px-3.5 pt-5 pb-2.5 text-left">
          <span className="touch-full line-clamp-2 font-bold text-foreground leading-tight">{title}</span>
          {isTall && description && (
            <span className="touch-full line-clamp-2 text-foreground/90 text-xs leading-relaxed">{description}</span>
          )}
        </span>
      )}
    </>
  );
  const below = !isTall && description;
  return (
    <article
      data-tone={isMarked ? "primary" : tone}
      aria-current={current || undefined}
      onPointerMove={opens ? trackSpot : undefined}
      className={cn(
        "surface group/media relative flex h-full flex-col overflow-hidden transition-[box-shadow] duration-(--duration-base)",
        opens &&
          "hover:shadow-[inset_0_0_0_1px_var(--control-line),0_0_28px_-8px_var(--tone)] has-[>div>:is(a,button):focus-visible]:shadow-[0_0_0_2px_var(--ring)]",
        // 縁は画像の上にも描く（内側の影は、画像の下に隠れる）。開いている 1 件は太く光り、選んだものは細い縁にする
        isMarked &&
          "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_2px_var(--tone)]",
        current && "shadow-[0_0_16px_-6px_var(--tone)] after:shadow-[inset_0_0_0_3px_var(--tone)]",
      )}
    >
      <div
        data-on-image=""
        data-tone={tone}
        className="@container relative shrink-0 overflow-hidden bg-muted"
        style={{ aspectRatio: ratio }}
      >
        {opens ? (
          <PressFace
            render={render}
            aria-label={openLabel ?? words.mediaCard.open(title)}
            onClick={onOpen}
            className="focus-ring block size-full -outline-offset-2!"
          >
            {cover}
          </PressFace>
        ) : (
          cover
        )}
        {tags && (
          <div
            className={cn(
              "pointer-events-none absolute top-2.5 left-2.5 flex flex-wrap gap-1",
              onCheckedChange && menu ? "right-22" : onCheckedChange || menu ? "right-12" : "right-2.5",
            )}
          >
            {tags}
          </div>
        )}
        {menu && (
          <span
            className={cn(
              "absolute top-2 flex rounded-md bg-veil/55 opacity-0 transition-opacity duration-(--duration-fast) pointer-coarse:opacity-100",
              "group-focus-within/media:opacity-100 group-hover/media:opacity-100 has-data-popup-open:opacity-100",
              onCheckedChange ? "right-11 pointer-coarse:right-12" : "right-2",
            )}
          >
            <ActionMenu label={words.mediaCard.actions(title)} items={() => menu} />
          </span>
        )}
        {onCheckedChange && (
          // 画像を隠さないように、面は敷かず、白い縁の印だけにする（白い画像でも見えるように、外に暗い線を足す）。
          // ポインターのある画面では、カードに乗せた・フォーカスした・一覧で何かを選んでいる間だけ出す
          <span
            className={cn(
              "absolute top-3 right-3 flex opacity-0 transition-opacity duration-(--duration-fast) pointer-coarse:opacity-100",
              "group-focus-within/media:opacity-100 group-hover/media:opacity-100 has-data-checked:opacity-100 [[data-slot=card-grid]:has([data-checked])_&]:opacity-100",
              // 中の包み方に左右されないように、role で指す
              "**:[[role=checkbox]]:size-5! **:[[role=checkbox]]:after:-inset-3! **:[[role=checkbox]]:not-data-checked:bg-veil/30! **:[[role=checkbox]]:shadow-[inset_0_0_0_2px_white,0_0_0_1px_oklch(0_0_0/55%)]!",
            )}
          >
            <Checkbox aria-label={words.mediaCard.select(title)} checked={checked} onCheckedChange={onCheckedChange} />
          </span>
        )}
      </div>
      {(!isOverlaid || below || children || meta || action) && (
        <div className="flex flex-1 flex-col gap-3 p-3.5">
          {!isOverlaid && <p className="touch-full line-clamp-2 font-bold leading-tight">{title}</p>}
          {below && <p className="touch-full line-clamp-2 text-muted-foreground text-sm">{description}</p>}
          {children}
          {(meta || action) && (
            <div className="mt-auto flex flex-col gap-3">
              {meta && (
                // 入りきらない項目は 2 段目に回して隠す。隣のカードと高さがそろう
                <div className="flex h-5 flex-wrap items-center gap-x-4 gap-y-2 overflow-hidden text-muted-foreground text-xs *:max-w-full *:truncate pointer-coarse:h-auto *:touch-full">
                  {meta}
                </div>
              )}
              {action && <div className="*:w-full">{action}</div>}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

interface MediaPickerItem {
  /** 画像を見分ける id。value で使います */
  id: string;
  /** 画像の名前 */
  title: string;
  /** 画像の URL */
  src?: string;
  /** 画像がないときに出すアイコン */
  icon?: ReactNode;
  /** 画像の左上に置く印（Badge の onImage）。押せるものは置けません */
  badge?: ReactNode;
  tone?: Tone;
  /** 選べない理由。渡すと無効になります */
  disabledReason?: string;
}

interface MediaPickerProps {
  /** 選ぶ画像の一覧 */
  items: readonly MediaPickerItem[];
  /** 選んでいる項目の id。選んだ順に並びます */
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  /** 選べる数。1 を指定すると、選び直すと入れ替わります */
  max?: number;
  /** 画像の枠の形。名前か、幅 ÷ 高さの数 */
  aspect?: Aspect;
  /** contain は切り抜かずに全体を出します */
  fit?: Fit;
  /** 何を選ぶか（読み上げ用） */
  label: string;
  /** 数え方（「枚」「人」など） */
  unit?: Unit;
  /** 選んだ順に意味がないときは false にします。番号の代わりに、チェックの印を出します */
  ordered?: boolean;
}

/** 画像を見て選ぶ並びです。選んだ順の番号を画像の上に出し、あといくつ選べるかをいつも示します */
export function MediaPicker({
  items,
  value,
  onValueChange,
  max = Number.POSITIVE_INFINITY,
  aspect = "landscape",
  fit = "cover",
  label,
  unit = useMessages().unit,
  ordered = true,
}: MediaPickerProps) {
  const words = useMessages();
  const isFull = value.length >= max && max > 1;
  const ratio = ratioOf(aspect);
  const isWide = ratio > 1.2;
  const [grid, columns] = useColumns<HTMLDivElement>(items.length, isWide ? 9 : 7, 0.75);
  const toggle = (id: string) => {
    if (value.includes(id)) onValueChange(value.filter((item) => item !== id));
    else onValueChange(max === 1 ? [id] : [...value, id]);
  };
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-3">
      <p className="flex items-baseline gap-3 text-sm">
        <span className="font-bold">{label}</span>
        <span aria-live="polite" className="text-muted-foreground tabular-nums">
          {words.mediaCard.selected(value.length, unitFor(unit, value.length))}
          {Number.isFinite(max) &&
            max > 1 &&
            (isFull
              ? words.mediaCard.full
              : words.mediaCard.left(max - value.length, unitFor(unit, max - value.length)))}
        </span>
      </p>
      <div
        ref={grid}
        style={columns ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined}
        className={cn(
          "grid gap-3",
          isWide ? "grid-cols-[repeat(auto-fill,minmax(9rem,1fr))]" : "grid-cols-[repeat(auto-fill,minmax(7rem,1fr))]",
        )}
      >
        {items.map((item) => {
          const order = value.indexOf(item.id);
          const isSelected = order !== -1;
          const isDisabled = item.disabledReason !== undefined || (isFull && !isSelected);
          return (
            <button
              key={item.id}
              type="button"
              data-tone={item.tone ?? "primary"}
              aria-pressed={isSelected}
              disabled={isDisabled}
              title={item.disabledReason ?? item.title}
              onClick={() => toggle(item.id)}
              className={cn(
                "focus-ring group/media flex min-w-0 flex-col rounded-xl p-1.5 text-left transition-[background-color,box-shadow,opacity] duration-(--duration-fast)",
                isSelected ? "tone-lit" : "hover:bg-hover",
                isDisabled && "opacity-45",
              )}
            >
              <span
                className="relative block w-full overflow-hidden rounded-lg bg-muted"
                style={{ aspectRatio: ratio }}
              >
                <Cover title={item.title} src={item.src} icon={item.icon} fit={fit} />
                {item.badge && (
                  <span className="pointer-events-none absolute top-1.5 left-1.5 flex max-w-[calc(100%-2.75rem)]">
                    {item.badge}
                  </span>
                )}
                {isSelected && (
                  <span className="absolute top-1.5 right-1.5 inline-flex size-6 animate-[pop-in_var(--duration-base)_var(--ease-out-strong)_both] items-center justify-center rounded-full bg-tone font-bold text-veil text-xs">
                    {max === 1 || !ordered ? <Check className="size-4" /> : order + 1}
                  </span>
                )}
              </span>
              <span className="touch-full w-full truncate px-1 pt-1.5 font-bold text-sm">{item.title}</span>
              {item.disabledReason && <span className="px-1 text-2xs">{item.disabledReason}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
