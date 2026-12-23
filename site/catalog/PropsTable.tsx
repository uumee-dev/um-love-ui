import type { ComponentProps } from "./props";
import styles from "./PropsTable.module.css";

/**
 * どのコンポーネントでも同じ意味の props の説明。
 * コンポーネントごとに意味が違うものは、ここに足さず、ソースの JSDoc に書く（test/props.test.ts が、説明の無い行を失敗にする）
 */
export const COMMON: Record<string, string> = {
  children: "中身",
  size: "大きさ",
  disabled: "true を指定すると無効になります",
  tone: "分類や機能の色",
  value: "いまの値",
  defaultValue: "最初の値（値を自分で持たないとき）",
  onValueChange: "値が変わったときに呼びます",
  checked: "オンかどうか",
  defaultChecked: "最初にオンにするか",
  onCheckedChange: "オンとオフが変わったときに呼びます",
  pressed: "オンかどうか",
  defaultPressed: "最初にオンにするか",
  onPressedChange: "オンとオフが変わったときに呼びます",
  open: "開いているか",
  defaultOpen: "最初に開いておくか",
  onOpenChange: "開閉が変わったときに呼びます",
  "aria-label": "読み上げ用の名前。label を出さないときに渡します",
  className: "外側の要素に足すクラス",
};

/**
 * コンポーネント 1 つの Props の表。行は「名前・型とデフォルト・説明」で、狭い幅では縦に積みます。
 * デフォルトは、あるときだけ型の下に添えます（無いものを「-」で並べない）
 */
export function PropsTable({ props }: { props: ComponentProps }) {
  return (
    <div className={styles.block}>
      <h3>
        <code>{props.component}</code>
      </h3>
      {props.rows.length > 0 && (
        <dl className={styles.list}>
          {props.rows.map((row) => (
            <div key={row.name} className={styles.row}>
              <dt>
                <code>{row.name}</code>
                {row.required && <span className={styles.required}>必須</span>}
              </dt>
              <dd className={styles.type}>
                <code>{row.type}</code>
                {row.fallback && (
                  <span className={styles.fallback}>
                    デフォルト <code>{row.fallback}</code>
                  </span>
                )}
              </dd>
              <dd className={styles.description}>{row.description || COMMON[row.name]}</dd>
            </div>
          ))}
        </dl>
      )}
      {props.passthrough && <p className={styles.note}>そのほかの props は、{props.passthrough} に渡されます。</p>}
    </div>
  );
}
