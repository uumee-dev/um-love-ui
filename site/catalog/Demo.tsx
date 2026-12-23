import { Button, CodeBlock } from "@uumee/um-love-ui";
import { Code } from "lucide-react";
import { createContext, type ReactNode, useContext, useId, useState } from "react";
import styles from "./Demo.module.css";

/** 開いているコンポーネントの、デモごとのコード（label → コード） */
export const DemoCodeContext = createContext<ReadonlyMap<string, string> | null>(null);

interface DemoRowProps {
  /** 何のデモか。名前だけを短く書く（16 字まで。ページの中で重ねない） */
  label: string;
  /** 見どころ・使う props・使い分け */
  note?: ReactNode;
  children: ReactNode;
  /** デモを縦に並べる（幅いっぱいに置くコンポーネントのとき） */
  column?: boolean;
  /** Panel の中など、面の上に置いて使うもの（一覧の行・項目と値など）。置き場を面の色にする */
  onPanel?: boolean;
}

/** デモ 1 つ。見出し・動くデモ・そのコード（ボタンで開く）を 1 組にする */
export function DemoRow({ label, note, children, column, onPanel }: DemoRowProps) {
  const id = useId();
  const code = useContext(DemoCodeContext)?.get(label);
  const [isCodeOpen, setIsCodeOpen] = useState(false);
  return (
    <section aria-labelledby={id} className={onPanel ? `${styles.row} ${styles.onPanel}` : styles.row}>
      <div className={styles.head}>
        <h3 id={id}>{label}</h3>
        {note && <p>{note}</p>}
        {code && (
          <span className={styles.code}>
            <Button
              variant="ghost"
              size="sm"
              icon={<Code />}
              aria-expanded={isCodeOpen}
              onClick={() => setIsCodeOpen((now) => !now)}
            >
              {isCodeOpen ? "コードを隠す" : "コードを表示"}
            </Button>
          </span>
        )}
      </div>
      <div className={column ? styles.column : styles.items}>{children}</div>
      {code && isCodeOpen && (
        <div className={styles.source}>
          <CodeBlock title="Example.tsx">{code}</CodeBlock>
        </div>
      )}
    </section>
  );
}
