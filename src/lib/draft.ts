/** 編集中の下書き。base は、編集を始めたとき（または取り込んだとき）の保存されている文 */
export interface Draft {
  base: string;
  text: string;
}

/** 保存されている文が外から変わったときの下書き。触っていなければ新しい文に差し替え、書きかけは残します */
export function followValue(draft: Draft, value: string): Draft {
  if (draft.base === value) return draft;
  if (draft.text === draft.base || draft.text === value) return { base: value, text: value };
  return draft;
}
