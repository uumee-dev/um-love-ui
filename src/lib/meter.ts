/** low は少ないほど良い量（使った容量・回数）、high は多いほど良い量（電池・在庫・提出の数） */
export type MeterGood = "low" | "high";

interface MeterRule {
  max: number;
  good: MeterGood;
  warnAt?: number;
  warnBelow?: number;
}

/** 量の状態。over・full は上限を超えた・達した、empty はなくなった、warn は注意 */
export type MeterState = "over" | "full" | "empty" | "warn" | "normal";

export function meterState(amount: number, { max, good, warnAt, warnBelow }: MeterRule): MeterState {
  if (good === "low" && amount > max) return "over";
  if (amount >= max) return "full";
  if (warnBelow !== undefined && amount <= 0) return "empty";
  if (warnBelow !== undefined && amount <= warnBelow) return "warn";
  if (warnAt !== undefined && amount >= warnAt) return "warn";
  return "normal";
}
