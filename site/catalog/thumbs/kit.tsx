/*
 * コンポーネントの図の部品。図は 160 × 100 の中に、コンポーネントの形だけを描く。
 * 文字は書かず、棒（Bar）で表す。色はトークン（kit.module.css）
 */
import type { ReactNode } from "react";
import css from "./kit.module.css";

export type Paint = keyof typeof PAINTS;
const PAINTS = {
  ink: css.ink,
  soft: css.soft,
  faint: css.faint,
  card: css.card,
  field: css.field,
  ground: css.ground,
  primary: css.primary,
  lit: css.lit,
  danger: css.danger,
  dangerLine: css.dangerLine,
  onPrimary: css.onPrimary,
  scrim: css.scrim,
  line: css.line,
  mark: css.mark,
  accent: css.accent,
  dashed: css.dashed,
  onLine: css.onLine,
};

export type Hue = "pink" | "sky" | "amber" | "emerald" | "violet" | "orange";

export const Svg = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 160 100" className={css.svg} aria-hidden="true">
    {children}
  </svg>
);

interface RectProps {
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  p?: Paint;
  /** 分類の色で塗る。wash は薄い塗り */
  hue?: Hue;
  wash?: boolean;
}

export const Rect = ({ x, y, w, h, r = 4, p = "card", hue, wash = false }: RectProps) => (
  <rect
    x={x}
    y={y}
    width={w}
    height={h}
    rx={Math.min(r, h / 2, w / 2)}
    data-tone={hue}
    className={hue ? (wash ? css.wash : css.tone) : PAINTS[p]}
  />
);

/** 文字の代わりの棒 */
export const Bar = ({ x, y, w, p = "soft", h = 4 }: { x: number; y: number; w: number; p?: Paint; h?: number }) => (
  <Rect x={x} y={y} w={w} h={h} p={p} />
);

export const Dot = ({ x, y, r = 3, p = "soft", hue }: { x: number; y: number; r?: number; p?: Paint; hue?: Hue }) => (
  <circle cx={x} cy={y} r={r} data-tone={hue} className={hue ? css.tone : PAINTS[p]} />
);

export const Path = ({ d, p = "line", hue }: { d: string; p?: Paint; hue?: Hue }) => (
  <path d={d} data-tone={hue} className={hue ? css.tone : PAINTS[p]} />
);

/** 上下左右の山形 */
export const Chevron = ({ x, y, to = "down" }: { x: number; y: number; to?: "down" | "up" | "left" | "right" }) => {
  const d = { down: "m-3-1.5 3 3 3-3", up: "m-3 1.5 3-3 3 3", left: "m1.5-3-3 3 3 3", right: "m-1.5-3 3 3-3 3" };
  return <path d={`M${x} ${y}${d[to]}`} className={css.mark} />;
};

export const Cross = ({ x, y, p = "mark" }: { x: number; y: number; p?: Paint }) => (
  <Path d={`M${x - 3} ${y - 3}l6 6m0-6l-6 6`} p={p} />
);

export const Tick = ({ x, y, p = "mark" }: { x: number; y: number; p?: Paint }) => (
  <Path d={`M${x - 3.5} ${y}l2.5 2.5 4.5-5`} p={p} />
);

export const Lens = ({ x, y }: { x: number; y: number }) => (
  <>
    <circle cx={x} cy={y} r={3.5} className={css.mark} />
    <Path d={`M${x + 2.8} ${y + 2.8}l3 3`} p="mark" />
  </>
);

/** 量の溝と塗り。next は決めた後の量 */
export const Gauge = ({
  x,
  y,
  w,
  value,
  next,
  hue,
}: {
  x: number;
  y: number;
  w: number;
  value: number;
  next?: number;
  hue?: Hue;
}) => (
  <>
    <Rect x={x} y={y} w={w} h={5} p="faint" />
    {next !== undefined && <Rect x={x} y={y} w={w * next} h={5} p="soft" />}
    <Rect x={x} y={y} w={w * value} h={5} p="primary" hue={hue} />
  </>
);

/** 画像。空と山と日 */
export const Photo = ({
  x,
  y,
  w,
  h,
  hue = "sky",
  r = 4,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  hue?: Hue;
  r?: number;
}) => (
  <>
    <Rect x={x} y={y} w={w} h={h} r={r} hue={hue} wash />
    <path
      d={`M${x} ${y + h * 0.8}l${w * 0.3}-${h * 0.35} ${w * 0.2} ${h * 0.2} ${w * 0.2}-${h * 0.25} ${w * 0.3} ${h * 0.35}v${h * 0.2 - r}q0 ${r}-${r} ${r}h-${w - 2 * r}q-${r} 0-${r}-${r}z`}
      data-tone={hue}
      className={css.wash}
    />
    <Dot x={x + w * 0.72} y={y + h * 0.28} r={Math.min(w, h) * 0.09} hue={hue} />
  </>
);

/** 人の丸い画像 */
export const Face = ({ x, y, r = 7, hue = "violet" }: { x: number; y: number; r?: number; hue?: Hue }) => (
  <g data-tone={hue}>
    <circle cx={x} cy={y} r={r} className={css.wash} />
    <circle cx={x} cy={y - r * 0.2} r={r * 0.38} className={css.tone} />
    <path d={`M${x - r * 0.65} ${y + r * 0.7}a${r * 0.65} ${r * 0.55} 0 0 1 ${r * 1.3} 0z`} className={css.tone} />
  </g>
);

export const Button = ({
  x,
  y,
  w,
  h = 16,
  kind = "outline",
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  kind?: "solid" | "outline" | "ghost" | "danger";
}) => (
  <>
    {kind !== "ghost" && (
      <Rect x={x} y={y} w={w} h={h} r={5} p={kind === "solid" ? "primary" : kind === "danger" ? "danger" : "field"} />
    )}
    <Bar
      x={x + w * 0.22}
      y={y + h / 2 - 2}
      w={w * 0.56}
      p={kind === "solid" || kind === "danger" ? "onPrimary" : kind === "ghost" ? "soft" : "ink"}
    />
  </>
);

export const Check = ({ x, y, on = false }: { x: number; y: number; on?: boolean }) => (
  <>
    <Rect x={x} y={y} w={11} h={11} r={3} p={on ? "primary" : "field"} />
    {on && <Path d={`M${x + 2.5} ${y + 5.5}l2 2 4-4.5`} p="onLine" />}
  </>
);

export const Radio = ({ x, y, on = false }: { x: number; y: number; on?: boolean }) => (
  <>
    <Dot x={x} y={y} r={5.5} p={on ? "lit" : "field"} />
    {on && <Dot x={x} y={y} r={2.5} p="primary" />}
  </>
);

export const Switch = ({ x, y, on = false }: { x: number; y: number; on?: boolean }) => (
  <>
    <Rect x={x} y={y} w={24} h={13} r={7} p={on ? "primary" : "faint"} />
    <Dot x={x + (on ? 17.5 : 6.5)} y={y + 6.5} r={4.5} p="onPrimary" />
  </>
);
