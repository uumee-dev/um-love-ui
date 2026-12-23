import { highlightParts } from "../../lib/highlight";

interface HighlightProps {
  children: string;
  /** 強調する語 */
  words: readonly string[];
}

/** 文の中の、検索した語を強調します */
export function Highlight({ children, words }: HighlightProps) {
  return highlightParts(children, words).map((part) =>
    part.isHit ? (
      <mark
        key={part.start}
        data-tone="primary"
        className="rounded-[3px] bg-[color-mix(in_oklab,var(--tone)_30%,transparent)] text-inherit"
      >
        {part.text}
      </mark>
    ) : (
      <span key={part.start}>{part.text}</span>
    ),
  );
}
