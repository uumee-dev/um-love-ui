/** 端からこの幅に入ると、送り始める */
const ZONE = 48;
/** いちばん端（か、その外）で、1 コマに送る量 */
const SPEED = 16;

/** ドラッグ中の位置が start〜end の端に近いとき、送る量（負は start の側）。端に近いほど速い */
export function edgeSpeed(position: number, start: number, end: number): number {
  const zone = Math.min(ZONE, (end - start) / 4);
  if (zone <= 0) return 0;
  const before = start + zone - position;
  const after = position - (end - zone);
  if (before > 0) return -Math.ceil((Math.min(before, zone) / zone) * SPEED);
  if (after > 0) return Math.ceil((Math.min(after, zone) / zone) * SPEED);
  return 0;
}
