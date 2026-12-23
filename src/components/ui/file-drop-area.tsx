import { Upload } from "lucide-react";
import { type ClipboardEvent, type DragEvent, type ReactNode, useRef, useState } from "react";
import { type FileRules, sortFiles } from "../../lib/file";
import { useMessages } from "../../locale/use-messages";
import { type Rejected, RejectedList, toRejected } from "./rejected-list";

interface FileDropAreaProps extends FileRules {
  /** 受け取れるファイルを渡します */
  onFiles: (files: File[]) => void;
  /** 中身。関数で渡すと、ファイルを選ぶ画面を開く操作を受け取れます（ボタンに付けます） */
  children: ReactNode | ((open: () => void) => ReactNode);
  /** false を指定すると、1 つだけ受け取ります */
  multiple?: boolean;
  /** 貼り付けた画像やファイルも受け取ります。中の入力欄に文字を貼り付ける操作は、そのままです */
  paste?: boolean;
  disabled?: boolean;
  /** いま持っている件数。渡すと、maxFiles はこれも含めた合計の上限になります。渡さないと、1 回に受け取る上限です */
  count?: number;
  /** ドラッグして重ねている間に出す文 */
  overLabel?: string;
}

/** 中身の範囲にドロップ・貼り付けしたファイルを受け取ります。受け取れないファイルは、下に理由を出します */
export function FileDropArea({
  onFiles,
  children,
  accept,
  maxSize,
  maxFiles,
  unit,
  multiple = true,
  paste = true,
  disabled = false,
  count = 0,
  overLabel = useMessages().fileDropArea.over,
}: FileDropAreaProps) {
  const words = useMessages();
  const [rejected, setRejected] = useState<readonly Rejected[]>([]);
  const [isOver, setIsOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const take = (files: File[]) => {
    if (disabled || files.length === 0) return;
    // 持っている分は件数だけが分かればよいので、どのファイルとも重ならない中身にする
    const held = Array.from({ length: multiple ? count : 0 }, () => ({ name: "", size: -1 }));
    const result = sortFiles(files, held, { accept, maxSize, maxFiles: multiple ? maxFiles : 1, unit }, words);
    setRejected(toRejected(result.rejected));
    if (result.accepted.length > 0) onFiles(result.accepted);
  };
  const onDrag = (event: DragEvent) => {
    if (!event.dataTransfer.types.includes("Files")) return;
    // 受け取れない状態でも止める（ブラウザがファイルを開いて、画面が変わらないように）
    event.preventDefault();
    if (!disabled) setIsOver(true);
  };
  const onPaste = (event: ClipboardEvent) => {
    const { files, types } = event.clipboardData;
    // 表計算などは文字と画像の両方を入れるので、文字があるときは文字の貼り付けにする
    if (!paste || event.defaultPrevented || files.length === 0 || types.includes("text/plain")) return;
    event.preventDefault();
    take([...files]);
  };
  return (
    <div className="flex w-full min-w-0 flex-col gap-2">
      <div
        data-tone="primary"
        className="relative min-w-0"
        onDragEnter={onDrag}
        onDragOver={onDrag}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsOver(false);
        }}
        onDrop={(event) => {
          setIsOver(false);
          // 中の FileInput などが受け取ったものは、重ねて受け取らない
          if (event.defaultPrevented) return;
          event.preventDefault();
          take([...event.dataTransfer.files]);
        }}
        onPaste={onPaste}
      >
        {typeof children === "function" ? children(() => input.current?.click()) : children}
        {isOver && (
          <div className="tone-lit pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-1 rounded-md backdrop-blur-sm">
            <Upload aria-hidden className="size-5" />
            <span className="font-bold text-sm">{overLabel}</span>
          </div>
        )}
        <input
          ref={input}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          hidden
          onChange={(event) => {
            take([...(event.target.files ?? [])]);
            // 同じファイルをもう一度選べるように空にする
            event.target.value = "";
          }}
        />
      </div>
      <RejectedList rejected={rejected} onChange={setRejected} />
    </div>
  );
}
