import { cn } from "cn";
import { CircleAlert, CircleCheck, File as FileIcon, RotateCw, Upload, X } from "lucide-react";
import { type DragEvent, useEffect, useRef, useState } from "react";
import { acceptLabel, formatBytes, sortFiles } from "../../lib/file";
import { useScrollEdges } from "../../lib/use-scroll-edges";
import { type Unit, unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";
import { Field, type FieldTexts, type FormProps } from "./field";
import { useFormValue } from "./form-reset";
import { IconButton } from "./icon-button";
import { newId, type Rejected, RejectedList, toRejected } from "./rejected-list";

/** 選んだファイル 1 件。アップロードの状態は、アプリが書き換えて渡します */
export interface FileItem {
  /** ファイルを見分ける id */
  id: string;
  /** ファイルの名前 */
  name: string;
  /** バイト。保存済みのもので分からないときは省きます */
  size?: number;
  /** この画面で選んだファイル。保存済みのものを一覧に出すときは省きます */
  file?: File;
  /** 縮小の画像の URL。省くと、画像のファイルはそのものから作ります */
  preview?: string;
  /** 待機中・送信中・完了・失敗のどれか */
  status?: "waiting" | "uploading" | "done" | "error";
  /** 進み具合（0 から 100） */
  progress?: number;
  /** 失敗の理由 */
  error?: string;
}

interface FileInputProps extends FieldTexts, FormProps {
  value?: readonly FileItem[];
  defaultValue?: readonly FileItem[];
  onValueChange?: (value: FileItem[]) => void;
  /** 追加したものだけを受け取ります。アップロードを始めるときに使います */
  onAdd?: (added: FileItem[]) => void;
  /** 失敗したものに「やり直す」を出し、クリックされたら呼びます */
  onRetry?: (item: FileItem) => void;
  /** 受け取る形式（".pdf,image/*" の形） */
  accept?: string;
  /** 1 件の大きさの上限（バイト） */
  maxSize?: number;
  /** true を指定すると、いくつも選べます */
  multiple?: boolean;
  /** 件数の上限（multiple のとき） */
  maxFiles?: number;
  /** ファイルの数え方（「枚」「本」など） */
  unit?: Unit;
  /** 失敗したのに error がないときの文 */
  errorLabel?: string;
  /** 待っている間に添える文 */
  waitingLabel?: string;
  /** 終わったときに添える文 */
  doneLabel?: string;
  "aria-label"?: string;
}

type StatusLabels = Required<Pick<FileInputProps, "errorLabel" | "waitingLabel" | "doneLabel">>;

function Thumbnail({ item }: { item: FileItem }) {
  const [own, setOwn] = useState<string>();
  // ブラウザが開けない形式（HEIC など）は、壊れた画像の印ではなくアイコンにする
  const [broken, setBroken] = useState<string>();
  const { file, preview } = item;
  useEffect(() => {
    if (preview || !file?.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setOwn(url);
    return () => URL.revokeObjectURL(url);
  }, [file, preview]);
  const src = preview ?? own;
  return src && src !== broken ? (
    <img src={src} alt="" onError={() => setBroken(src)} className="size-11 shrink-0 rounded-md object-cover" />
  ) : (
    <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-hover text-muted-foreground">
      <FileIcon aria-hidden className="size-5" />
    </span>
  );
}

function Status({ item, labels }: { item: FileItem; labels: StatusLabels }) {
  const words = useMessages();
  const percent = Math.round(item.progress ?? 0);
  if (item.status === "error")
    return (
      <span className="flex items-start gap-1 text-danger-ink">
        <CircleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />
        {item.error ?? labels.errorLabel}
      </span>
    );
  if (item.status === "uploading")
    return (
      <span className="flex items-center gap-2">
        <span
          role="progressbar"
          aria-label={words.fileInput.progress(item.name)}
          aria-valuenow={percent}
          data-tone="primary"
          className="gauge h-1.5! flex-1"
        >
          <span className="gauge-fill" style={{ width: `${percent}%` }} />
        </span>
        <span className="w-8 text-right tabular-nums">{percent}%</span>
      </span>
    );
  return (
    <span className="flex items-center gap-1">
      {item.status === "done" && <CircleCheck aria-hidden className="size-3.5 text-gain" />}
      {item.size !== undefined && formatBytes(item.size)}
      {item.status === "done" && <span className="pl-2">{labels.doneLabel}</span>}
      {item.status === "waiting" && <span className="pl-2">{labels.waitingLabel}</span>}
    </span>
  );
}

/** ファイルを、選ぶかドロップして追加します。受け取れないファイルは、理由を出します。アップロードはアプリで行います */
export function FileInput({
  label,
  description,
  error,
  optional,
  help,
  action,
  name,
  required,
  disabled = false,
  readOnly = false,
  value,
  defaultValue,
  onValueChange,
  onAdd,
  onRetry,
  accept,
  maxSize,
  multiple = false,
  maxFiles,
  unit = useMessages().file.unit,
  errorLabel = useMessages().fileInput.error,
  waitingLabel = useMessages().fileInput.waiting,
  doneLabel = useMessages().fileInput.done,
  "aria-label": ariaLabel,
}: FileInputProps) {
  const words = useMessages();
  const [rejected, setRejected] = useState<readonly Rejected[]>([]);
  // ブラウザは reset で file の input を空にするので、一覧が同じでも中身を入れ直す
  const [resets, setResets] = useState(0);
  const [items, setItems, reset] = useFormValue<readonly FileItem[]>(
    value,
    defaultValue,
    [],
    (next) => onValueChange?.([...next]),
    () => {
      setRejected([]);
      setResets((count) => count + 1);
    },
  );
  const [isOver, setIsOver] = useState(false);
  const list = useScrollEdges<HTMLUListElement>();
  const input = useRef<HTMLInputElement>(null);
  const isLocked = disabled || readOnly;

  // ドロップしたものや取り除いた結果も <form> で送れるように、input の中身を一覧にそろえる
  useEffect(() => {
    if (!input.current) return;
    const transfer = new DataTransfer();
    for (const item of items) if (item.file) transfer.items.add(item.file);
    input.current.files = transfer.files;
  }, [items, resets]);

  const add = (files: File[]) => {
    if (isLocked || files.length === 0) return;
    // 1 件だけのときは、前のものと入れ替える
    const held = multiple ? items : [];
    const result = sortFiles(
      files,
      held.flatMap((item) => item.file ?? [{ name: item.name, size: item.size ?? -1 }]),
      { accept, maxSize, maxFiles: multiple ? maxFiles : 1, unit },
      words,
    );
    const added = result.accepted.map((file) => ({ id: newId(), name: file.name, size: file.size, file }));
    setRejected(toRejected(result.rejected));
    if (added.length === 0) {
      // input は選び直した中身になっているので、一覧の中身に戻す
      setItems([...items]);
      return;
    }
    setItems([...held, ...added]);
    onAdd?.(added);
  };
  const onDrag = (event: DragEvent) => {
    if (!event.dataTransfer.types.includes("Files")) return;
    // 受け取れない状態でも止める（ブラウザがファイルを開いて、画面が変わらないように）
    event.preventDefault();
    if (!isLocked) setIsOver(true);
  };
  const limits = [
    accept && acceptLabel(accept, words),
    maxSize !== undefined && words.fileInput.eachUpTo(formatBytes(maxSize), unitFor(unit, 1)),
    multiple && maxFiles !== undefined && words.fileInput.upTo(maxFiles, unitFor(unit, maxFiles)),
  ].filter(Boolean);

  return (
    <Field label={label} description={description} error={error} optional={optional} help={help} action={action}>
      <div
        className={cn("flex w-full min-w-0 flex-col gap-2", disabled && "opacity-50")}
        onDragEnter={onDrag}
        onDragOver={onDrag}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsOver(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setIsOver(false);
          const files = [...event.dataTransfer.files];
          add(files);
        }}
      >
        {reset}
        <div className="relative">
          <input
            ref={input}
            type="file"
            name={name}
            accept={accept}
            multiple={multiple}
            // 保存済みのもの（file のない 1 件）があれば、選び直さなくても送れる
            required={required && !items.some((item) => !item.file)}
            disabled={disabled}
            aria-label={ariaLabel ?? (typeof label === "string" ? label : words.fileInput.choose)}
            aria-invalid={error ? true : undefined}
            onClick={(event) => readOnly && event.preventDefault()}
            onChange={(event) => add([...(event.target.files ?? [])])}
            className="peer absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default"
          />
          <div
            data-tone="primary"
            className={cn(
              "pointer-events-none flex min-h-24 flex-col items-center justify-center gap-1 rounded-md px-4 py-3 text-center text-sm transition-[background-color,box-shadow] duration-(--duration-fast) peer-hover:bg-hover-2 peer-focus-visible:outline-2 peer-focus-visible:outline-ring peer-focus-visible:outline-offset-2",
              // 塗りと影の指定は tone-lit より後に効くので、重ねている間は付けない
              isOver ? "tone-lit" : "bg-field shadow-[inset_0_0_0_1px_var(--control-line)]",
              Boolean(error) && "shadow-[inset_0_0_0_1.5px_var(--danger-ink)]",
              readOnly && "bg-transparent!",
            )}
          >
            <Upload aria-hidden className="size-5 text-muted-foreground" />
            <span className="font-bold">
              {readOnly ? words.fileInput.readOnly : isOver ? words.fileInput.over : words.fileInput.chooseOrDrop}
            </span>
            {limits.length > 0 && <span className="text-muted-foreground text-xs">{limits.join(" / ")}</span>}
          </div>
        </div>
        <RejectedList rejected={rejected} onChange={setRejected} />
        {items.length > 1 && (
          <p aria-live="polite" className="text-muted-foreground text-xs tabular-nums">
            <b className="text-foreground">{items.length}</b> {unitFor(unit, items.length)}
            {/* 大きさの分からないものがあるときは、合計を出さない */}
            {items.every((item) => item.size !== undefined) &&
              words.fileInput.sum(formatBytes(items.reduce((sum, item) => sum + (item.size ?? 0), 0)))}
          </p>
        )}
        {items.length > 0 && (
          <ul
            ref={list.ref}
            aria-label={words.fileInput.list}
            data-above={list.above || undefined}
            data-below={list.below || undefined}
            className="scroll-fade-y flex max-h-80 flex-col gap-1 overflow-y-auto"
          >
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 rounded-md bg-field p-2">
                <Thumbnail item={item} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm" title={item.name}>
                    {item.name}
                  </span>
                  <span className="block text-muted-foreground text-xs">
                    <Status item={item} labels={{ errorLabel, waitingLabel, doneLabel }} />
                  </span>
                </span>
                {item.status === "error" && onRetry && !isLocked && (
                  <IconButton
                    size="sm"
                    label={words.fileInput.retry(item.name)}
                    icon={<RotateCw />}
                    onClick={() => onRetry(item)}
                  />
                )}
                {!isLocked && (
                  <IconButton
                    size="sm"
                    label={words.fileInput.remove(item.name)}
                    icon={<X />}
                    onClick={() => setItems(items.filter((other) => other.id !== item.id))}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Field>
  );
}
