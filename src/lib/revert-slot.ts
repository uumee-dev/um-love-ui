import { createContext, type ReactNode, useContext, useId, useLayoutEffect } from "react";

/**
 * ChangeMark の「元に戻す」を置く場所。名前の行（PanelRow・Field）が 1 つだけなら、その名前の横に置く。
 * ChangeMark が自分で中身の横に置くと、変えた瞬間に入力の幅が変わるため
 */
export const RevertSlotContext = createContext<{
  /** 名前の行があることを伝える。戻り値で取り消す */
  claim: (id: string) => () => void;
  /** 「元に戻す」を置く行。行がないときと、2 つ以上あるときは null */
  owner: string | null;
  /** 「元に戻す」。変えていない間は null */
  button: (name?: string) => ReactNode;
} | null>(null);

/** 名前の行に置く「元に戻す」。ChangeMark の外では undefined、中では変えていない間も空の場所を返す */
export function useRevertSlot(label: ReactNode): { place: ReactNode } | undefined {
  const slot = useContext(RevertSlotContext);
  const id = useId();
  const claim = slot?.claim;
  useLayoutEffect(() => claim?.(id), [claim, id]);
  return slot ? { place: slot.owner === id && slot.button(typeof label === "string" ? label : undefined) } : undefined;
}
