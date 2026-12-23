import { ListItem, Select } from "@uumee/um-love-ui";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES, type Category } from "../catalog/entries";
import { titleOf } from "../catalog/title";
import type { CatalogEntry } from "../catalog/types";
import { useLinkProps } from "../route";
import styles from "./EntryList.module.css";

const OPTIONS = CATEGORIES.map(({ id, label }) => ({ value: id, label }));

/**
 * コンポーネントのページから、ほかのコンポーネントへ移る一覧。
 * 全部を並べると名前を探せないので、出すのは 1 つの分類だけにし、ほかの分類は上の欄で選ぶ
 */
export function EntryList({
  entry,
  category,
  onOpen,
}: {
  entry: CatalogEntry;
  category: Category;
  onOpen: () => void;
}) {
  const linkTo = useLinkProps();
  const names = useRef<HTMLDivElement>(null);
  // 選んだ分類は、いまのページの間だけ保つ。別のページへ移ったら、そのページの分類に戻す
  const [picked, setPicked] = useState({ entry, category });
  const shown = picked.entry === entry ? picked.category : category;
  // いまの項目が見えていないときだけ、中ほどに来るように送る（端に張り付くと、前後が見えない）
  useEffect(() => {
    // 開いた面の高さは、置く場所が決まってから決まる。それより前に測ると、全部見えていることになる
    const frame = requestAnimationFrame(() => {
      const scroller = names.current;
      const item = scroller?.querySelector("[aria-current=page]");
      if (!item || !scroller) return;
      const at = item.getBoundingClientRect();
      const box = scroller.getBoundingClientRect();
      if (at.top >= box.top && at.bottom <= box.bottom) return;
      scroller.scrollTop += at.top + at.height / 2 - (box.top + box.height / 2);
    });
    return () => cancelAnimationFrame(frame);
  }, [entry]);
  return (
    <div className={styles.list}>
      <Select
        aria-label="分類"
        options={OPTIONS}
        value={shown.id}
        onValueChange={(id) => setPicked({ entry, category: CATEGORIES.find((item) => item.id === id) ?? category })}
      />
      <div ref={names} className={styles.scroller}>
        <div className={styles.names}>
          {shown.entries.map((item) => (
            <ListItem
              key={item.id}
              title={titleOf(item)}
              tone="violet"
              current={item === entry}
              onOpen={onOpen}
              render={<a {...linkTo("components", item.id)} />}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
