import { cn } from "cn";
import { useMemo, useState } from "react";
import { type DiffLine, diffText } from "../../lib/text-diff";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";

const NUMBER = "w-11 shrink-0 select-none pr-3 text-right text-muted-foreground text-xs tabular-nums";

/** 変わった所の前後に、いつも見せる行の数 */
const AROUND = 2;

/** 変わっていない長い所をまとめる。{ hidden } は、たたんだ行 */
function foldLines(lines: readonly DiffLine[]): (DiffLine | { hidden: DiffLine[]; at: number })[] {
  const isNear = lines.map((_, index) =>
    lines.slice(Math.max(0, index - AROUND), index + AROUND + 1).some((line) => line.kind !== "same"),
  );
  const result: (DiffLine | { hidden: DiffLine[]; at: number })[] = [];
  lines.forEach((line, index) => {
    const last = result[result.length - 1];
    if (isNear[index]) result.push(line);
    else if (last && "hidden" in last) last.hidden.push(line);
    else result.push({ hidden: [line], at: index });
  });
  // 1〜2 行だけなら、たたむより見せるほうが短い
  return result.flatMap((item) => ("hidden" in item && item.hidden.length <= 2 ? item.hidden : [item]));
}

const SIGNS = { same: "", add: "+", remove: "−" };

interface TextDiffProps {
  /** 何の文か（「設定ファイル」など）。省くと見出しを出しません（Disclosure の中など、外に見出しがあるとき） */
  title?: string;
  /** 変わる前の文 */
  before: string;
  /** 変わった後の文 */
  after: string;
  /** 渡した文が、元の文の何行目から始まるか（ファイルの途中だけを渡すとき）。前と後で違うときは、分けて渡します */
  startLine?: number | { before: number; after: number };
  /** 違いがないときに出す文 */
  emptyText?: string;
  /** 高さの上限。超える行は、中でスクロールします */
  maxHeight?: string;
}

/** 変わる前と後の違いを見せます。足した行・消した行を記号と色で分け、行の中で変わった語に印を付けます */
export function TextDiff({
  title,
  before,
  after,
  startLine = 1,
  emptyText = useMessages().textDiff.empty,
  maxHeight = "24rem",
}: TextDiffProps) {
  const words = useMessages();
  const [opened, setOpened] = useState<readonly number[]>([]);
  // 長い文を比べるのは重いので、文が変わったときだけにする
  const lines = useMemo(() => diffText(before, after), [before, after]);
  const count = (kind: DiffLine["kind"]) => lines.filter((line) => line.kind === kind).length;
  const isSame = count("add") + count("remove") === 0;
  const start = typeof startLine === "number" ? { before: startLine, after: startLine } : startLine;
  const row = (line: DiffLine) => (
    <div
      key={`${line.kind}-${line.line}`}
      data-tone={line.kind === "add" ? "success" : line.kind === "remove" ? "danger" : "neutral"}
      className={cn("flex pr-4", line.kind !== "same" && "bg-[color-mix(in_oklab,var(--tone)_13%,transparent)]")}
    >
      <span className={NUMBER}>{line.line + (line.kind === "remove" ? start.before : start.after) - 1}</span>
      <span
        aria-label={line.kind === "same" ? undefined : words.textDiff[line.kind]}
        className="w-5 shrink-0 select-none font-bold text-tone-ink"
      >
        {SIGNS[line.kind]}
      </span>
      <span className="min-w-0 flex-1 whitespace-pre-wrap wrap-anywhere">
        {line.pieces.map((piece, index) =>
          piece.changed ? (
            <span
              // oxlint-disable-next-line react/no-array-index-key -- 並びは文の順で決まり、入れ替わらない
              key={index}
              className="rounded-[3px] bg-[color-mix(in_oklab,var(--tone)_38%,transparent)] box-decoration-clone"
            >
              {piece.text}
            </span>
          ) : (
            piece.text
          ),
        )}
      </span>
    </div>
  );
  return (
    <figure className="surface w-full min-w-0 overflow-hidden">
      {title !== undefined && (
        <figcaption className="flex min-h-11 items-center gap-3 border-b bg-head py-1 pr-1.5 pl-4">
          <span className="min-w-0 flex-1 truncate font-bold text-sm">{title}</span>
          <span className="flex gap-3 pr-2.5 font-bold text-xs tabular-nums">
            {isSame && <span className="font-normal text-muted-foreground">{emptyText}</span>}
            {count("add") > 0 && (
              <span data-tone="success" className="text-tone-ink">
                {words.textDiff.added(count("add"))}
              </span>
            )}
            {count("remove") > 0 && (
              <span data-tone="danger" className="text-tone-ink">
                {words.textDiff.removed(count("remove"))}
              </span>
            )}
          </span>
        </figcaption>
      )}
      {title === undefined && isSame && <p className="px-4 pt-3 text-muted-foreground text-sm">{emptyText}</p>}
      <div className="overflow-auto py-2.5 font-mono text-[0.8125rem] leading-6" style={{ maxHeight }}>
        {foldLines(lines).map((item) =>
          !("hidden" in item) ? (
            row(item)
          ) : opened.includes(item.at) ? (
            item.hidden.map(row)
          ) : (
            <div key={`fold-${item.at}`} className="py-1 pl-8 font-sans">
              <Button variant="ghost" size="sm" onClick={() => setOpened([...opened, item.at])}>
                {words.textDiff.showSame(item.hidden.length)}
              </Button>
            </div>
          ),
        )}
      </div>
    </figure>
  );
}
