import type { ReactNode } from "react";

/** 選ぶもの 1 つ。Select・Combobox・RadioGroup・CheckboxGroup・ToggleGroup・ChipGroup が、同じ形で受け取ります */
export interface Option<Value extends string = string> {
  /** この選択肢の値。value と onValueChange でやり取りします */
  value: Value;
  /** 選択肢の名前 */
  label: string;
  /** 名前の下に出す説明 */
  description?: string;
  /** 名前の左に出すアイコンや画像 */
  icon?: ReactNode;
  /** 名前の右に出す補足（件数・時刻など） */
  meta?: ReactNode;
  /** 同じ文字のものを、その見出しの下にまとめます */
  group?: string;
  disabled?: boolean;
}

/** group ごとに分けます。出てきた順を保ちます */
export function groupOptions<T extends { group?: string }>(options: readonly T[]): { value: string; items: T[] }[] {
  const groups: { value: string; items: T[] }[] = [];
  for (const option of options) {
    const name = option.group ?? "";
    const found = groups.find((group) => group.value === name);
    if (found) found.items.push(option);
    else groups.push({ value: name, items: [option] });
  }
  return groups;
}
