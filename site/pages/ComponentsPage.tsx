import { useColumns } from "@uumee/um-love-ui";
import { LayoutGrid } from "lucide-react";
import { CATEGORIES, type Category } from "../catalog/entries";
import { THUMBS } from "../catalog/thumbs";
import { companionsOf, titleOf } from "../catalog/title";
import { useLinkProps } from "../route";
import { Doc, DocSection } from "./Doc";
import styles from "./ComponentsPage.module.css";

function Tiles({ category }: { category: Category }) {
  const linkTo = useLinkProps();
  // 5 つが 4 + 1 にならないように、列の数を選ぶ
  const [ref, columns] = useColumns<HTMLDivElement>(category.entries.length, 13, 0.75);
  return (
    <div
      ref={ref}
      className={styles.grid}
      // どの列数でも 1 つ余るときは、最後の 1 つを 1 段いっぱいにする
      data-lone={columns && columns > 1 && category.entries.length % columns === 1 ? "" : undefined}
      style={columns ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined}
    >
      {category.entries.map((entry) => {
        const Thumb = THUMBS[entry.id];
        const companions = companionsOf(entry);
        return (
          <a key={entry.id} {...linkTo("components", entry.id)} className={styles.item}>
            <span className={styles.figure}>{Thumb && <Thumb />}</span>
            <span className={styles.text}>
              <b>{titleOf(entry)}</b>
              {companions && <small>{companions}</small>}
              <span>{entry.summary}</span>
            </span>
          </a>
        );
      })}
    </div>
  );
}

/** すべてのコンポーネントを、役割ごとに並べた一覧。形の図で見分けて、1 回のクリックで開く */
export function ComponentsPage() {
  return (
    <Doc
      icon={<LayoutGrid />}
      tone="violet"
      title="コンポーネント"
      lead="したいことの順に並べています。選ぶと、デモと使い方が開きます。"
    >
      {CATEGORIES.map((category) => (
        <DocSection key={category.id} title={category.label}>
          <Tiles category={category} />
        </DocSection>
      ))}
    </Doc>
  );
}
