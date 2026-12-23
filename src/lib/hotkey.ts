export interface KeyPress {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

/** "mod+shift+s" の形の指定に当てはまるか。mod は Ctrl か ⌘。指定していない修飾キーを押していたら当てはまらない */
export function matchesHotkey(press: KeyPress, keys: string) {
  const parts = keys.toLowerCase().split("+");
  const key = parts.at(-1);
  const has = (name: string) => parts.slice(0, -1).includes(name);
  return (
    press.key.toLowerCase() === key &&
    (press.ctrlKey || press.metaKey) === has("mod") &&
    press.shiftKey === has("shift") &&
    press.altKey === has("alt")
  );
}
