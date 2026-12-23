import { cn } from "cn";
import { useMessages } from "../../locale/use-messages";

const SIZES = { sm: "size-4", md: "size-5", lg: "size-8" };

interface SpinnerProps {
  size?: keyof typeof SIZES;
  /** 何を待っているか（読み上げ用） */
  label?: string;
}

/** 短い待ちの印です。輪の先に灯りが回ります。3 秒を超える処理には、進み具合を出します */
export function Spinner({ size = "sm", label = useMessages().spinner.label }: SpinnerProps) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="2.5"
      className={cn("shrink-0 animate-spin overflow-visible", SIZES[size])}
    >
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" opacity="0.2" />
      <path d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5" stroke="currentColor" strokeLinecap="round" />
      <circle cx="21.5" cy="12" r="2" fill="currentColor" />
    </svg>
  );
}
