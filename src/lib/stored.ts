const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * 保存した文字を値に戻します。壊れていたり型が変わっていたりしたら既定の値にします。
 * オブジェクトは既定の値に重ねるので、後から足した項目も欠けません
 */
export function restore<T>(text: string | null, initial: T): T {
  if (text === null) return initial;
  try {
    const value: unknown = JSON.parse(text);
    if (isRecord(initial)) return isRecord(value) ? ({ ...initial, ...value } as T) : initial;
    if (Array.isArray(initial)) return Array.isArray(value) ? (value as T) : initial;
    if (initial === null) return value as T;
    return typeof value === typeof initial ? (value as T) : initial;
  } catch {
    return initial;
  }
}
