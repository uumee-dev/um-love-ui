import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { StatusTone } from "../../lib/tone";

const ICONS = { success: CircleCheck, warning: TriangleAlert, danger: CircleAlert, info: Info };

/** 状態の印。Notice と toast で同じものを使います */
export function StatusIcon({ tone }: { tone: StatusTone }) {
  const Icon = ICONS[tone];
  return <Icon aria-hidden data-tone={tone} className="size-5 shrink-0 text-tone-ink" />;
}
