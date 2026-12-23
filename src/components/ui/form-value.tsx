import type { FocusEvent } from "react";

interface FormValueProps {
  name?: string;
  /** 送る値。2 つ以上なら、同じ名前で順に入る */
  values: readonly string[];
  required?: boolean;
  disabled?: boolean;
}

/**
 * input を持たない入力の値を、<form> に渡す見えない欄。公開しません。
 * type="hidden" は required が効かないので、文字の欄を見えなくして置く
 */
export function FormValue({ name, values, required = false, disabled }: FormValueProps) {
  if (!name && !required) return null;
  // ブラウザが「入力してください」を出すときにここへ移るフォーカスを、同じまとまりの操作へ渡す
  const redirect = (event: FocusEvent<HTMLInputElement>) =>
    event.currentTarget.parentElement?.querySelector<HTMLElement>("button:not(:disabled), [tabindex='0']")?.focus();
  return (values.length === 0 && required ? [""] : values).map((value, index) => (
    <input
      // 値は重なることがある（開始と終了が同じ日）ので、順番を key にする
      // oxlint-disable-next-line react/no-array-index-key
      key={index}
      name={name}
      value={value}
      required={required}
      disabled={disabled}
      onChange={() => {}}
      onFocus={redirect}
      tabIndex={-1}
      aria-hidden
      className="pointer-events-none absolute bottom-0 left-4 size-px opacity-0"
    />
  ));
}
