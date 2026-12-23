/** 目標か上限に対して、いまの値がどこにあるか */
export interface TargetState {
  /** ゲージの端の量 */
  scale: number;
  /** 上限を超えたか */
  isOver: boolean;
  /** 目標を達成したか */
  isReached: boolean;
  /** 目標・上限との差（大きさ） */
  gap: number;
}

/** better が "down" の目標は、目標以下で達成です */
export function targetState(value: number, goal?: number, limit?: number, better?: "up" | "down"): TargetState {
  const target = limit ?? goal ?? 0;
  const isDown = better === "down";
  return {
    // 目標を超えた分も読めるように、端は目標と値の大きい方にする
    scale: limit === undefined ? Math.max(target, value) : target,
    isOver: limit !== undefined && value > limit,
    isReached: limit === undefined && goal !== undefined && (isDown ? value <= goal : value >= goal),
    gap: Math.abs(target - value),
  };
}
