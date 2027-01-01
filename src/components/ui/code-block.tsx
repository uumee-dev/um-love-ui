import { cn } from "cn";
import { CopyButton } from "./copy-button";

interface CodeBlockProps {
  /** 何の内容か（ファイル名・項目の名前）。note と両方を省くと、見出しの段を出さず、コピーのボタンを右上に重ねます */
  title?: string;
  /** 見出しに添える補足（「変更前」「消える内容」など） */
  note?: string;
  children: string;
  /** 行番号を出すか */
  lineNumbers?: boolean;
  /** 長い行を折り返します。省くと、横に送ります */
  wrap?: boolean;
  /** 高さの上限。超える行は、中でスクロールします */
  maxHeight?: string;
}

/** コード・設定・コマンドのように、そのまま写して使う内容です。コピーのボタンが付きます */
export function CodeBlock({
  title,
  note,
  children,
  lineNumbers = true,
  wrap = false,
  maxHeight = "24rem",
}: CodeBlockProps) {
  const hasHead = title !== undefined || note !== undefined;
  const lines = children.split("\n").map((text, index) => ({ text, number: index + 1 }));
  return (
    <figure className="surface relative w-full min-w-0 overflow-hidden">
      {hasHead ? (
        <figcaption className="flex min-h-11 items-center gap-3 border-b bg-head py-1 pr-1.5 pl-4">
          <span className="min-w-0 flex-1 truncate font-bold text-sm">{title}</span>
          {note && <span className="shrink-0 text-muted-foreground text-xs">{note}</span>}
          <CopyButton text={children} />
        </figcaption>
      ) : (
        <span className="absolute top-1 right-1.5 z-1 rounded-md bg-card">
          <CopyButton text={children} />
        </span>
      )}
      <div
        className={cn(
          "overflow-auto py-2.5 font-mono text-[0.8125rem] leading-6",
          !hasHead && "pr-10 pointer-coarse:pr-12",
        )}
        style={{ maxHeight }}
      >
        {lines.map(({ text, number }) => (
          <div key={number} className={cn("flex min-w-full pr-4", !wrap && "w-max", !lineNumbers && "pl-4")}>
            {lineNumbers && (
              <span className="w-11 shrink-0 select-none pr-3 text-right text-muted-foreground text-xs tabular-nums">
                {number}
              </span>
            )}
            <span className={wrap ? "min-w-0 whitespace-pre-wrap wrap-anywhere" : "whitespace-pre"}>{text || " "}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}
