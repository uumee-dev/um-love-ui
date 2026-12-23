/** 数え方。単数と複数で形が変わる言語では、両方を渡します（{ one: "file", other: "files" }） */
export type Unit = string | { one: string; other: string };

/** count に合う形の単位 */
export const unitFor = (unit: Unit, count: number): string =>
  typeof unit === "string" ? unit : count === 1 ? unit.one : unit.other;
