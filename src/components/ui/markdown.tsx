import { cn } from "cn";
import { Square, SquareCheckBig } from "lucide-react";
import { Children, isValidElement, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { useMessages } from "../../locale/use-messages";
import { CodeBlock } from "./code-block";

function CheckState({ checked }: { checked: boolean }) {
  const words = useMessages().markdown;
  return (
    <span role="img" aria-label={checked ? words.done : words.todo} data-check={checked ? "on" : "off"}>
      {checked ? <SquareCheckBig /> : <Square />}
    </span>
  );
}

const components: Components = {
  // ``` で囲んだコードは、コピーできる枠に入れる。文の中の引用で、元のファイルの行とは合わないので、行番号は出さない
  pre({ children }) {
    const child = Children.toArray(children).find(isValidElement);
    const props = (child?.props ?? {}) as { children?: ReactNode; className?: string };
    return (
      <CodeBlock title={/language-(\S+)/.exec(props.className ?? "")?.[1]} wrap lineNumbers={false}>
        {String(props.children ?? "").replace(/\n$/, "")}
      </CodeBlock>
    );
  },
  // 読んでいる画面を離れないように、別のタブで開く
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noreferrer" className="focus-ring rounded-sm">
      {children}
    </a>
  ),
  // 広い表は、表だけを横に送る
  table: ({ children }) => (
    <div data-table="">
      <table>{children}</table>
    </div>
  ),
  // 「- [x]」の印。操作できないので、入力欄ではなく絵で出す
  input: ({ checked }) => <CheckState checked={checked === true} />,
};

interface MarkdownProps {
  /** Markdown の文。見出し・箇条書き・チェックの付いた項目・表・引用・コードを出します。HTML は解釈しません */
  children: string;
  /** sm は、記録の途中に挟む短い文に使います */
  size?: "sm" | "md";
}

/** Markdown で書かれた文を、読みやすい形で出します。読む幅は 46rem までに抑えます */
export function Markdown({ children, size = "md" }: MarkdownProps) {
  return (
    <div className={cn("document-text", size === "sm" ? "text-sm leading-[1.65]" : "text-base leading-[1.75]")}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
