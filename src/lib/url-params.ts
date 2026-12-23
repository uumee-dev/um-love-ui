/** URL に置く値。既定の値と同じものは URL に書きません */
export type UrlValues<Key extends string = string> = Record<Key, string>;

export function readParams<Key extends string>(search: string, defaults: UrlValues<Key>): UrlValues<Key> {
  const params = new URLSearchParams(search);
  const values = { ...defaults };
  for (const key in defaults) values[key] = params.get(key) ?? defaults[key];
  return values;
}

/** 知らないキー（画面の切り替えなど）は残して、書き換えた後の検索文字（? を含む。空なら ""）を返します */
export function writeParams<Key extends string>(
  search: string,
  defaults: UrlValues<Key>,
  values: UrlValues<Key>,
): string {
  const params = new URLSearchParams(search);
  for (const key in defaults) {
    if (values[key] === defaults[key]) params.delete(key);
    else params.set(key, values[key]);
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}
