import { cn } from "cn";
import { ImageOff, RotateCcw } from "lucide-react";
import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { type Aspect, type Fit, ratioOf } from "../../lib/aspect";
import { type Crop, cropOf, cropStyle, type CropView, panView, viewOf, zoomView } from "../../lib/crop";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { Slider } from "./slider";

/** 矢印キー 1 回で動かす量（枠に対する割合） */
const STEP = 0.05;

interface ImageCropperProps {
  /** 切り抜く画像の URL */
  src: string;
  /** 画像の説明（読み上げ用） */
  alt: string;
  /** 切り抜く形。名前か、幅 ÷ 高さの数（証明写真なら 3 / 4） */
  aspect?: Aspect;
  /** 丸く使う画像（プロフィール画像など）のときに、丸の外を暗くします */
  round?: boolean;
  /** 切り抜く範囲。画像全体の幅と高さを 1 とした割合です。null は中央 */
  value?: Crop | null;
  /** 開いたときの範囲。前に決めた範囲を渡すと、そこから直せます */
  defaultValue?: Crop | null;
  onValueChange?: (value: Crop) => void;
  /** 拡大できる上限 */
  maxZoom?: number;
}

/** 画像を引きずって位置を、つまむかホイールかつまみで大きさを決めて、切り抜く範囲を選びます */
export function ImageCropper({
  src,
  alt,
  aspect = "square",
  round = false,
  value,
  defaultValue = null,
  onValueChange,
  maxZoom = 4,
}: ImageCropperProps) {
  const words = useMessages();
  const [own, setOwn] = useState<Crop | null>(defaultValue);
  const [natural, setNatural] = useState<{ src: string; ratio: number } | null>(null);
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const isReady = natural?.src === src;
  const frameRatio = ratioOf(aspect);
  const ratios = { image: isReady ? natural.ratio : frameRatio, frame: frameRatio };
  const view = viewOf(value === undefined ? own : value, ratios, maxZoom);

  // 指の動きは描き直しより速く届くので、いちばん新しい見え方を ref で持つ
  const latest = useRef(view);
  latest.current = view;
  const commit = (next: CropView) => {
    if (!isReady) return;
    latest.current = next;
    const crop = cropOf(next, ratios);
    if (value === undefined) setOwn(crop);
    onValueChange?.(crop);
  };

  /** 画面の座標を、枠に対する割合にする */
  const toFrame = (x: number, y: number) => {
    const box = frame.current?.getBoundingClientRect();
    return box ? { x: (x - box.left) / box.width, y: (y - box.top) / box.height } : { x: 0.5, y: 0.5 };
  };
  const zoomTo = (zoom: number, x = 0.5, y = 0.5) => commit(zoomView(latest.current, zoom, x, y, ratios, maxZoom));

  // React の onWheel は止められないので、直に受ける（ページがスクロールしないように）
  const onWheelRef = useRef<(event: WheelEvent) => void>(undefined);
  onWheelRef.current = (event) => {
    event.preventDefault();
    const at = toFrame(event.clientX, event.clientY);
    zoomTo(latest.current.zoom * Math.exp(-event.deltaY * 0.0015), at.x, at.y);
  };
  useEffect(() => {
    const element = frame.current;
    const onWheel = (event: WheelEvent) => onWheelRef.current?.(event);
    element?.addEventListener("wheel", onWheel, { passive: false });
    return () => element?.removeEventListener("wheel", onWheel);
  }, [brokenSrc]);

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
  };
  const onPointerMove = (event: PointerEvent) => {
    const before = pointers.current.get(event.pointerId);
    const box = frame.current?.getBoundingClientRect();
    if (!before || !box) return;
    const now = { x: event.clientX, y: event.clientY };
    const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1];
    pointers.current.set(event.pointerId, now);
    if (!other) {
      commit(panView(latest.current, (now.x - before.x) / box.width, (now.y - before.y) / box.height, ratios, maxZoom));
      return;
    }
    // 2 本の指: 間の広がりで拡大し、中点の動きで運ぶ
    const spread =
      Math.hypot(now.x - other.x, now.y - other.y) / (Math.hypot(before.x - other.x, before.y - other.y) || 1);
    const moved = panView(
      latest.current,
      (now.x - before.x) / 2 / box.width,
      (now.y - before.y) / 2 / box.height,
      ratios,
      maxZoom,
    );
    const middle = toFrame((now.x + other.x) / 2, (now.y + other.y) / 2);
    commit(zoomView(moved, moved.zoom * spread, middle.x, middle.y, ratios, maxZoom));
  };
  const onPointerEnd = (event: PointerEvent) => pointers.current.delete(event.pointerId);

  const onKeyDown = (event: KeyboardEvent) => {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [STEP, 0],
      ArrowRight: [-STEP, 0],
      ArrowUp: [0, STEP],
      ArrowDown: [0, -STEP],
    };
    if (moves[event.key]) commit(panView(view, ...moves[event.key], ratios, maxZoom));
    else if (event.key === "+") zoomTo(view.zoom + 0.1);
    else if (event.key === "-") zoomTo(view.zoom - 0.1);
    else return;
    event.preventDefault();
  };

  if (brokenSrc === src) {
    return (
      <p className="flex min-h-40 w-full flex-col items-center justify-center gap-2 rounded-xl bg-muted p-4 text-muted-foreground text-sm">
        <ImageOff aria-hidden className="size-6" />
        {words.imageBroken}
      </p>
    );
  }
  return (
    <div className="flex w-full flex-col gap-3">
      <div
        ref={frame}
        role="application"
        aria-label={words.imageCropper.area(alt)}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 矢印キーでも動かせるように
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
        style={{
          aspectRatio: frameRatio,
          // 縦長でも、画面からはみ出さない
          maxWidth: `calc(55dvh * ${frameRatio})`,
        }}
        className="focus-ring relative mx-auto w-full cursor-grab touch-none select-none overflow-hidden rounded-xl bg-muted active:cursor-grabbing"
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          onLoad={(event) => {
            const { naturalWidth, naturalHeight } = event.currentTarget;
            if (naturalWidth && naturalHeight) setNatural({ src, ratio: naturalWidth / naturalHeight });
          }}
          onError={() => setBrokenSrc(src)}
          style={cropStyle(cropOf(view, ratios))}
          className={cn("pointer-events-none absolute max-w-none", !isReady && "invisible")}
        />
        {round && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_0_100vmax_oklch(0_0_0/55%),inset_0_0_0_1px_oklch(1_0_0/70%)]"
          />
        )}
      </div>
      <div className="flex items-end gap-3">
        <div className="min-w-0 flex-1">
          <Slider
            aria-label={words.imageCropper.zoom}
            min={100}
            max={maxZoom * 100}
            value={Math.round(view.zoom * 100)}
            onValueChange={(next) => zoomTo(next / 100)}
            format={(next) => `${next}%`}
          />
        </div>
        <Button
          size="sm"
          icon={<RotateCcw />}
          disabled={!isReady}
          onClick={() => commit(viewOf(null, ratios, maxZoom))}
        >
          {words.imageCropper.center}
        </Button>
      </div>
    </div>
  );
}

interface CroppedImageProps {
  /** 画像の URL */
  src: string;
  /** 画像の説明（読み上げ用） */
  alt: string;
  /** 見せる範囲（ImageCropper で決めた値）。null は中央 */
  crop?: Crop | null;
  /** 切り抜いたときと同じ形を渡します */
  aspect?: Aspect;
  /** contain は、crop がないときに切り抜かず全体を出します */
  fit?: Fit;
  /** 丸く出します */
  round?: boolean;
}

/** 切り抜いた範囲だけを、置いた場所の幅いっぱいに出します。元の画像は変えません */
export function CroppedImage({ src, alt, crop, aspect = "square", fit = "cover", round = false }: CroppedImageProps) {
  const words = useMessages();
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  return (
    <span
      style={{ aspectRatio: ratioOf(aspect) }}
      className={cn("relative block w-full overflow-hidden bg-muted", round ? "rounded-full" : "rounded-lg")}
    >
      {brokenSrc === src ? (
        <span
          role="img"
          aria-label={words.imageCropper.broken(alt)}
          className="flex size-full items-center justify-center"
        >
          <ImageOff aria-hidden className="size-5 text-muted-foreground" />
        </span>
      ) : (
        <img
          src={src}
          alt={alt}
          onError={() => setBrokenSrc(src)}
          style={crop ? cropStyle(crop) : undefined}
          className={
            crop ? "absolute max-w-none" : cn("size-full", fit === "contain" ? "object-contain" : "object-cover")
          }
        />
      )}
    </span>
  );
}
