import type { ReactNode } from "react";

interface DividerProps {
  /** 線の中央に出す名前や日付（横の線のとき） */
  children?: ReactNode;
  /** vertical は、Toolbar などの横の並びを区切る短い縦の線です */
  orientation?: "horizontal" | "vertical";
}

/** まとまりを分ける線です。children を渡すと、線の中央に名前や日付を出します */
export function Divider({ children, orientation = "horizontal" }: DividerProps) {
  if (orientation === "vertical")
    return <span role="separator" aria-orientation="vertical" className="mx-1 h-5 w-px shrink-0 bg-control-line" />;
  if (!children) return <div role="separator" className="beam w-full" />;
  // 名前のある線は、名前の側がいちばん明るい
  return (
    <div role="separator" className="flex w-full items-center gap-3 text-muted-foreground text-xs">
      <span className="h-px flex-1 bg-linear-to-l from-(--edge-light) to-border" />
      <span className="inline-flex items-center gap-1.5 [&_svg]:size-3.5">{children}</span>
      <span className="h-px flex-1 bg-linear-to-r from-(--edge-light) to-border" />
    </div>
  );
}
