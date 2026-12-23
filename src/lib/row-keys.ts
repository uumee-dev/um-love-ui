/** 行の key の並びを、行の数にそろえます。足りない分は next から振り、余りは末尾から外します */
export function fitKeys(keys: readonly number[], length: number, next: number) {
  const fitted = keys.slice(0, length);
  while (fitted.length < length) fitted.push(next++);
  return { keys: fitted, next };
}
