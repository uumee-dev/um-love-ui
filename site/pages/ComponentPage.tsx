import { Button, CopyButton, Panel, Popover, Skeleton, Stack } from "@uumee/um-love-ui";
import { ChevronDown, LayoutGrid } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { DemoCodeContext } from "../catalog/Demo";
import { loadDemos } from "../catalog/demos";
import type { Category } from "../catalog/entries";
import { GUIDES } from "../catalog/guides";
import { type ComponentProps, loadProps } from "../catalog/props";
import { PropsTable } from "../catalog/PropsTable";
import { type EntrySource, loadEntrySource } from "../catalog/source";
import { companionsOf, titleOf } from "../catalog/title";
import type { CatalogEntry } from "../catalog/types";
import { Doc, DocSection } from "./Doc";
import { EntryList } from "./EntryList";
import { LinkedText } from "./LinkedText";
import styles from "./ComponentPage.module.css";

/** コンポーネント 1 件のページ。ほかのコンポーネントの一覧は、並べたままにするとナビがもう 1 つあるように見えるので、見出しのボタンで出す */
export function ComponentPage({ entry, category }: { entry: CatalogEntry; category: Category }) {
  return (
    <Doc
      compact
      // 一覧の分類と同じアイコン。いまいる所が、見出しでも分かる
      icon={<category.icon />}
      tone="violet"
      title={titleOf(entry)}
      companions={companionsOf(entry)}
      lead={entry.summary}
      actions={
        <Popover
          size="lg"
          align="end"
          trigger={
            <Button icon={<LayoutGrid />}>
              ほかのコンポーネント
              <ChevronDown aria-hidden />
            </Button>
          }
        >
          {(close) => <EntryList entry={entry} category={category} onOpen={close} />}
        </Popover>
      }
    >
      <EntryBody key={entry.id} entry={entry} />
    </Doc>
  );
}

/** import・デモ・使い分け・Props の順に並べる。デモが主役なので、上は詰める */
function EntryBody({ entry }: { entry: CatalogEntry }) {
  const [demo, setDemo] = useState<{ Demo: () => ReactNode }>();
  const [source, setSource] = useState<EntrySource>();
  const [props, setProps] = useState<ComponentProps[]>([]);
  useEffect(() => {
    let isCurrent = true;
    void loadDemos(entry.file).then((demos) => isCurrent && setDemo({ Demo: demos[entry.id] }));
    void loadEntrySource(entry.file, entry.id, entry.name).then(async (loaded) => {
      if (!isCurrent) return;
      setSource(loaded);
      const list = await loadProps(entry.id, loaded.components);
      if (!isCurrent) return;
      const withRows = list.filter((item) => item.rows.length > 0);
      // 独自の props がないものは、渡し先だけを 1 つ示す
      setProps(withRows.length > 0 ? withRows : list.slice(0, 1));
    });
    return () => {
      isCurrent = false;
    };
  }, [entry]);
  const Demo = demo?.Demo;
  const rules = [...(GUIDES[entry.id] ?? []), ...(entry.points ?? [])];
  return (
    <div className={styles.body}>
      {!source && <Skeleton shape="block" height="2.5rem" />}
      {source?.importLine && (
        <div className={styles.import}>
          <code>{source.importLine}</code>
          <CopyButton text={source.importLine} label="import をコピー" />
        </div>
      )}
      <div>
        <DemoCodeContext value={source?.rows ?? null}>
          {Demo ? (
            <Demo />
          ) : (
            <Panel>
              <Stack>
                <Skeleton width="20%" />
                <Skeleton width="45%" />
                <Skeleton shape="block" height="14rem" />
              </Stack>
            </Panel>
          )}
        </DemoCodeContext>
      </div>
      {rules.length > 0 && (
        <DocSection title="使い分けと決まり">
          <ul>
            {rules.map((rule) => (
              <li key={rule}>
                <LinkedText text={rule} />
              </li>
            ))}
          </ul>
        </DocSection>
      )}
      {props.length > 0 && (
        <DocSection title="Props">
          {props.map((item) => (
            <PropsTable key={item.component} props={item} />
          ))}
        </DocSection>
      )}
    </div>
  );
}
