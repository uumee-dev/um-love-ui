import { createContext, use, useCallback, useState } from "react";

/** 名前のある欄を、囲んでいる Form に知らせます。返した関数で外れます */
export type JoinForm = (place: Element, show: (problem: string | undefined) => void) => () => void;

export const FormContext = createContext<JoinForm | null>(null);

/**
 * 囲んでいる Form が見つけた、この欄の足りない理由。返した ref を、名前と文を持ついちばん外の要素に付けます。
 * 欄は、これを error と同じ形で出す（入力との結び付きと赤い縁が、どちらも同じになる）。公開しません
 */
export function useFormProblem<T extends Element>() {
  const join = use(FormContext);
  const [problem, setProblem] = useState<string>();
  const ref = useCallback((place: T | null) => (place && join ? join(place, setProblem) : undefined), [join]);
  return [ref, problem] as const;
}
