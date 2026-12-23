import { Dialog as Base } from "@base-ui/react/dialog";
import { cn } from "cn";
import { ChevronLeft, ChevronRight, ExternalLink, ImageOff, RotateCw, Trash2 } from "lucide-react";
import { type KeyboardEvent, type ReactNode, useState } from "react";
import { type Aspect, type Fit, ratioOf } from "../../lib/aspect";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import { HiddenClose } from "./overlay-parts";
import { Spinner } from "./spinner";

interface ImageViewProps {
  /** 画像の URL。ないときは null */
  src: string | null;
  /** 画像の説明（読み上げ用） */
  alt: string;
  /** 枠の形。名前か、幅 ÷ 高さの数（3 / 4 など） */
  aspect?: Aspect;
  /** contain は切り抜かずに全体を出します（レシート・ロゴ・図面など） */
  fit?: Fit;
  /** 画像がないときの文 */
  empty?: string;
  /** 左上に重ねるもの（Badge の onImage） */
  badge?: ReactNode;
  /** 処理している間か（アップロード・変換など）。いまの画像の上に、途中であることを示します */
  loading?: boolean;
  /** 処理の進み具合（0〜100）。分からないときは省きます */
  progress?: number;
  /** 処理の呼び方（「アップロード中」など） */
  loadingLabel?: string;
  /** 途中の画像の URL。ぼかして敷き、何ができつつあるかを先に見せます */
  preview?: string;
  /** 渡すと、処理中に「中止」を出します */
  onCancel?: () => void;
  /** 処理が失敗した理由。渡すと、理由と操作を重ねます */
  error?: string;
  /** 失敗したときの「やり直す」 */
  onRetry?: () => void;
  /** 失敗したときの「削除」 */
  onRemove?: () => void;
  /** クリックしたときの動き（ImageViewer を開くなど） */
  onOpen?: () => void;
  /** onOpen を渡したときのボタンの読み上げの文。省くと「（alt）を大きく見る」です */
  openLabel?: string;
}

/** 決まった形の枠に出す画像です。ない・読めない・処理中のどれでも、枠の大きさは変わりません */
export function ImageView({
  src,
  alt,
  aspect = "landscape",
  fit = "cover",
  empty = useMessages().imageView.empty,
  badge,
  loading = false,
  progress,
  loadingLabel = useMessages().imageView.loading,
  preview,
  onCancel,
  error,
  onRetry,
  onRemove,
  onOpen,
  openLabel = useMessages().imageView.open(alt),
}: ImageViewProps) {
  const words = useMessages();
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  const isBroken = src !== null && brokenSrc === src;
  const picture =
    src && !isBroken ? (
      <img
        src={src}
        alt={alt}
        onError={() => setBrokenSrc(src)}
        className={cn("size-full", fit === "contain" ? "object-contain" : "object-cover")}
      />
    ) : (
      !loading &&
      !error && (
        <span className="flex size-full flex-col items-center justify-center gap-2 p-4 text-center text-muted-foreground text-xs">
          <ImageOff aria-hidden className="size-6" />
          {isBroken ? words.imageBroken : empty}
        </span>
      )
    );
  return (
    <div
      // 画像に重ねる文字は、ライトでも白くする。画像がない枠は、まわりと同じ色にする
      data-on-image={src && !isBroken ? "" : undefined}
      className="relative w-full overflow-hidden rounded-xl bg-muted text-foreground"
      style={{ aspectRatio: ratioOf(aspect) }}
    >
      {onOpen && src && !isBroken ? (
        <button
          type="button"
          aria-label={openLabel}
          onClick={onOpen}
          className="focus-ring block size-full cursor-zoom-in -outline-offset-2!"
        >
          {picture}
        </button>
      ) : (
        picture
      )}
      {loading && preview && (
        // 端がにじんで地の色が出ないように、少し大きくしてぼかす
        <img src={preview} alt="" className="absolute inset-0 size-full scale-105 object-cover blur-sm" />
      )}
      {badge && <div className="absolute top-2 left-2 flex flex-wrap gap-1 pr-2">{badge}</div>}
      {loading && (
        // 画像がない枠はライトのままなので、ここだけでダークの色にする（暗い面に暗い文字にしない）
        <div
          data-on-image=""
          className="surface-glass absolute inset-x-2 bottom-2 flex flex-col gap-1.5 rounded-md px-3 py-2 text-foreground text-xs"
        >
          <span className="flex min-h-8 items-center gap-2">
            <Spinner label={loadingLabel} />
            <span className="min-w-0 flex-1 truncate tabular-nums">
              {progress === undefined ? loadingLabel : `${loadingLabel} ${Math.round(progress)}%`}
            </span>
            {onCancel && (
              <Button variant="ghost" size="sm" onClick={onCancel}>
                {words.imageView.stop}
              </Button>
            )}
          </span>
          {progress !== undefined && (
            <span aria-hidden data-tone="primary" className="gauge block h-1!">
              <span className="gauge-fill" style={{ width: `${progress}%` }} />
            </span>
          )}
        </div>
      )}
      {!loading && error && (
        <div
          role="alert"
          data-on-image=""
          className="surface-glass absolute inset-x-2 bottom-2 flex flex-col gap-2 rounded-md p-3 text-foreground text-xs"
        >
          <span className="text-danger-ink wrap-anywhere">{error}</span>
          {(onRetry || onRemove) && (
            <span className="flex flex-wrap gap-2">
              {onRetry && (
                <Button size="sm" icon={<RotateCw />} onClick={onRetry}>
                  {words.retry}
                </Button>
              )}
              {onRemove && (
                <Button variant="ghost" size="sm" icon={<Trash2 />} onClick={onRemove}>
                  {words.imageView.remove}
                </Button>
              )}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export interface ViewerImage {
  /** 画像の URL */
  src: string;
  /** 画像の説明（読み上げ用） */
  alt: string;
  /** 下に出す説明（作った日・大きさなど） */
  caption?: ReactNode;
}

interface ImageViewerProps {
  /** 大きく見る画像の一覧 */
  images: readonly ViewerImage[];
  /** 見ている画像の番号（0 から）。閉じているときは null */
  index: number | null;
  /** 前後に送ったときは番号、閉じたときは null で呼びます */
  onIndexChange: (index: number | null) => void;
  /** 右下に置く操作（「この画像にする」など） */
  actions?: (image: ViewerImage) => ReactNode;
  /** 「原寸で開く」を出すか。画像の URL を見せたくないときや、端末に渡したくないときは false にします */
  hasOriginal?: boolean;
}

/** 画像を画面いっぱいに見ます。何枚もあるときは、開いたまま前後に送れます。画像かまわりを押すと閉じます */
export function ImageViewer({ images, index, onIndexChange, actions, hasOriginal = true }: ImageViewerProps) {
  const words = useMessages();
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  const image = index === null ? undefined : images[index];
  // 閉じる動きの間、最後に見ていた画像を残す
  const [last, setLast] = useState(image);
  if (image && image !== last) setLast(image);
  const shown = image ?? last;
  const go = (step: number) => {
    if (index !== null && images[index + step]) onIndexChange(index + step);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") go(-1);
    if (event.key === "ArrowRight") go(1);
  };
  const isMany = images.length > 1;
  return (
    <Base.Root open={image !== undefined} onOpenChange={(isOpen) => !isOpen && onIndexChange(null)}>
      <Base.Portal>
        {/* シートやダイアログの上で開いたときも、後ろを隠す（重ねて開くと、既定では幕が出ない） */}
        <Base.Backdrop forceRender className="scrim bg-veil/95!" />
        <Base.Popup
          data-on-image=""
          onKeyDown={onKeyDown}
          // 大きくした画像をもう一度押すか、まわりを押すと閉じる
          onClick={(event) => {
            if (event.target instanceof Element && !event.target.closest("button, a")) onIndexChange(null);
          }}
          className="fixed inset-0 z-50 flex cursor-zoom-out flex-col text-foreground outline-none transition-[opacity] duration-(--duration-base) data-ending-style:opacity-0 data-starting-style:opacity-0"
        >
          <div className="flex items-center gap-2 p-3">
            <Base.Title className="min-w-0 flex-1 truncate pl-2 font-bold text-sm">{shown?.alt}</Base.Title>
            {isMany && index !== null && (
              <span className="px-2 text-muted-foreground text-sm tabular-nums">
                {index + 1} / {images.length}
              </span>
            )}
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-3">
            {shown &&
              (brokenSrc === shown.src ? (
                <p className="flex flex-col items-center gap-2 text-muted-foreground text-sm">
                  <ImageOff aria-hidden className="size-6" />
                  {words.imageBroken}
                </p>
              ) : (
                <img
                  src={shown.src}
                  alt={shown.alt}
                  onError={() => setBrokenSrc(shown.src)}
                  className="max-h-full max-w-full rounded-lg object-contain"
                />
              ))}
            {isMany && (
              <>
                <span className="absolute left-3">
                  <IconButton
                    label={words.imageView.previous}
                    icon={<ChevronLeft />}
                    variant="outline"
                    size="lg"
                    disabled={index === 0}
                    onClick={() => go(-1)}
                  />
                </span>
                <span className="absolute right-3">
                  <IconButton
                    label={words.imageView.next}
                    icon={<ChevronRight />}
                    variant="outline"
                    size="lg"
                    disabled={index === images.length - 1}
                    onClick={() => go(1)}
                  />
                </span>
              </>
            )}
          </div>
          <div className="flex min-h-16 flex-wrap items-center gap-2 p-3 pl-5">
            <span className="min-w-0 flex-1 text-muted-foreground text-sm">{shown?.caption}</span>
            {hasOriginal && shown && (
              <Button
                icon={<ExternalLink />}
                render={
                  <a href={shown.src} target="_blank" rel="noreferrer">
                    {words.imageView.original}
                  </a>
                }
              />
            )}
            {shown && actions?.(shown)}
            <HiddenClose onClick={() => onIndexChange(null)} />
          </div>
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  );
}
