/** 離れる前の確認に使う、保存していない入力 1 件ぶん */
export interface LeaveEntry {
  dirty: boolean;
  /** 保存の操作。false を返すか失敗すると、移動を取りやめる */
  onSave?: () => unknown;
  onDiscard?: () => void;
  /** いまは保存できない理由 */
  blockedReason?: string;
  /** ダイアログに出す名前 */
  label?: string;
}

export const dirtyOf = (entries: Iterable<LeaveEntry>) => [...entries].filter((entry) => entry.dirty);

/** 「保存して移動」を出せるか。保存の操作がない入力が混じるときは出さない */
export const canSaveAll = (entries: readonly LeaveEntry[]) => entries.every((entry) => entry.onSave);

/** 順に保存する。false か失敗が出たら、残りは保存せずに false */
export async function saveAll(entries: readonly LeaveEntry[]): Promise<boolean> {
  for (const entry of entries) {
    if (entry.blockedReason || !entry.onSave) return false;
    try {
      if ((await entry.onSave()) === false) return false;
    } catch {
      return false;
    }
  }
  return true;
}
