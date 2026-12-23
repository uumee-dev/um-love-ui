import { cn } from "cn";

const SHAPES = {
  // 1 行分の高さを取り、棒はその中の字の太さだけにする。置いた所の字の大きさに合うので、届いた字と入れ替わっても動かない
  text: "h-[0.75em] rounded-sm",
  block: "rounded-lg",
  circle: "rounded-full",
};

interface SkeletonProps {
  /** 出てくるものの形。文字・画像やカード・丸い画像 */
  shape?: keyof typeof SHAPES;
  /** 幅（"40%"・"12rem" など） */
  width?: string;
  /** 形の高さ。文字では渡しません（置いた所の 1 行分になります） */
  height?: string;
}

/** 読み込み中に、出てくるものの形を見せます。実物と同じ大きさにすると、届いたときに画面が動きません。すぐに終わる読み込みでは出ません */
export function Skeleton({ shape = "text", width, height }: SkeletonProps) {
  const isLine = shape === "text" && height === undefined;
  return (
    <span
      aria-hidden
      style={{ width, height, marginBlock: isLine ? "calc((1lh - 0.75em) / 2)" : undefined }}
      className={cn("skeleton block w-full shrink-0", SHAPES[shape])}
    />
  );
}
