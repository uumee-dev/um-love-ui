/** 人・機能・分類を見分ける色。値は styles/tokens.css の [data-tone="…"]。neutral は色を付けない */
export const TONES = ["pink", "sky", "amber", "emerald", "violet", "orange"] as const;
export type Tone = (typeof TONES)[number] | "primary" | "neutral";

/** 状態の色。色だけで伝えず、必ず文字かアイコンを添えます */
export type StatusTone = "success" | "warning" | "danger" | "info";

/** 並んだ順番（0 から）に合わせて色を割り当てます。7 番目からは最初の色に戻ります */
export const toneAt = (index: number): Tone => TONES[((index % TONES.length) + TONES.length) % TONES.length];
