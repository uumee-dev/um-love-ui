import type { Attachment } from "./data";

/** サンプルの操作の結果の通知。同じ id にして、データを替えるときに閉じる */
export const RESULT_TOAST = "support-result";

export function download({ name, blob }: Attachment) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
