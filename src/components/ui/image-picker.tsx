import { cn } from "cn";
import { Eye, ImageOff } from "lucide-react";
import { type ReactNode, useState } from "react";
import { type Aspect, type Fit, ratioOf } from "../../lib/aspect";
import { useColumns } from "../../lib/use-columns";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { Spinner } from "./spinner";

export type ImageCandidate = {
  /** 候補を見分ける id */
  id: string;
  /** 候補の名前（版の名前・ファイル名） */
  label?: string;
  /** 大きく見せているときに下に添える説明（撮った日・変えた点） */
  caption?: ReactNode;
} & (
  | {
      /** 選べる・処理中・失敗のどれか。省くと ready です */
      status?: "ready";
      /** 画像の URL。選べる候補に渡します */
      src: string;
    }
  | {
      status: "pending";
      /** 進み具合（0〜100）。分からないときは省きます */
      progress?: number;
      /** 途中の画像の URL。ぼかして敷きます */
      preview?: string;
    }
  | {
      status: "failed";
      /** 失敗した理由 */
      reason: string;
    }
);

interface ImagePickerProps {
  /** 選ぶ候補。処理中と失敗も含めます */
  candidates: readonly ImageCandidate[];
  /** 選んでいる候補の id */
  value: string | null;
  onValueChange: (id: string) => void;
  /** いま使っている画像の URL。候補と見比べられます */
  current?: string;
  /** 画像の枠の形。名前か、幅 ÷ 高さの数（3 / 4 など） */
  aspect?: Aspect;
  /** contain は切り抜かずに全体を出します（間取り図・ロゴなど） */
  fit?: Fit;
  /** 失敗した候補をやり直す操作 */
  onRetry?: (id: string) => void;
  /** 処理中の候補を中止する操作 */
  onCancel?: (id: string) => void;
  /** 失敗した候補を並びから削除する操作 */
  onRemove?: (id: string) => void;
  /** 候補の並びの下に置く操作（「この画像にする」など） */
  footer?: ReactNode;
  /** 何の画像を選ぶか */
  label?: string;
  /** いま使っている画像の呼び方（「変更前」など） */
  currentLabel?: string;
  /** 選んだ候補の呼び方（「変更後」など） */
  chosenLabel?: string;
  /** 見比べるボタンの名前 */
  compareLabel?: string;
  /** 何も選んでいないときに、大きく見せる所に出す文 */
  placeholder?: string;
}

/**
 * いくつかの画像（版・撮り直し・案）を見比べて、1 枚を選びます。選んだ候補を大きく見せ、
 * いまの画像と切り替えて比べられます。処理中と失敗も同じ並びに置きます
 */
export function ImagePicker({
  candidates,
  value,
  onValueChange,
  current,
  aspect = "landscape",
  fit = "cover",
  onRetry,
  onCancel,
  onRemove,
  footer,
  label = useMessages().imagePicker.label,
  currentLabel = useMessages().imagePicker.current,
  chosenLabel = useMessages().imagePicker.chosen,
  compareLabel = useMessages().imagePicker.compare,
  placeholder = useMessages().imagePicker.placeholder,
}: ImagePickerProps) {
  const words = useMessages();
  const [isComparing, setIsComparing] = useState(false);
  const ratio = ratioOf(aspect);
  const isWide = ratio > 1.2;
  const fitClass = fit === "contain" ? "object-contain" : "object-cover";
  const [broken, setBroken] = useState<readonly string[]>([]);
  const markBroken = (src: string) => setBroken((now) => (now.includes(src) ? now : [...now, src]));
  const [list, columns] = useColumns<HTMLUListElement>(candidates.length, isWide ? 8.5 : 6.5, 0.625);
  const chosen = candidates.find((item) => item.id === value);
  const chosenSrc = chosen && "src" in chosen ? chosen.src : undefined;
  const showsCurrent = current !== undefined && (isComparing || chosenSrc === undefined);
  const preview = showsCurrent ? current : chosenSrc;
  const isPreviewBroken = preview !== undefined && broken.includes(preview);
  return (
    <div className="@container w-full">
      <div className={cn("grid gap-5", isWide ? "@3xl:grid-cols-[3fr_2fr]" : "@xl:grid-cols-[minmax(12rem,2fr)_3fr]")}>
        <div className="flex flex-col gap-2">
          <div
            data-on-image={preview && !isPreviewBroken ? "" : undefined}
            className="relative overflow-hidden rounded-xl bg-muted"
            style={{ aspectRatio: ratio }}
          >
            {preview && !isPreviewBroken ? (
              <img
                src={preview}
                alt={showsCurrent ? currentLabel : chosenLabel}
                onError={() => markBroken(preview)}
                className={cn("size-full", fitClass)}
              />
            ) : (
              <span className="flex size-full items-center justify-center p-4 text-center text-muted-foreground text-sm">
                {isPreviewBroken ? words.imageBroken : placeholder}
              </span>
            )}
            {preview && (
              <span className="surface-glass absolute bottom-2 left-2 rounded-full px-3 py-1 font-bold text-xs">
                {showsCurrent ? currentLabel : chosenLabel}
              </span>
            )}
          </div>
          {!showsCurrent && chosen?.caption && (
            <div className="text-muted-foreground text-xs wrap-anywhere">{chosen.caption}</div>
          )}
          {current !== undefined && (
            <Button
              size="sm"
              icon={<Eye />}
              aria-pressed={isComparing}
              disabled={chosenSrc === undefined || broken.includes(chosenSrc)}
              onClick={() => setIsComparing((now) => !now)}
            >
              {isComparing ? words.imagePicker.backTo(chosenLabel) : compareLabel}
            </Button>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <ul
            ref={list}
            aria-label={label}
            style={columns ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined}
            className={cn(
              "grid items-start gap-2.5",
              isWide
                ? "grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))]"
                : "grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))]",
            )}
          >
            {candidates.map((item) => {
              const src = "src" in item ? item.src : undefined;
              const isBroken = src !== undefined && broken.includes(src);
              const pendingPreview = item.status === "pending" ? item.preview : undefined;
              return (
                <li key={item.id} className="flex min-w-0 flex-col gap-1">
                  {src !== undefined && !isBroken ? (
                    <button
                      type="button"
                      data-tone="primary"
                      aria-label={item.label ?? words.imagePicker.choose}
                      aria-pressed={item.id === value}
                      onClick={() => {
                        onValueChange(item.id);
                        setIsComparing(false);
                      }}
                      style={{ aspectRatio: ratio }}
                      className={cn(
                        "focus-ring block w-full overflow-hidden rounded-lg p-1 transition-[background-color,box-shadow] duration-(--duration-fast)",
                        item.id === value ? "tone-lit" : "hover:bg-hover-2",
                      )}
                    >
                      <img
                        src={src}
                        alt=""
                        onError={() => markBroken(src)}
                        className={cn("size-full rounded-md", fitClass)}
                      />
                    </button>
                  ) : (
                    <div
                      // 絵を敷いた上の字は、ライトでも読めるようにダークの色にする
                      data-on-image={pendingPreview ? "" : undefined}
                      // 狭い幅で理由や操作が入りきらないときは、枠が伸びる。hidden だと伸びずに消えるので clip
                      style={{ aspectRatio: ratio }}
                      className="relative flex w-full flex-col items-center justify-center gap-1 overflow-clip rounded-lg bg-muted p-1.5 text-center text-muted-foreground text-xs wrap-anywhere"
                    >
                      {pendingPreview && (
                        <>
                          <img
                            src={pendingPreview}
                            alt=""
                            className="absolute inset-0 size-full scale-105 object-cover blur-sm"
                          />
                          <span aria-hidden className="absolute inset-0 bg-veil/55" />
                        </>
                      )}
                      {item.status === "pending" ? (
                        <span className="relative flex flex-col items-center gap-1 text-foreground">
                          <Spinner size="md" />
                          <span className="tabular-nums">{words.imagePicker.running(item.progress)}</span>
                          {onCancel && (
                            <Button variant="ghost" size="sm" onClick={() => onCancel(item.id)}>
                              {words.imagePicker.stop}
                            </Button>
                          )}
                        </span>
                      ) : (
                        <>
                          {(!isWide || isBroken) && <ImageOff aria-hidden className="size-5 text-danger-ink" />}
                          <span className="text-danger-ink">
                            {item.status === "failed" ? item.reason : words.imagePicker.broken}
                          </span>
                          {onRetry && item.status === "failed" && (
                            // アイコンを付けると、狭いタイルで名前が切れる
                            <Button variant="ghost" size="sm" onClick={() => onRetry(item.id)}>
                              {words.retry}
                            </Button>
                          )}
                          {onRemove && (
                            <Button variant="ghost" size="sm" onClick={() => onRemove(item.id)}>
                              {words.imagePicker.remove}
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  )}
                  {item.label && <span className="text-center text-xs wrap-anywhere">{item.label}</span>}
                </li>
              );
            })}
          </ul>
          {footer && <div className="mt-auto flex flex-wrap gap-2">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
