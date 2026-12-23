/** デモとサンプルに出てくる架空の担当者。画像は持たず、Avatar が名前の 1 文字目を出す */
import type { Tone } from "@uumee/um-love-ui";

export type PersonId = "sato" | "suzuki" | "tanaka" | "takahashi";

export const PEOPLE: Record<PersonId, { id: PersonId; name: string; tone: Tone; role: string }> = {
  sato: { id: "sato", name: "佐藤", tone: "violet", role: "受付" },
  suzuki: { id: "suzuki", name: "鈴木", tone: "sky", role: "営業" },
  tanaka: { id: "tanaka", name: "田中", tone: "amber", role: "開発" },
  takahashi: { id: "takahashi", name: "高橋", tone: "emerald", role: "経理" },
};
