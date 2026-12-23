import { Text } from "@uumee/um-love-ui";
import { version } from "../../package.json";

/** ヘッダーに出す、このサイトが説明しているバージョン。いまは最新だけ。バージョンごとのドキュメントを分けたら、ここを切り替えのメニューにする */
export function Version() {
  return (
    <Text as="span" size="xs" color="muted">
      v{version}
    </Text>
  );
}
