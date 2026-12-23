import { PageHeader, type Tone } from "@uumee/um-love-ui";
import type { ReactNode } from "react";
import styles from "./Doc.module.css";

interface DocProps {
  title: string;
  /** 説明の下に添える、一緒に使うコンポーネントの名前 */
  companions?: string;
  lead?: string;
  /** ナビの項目と同じアイコンと色。いまいる所が、見出しでも分かる */
  icon?: ReactNode;
  tone?: Tone;
  /** 見出しの右に置く操作 */
  actions?: ReactNode;
  /** 中身を早く見せるため、間を詰める */
  compact?: boolean;
  children: ReactNode;
}

/** 文章のページの枠 */
export function Doc({ title, companions, lead, icon, tone, actions, compact = false, children }: DocProps) {
  return (
    <article className={compact ? `${styles.page} ${styles.compact}` : styles.page}>
      <PageHeader
        title={title}
        icon={icon}
        tone={tone}
        actions={actions}
        description={
          (lead || companions) && (
            <>
              {lead}
              {companions && <span className={styles.companions}>一緒に使うもの: {companions}</span>}
            </>
          )
        }
      />
      {children}
    </article>
  );
}

export function DocSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}
