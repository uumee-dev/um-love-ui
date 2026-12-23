import { Stack, Text } from "@uumee/um-love-ui";
import styles from "./DocumentSample.module.css";

/** 見出し（##）・箇条書き（-）・段落だけを読む、手順書の仕上がり表示 */
export function Preview({ body }: { body: string }) {
  return (
    <Stack gap="sm">
      {body.split("\n").map((line, index) => {
        // 行の並びは、本文そのもの。並べ替えは起きないので、位置を key にする
        const key = `${index}:${line}`;
        if (line.startsWith("## "))
          return (
            <Text key={key} as="h3" bold>
              {line.slice(3)}
            </Text>
          );
        if (line.startsWith("- "))
          return (
            <div key={key} className={styles.bullet}>
              <Text>{line.slice(2)}</Text>
            </div>
          );
        return line ? <Text key={key}>{line}</Text> : null;
      })}
    </Stack>
  );
}
