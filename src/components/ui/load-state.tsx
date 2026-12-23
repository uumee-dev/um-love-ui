import { RotateCw } from "lucide-react";
import type { ReactNode } from "react";
import { loadPhase } from "../../lib/load-phase";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { Empty } from "./empty";
import { Notice } from "./notice";
import { Skeleton } from "./skeleton";
import { Spinner } from "./spinner";

interface LoadStateProps {
  /** 読み込んでいる間か */
  loading?: boolean;
  /** 読み込みに失敗したときに出すもの。onRetry も渡すときは、何が起きたかの文にします */
  error?: ReactNode;
  /** 渡すと、失敗の表示に「やり直す」を出します */
  onRetry?: () => void;
  /** 出すものが 0 件か */
  isEmpty: boolean;
  /** 0 件のときに出すもの */
  empty?: ReactNode;
  /** 最初の読み込みで出すもの。省くと、文字の形を 3 行出します */
  skeleton?: ReactNode;
  /** 中身があるときに出すもの */
  children: ReactNode;
}

/** 取得する一覧や詳細の、読み込み中・失敗・空・中身を 1 か所で切り替えます。表は DataTable が同じ決まりで切り替えます */
export function LoadState({
  loading = false,
  error,
  onRetry,
  isEmpty,
  empty = <Empty title={useMessages().noData} />,
  skeleton,
  children,
}: LoadStateProps) {
  const words = useMessages();
  const phase = loadPhase({ loading, failed: Boolean(error), isEmpty });
  if (phase === "error") {
    if (!onRetry) return error;
    return (
      <Notice
        tone="danger"
        title={words.loadState.failed}
        action={
          <Button size="sm" icon={<RotateCw />} loading={loading} onClick={onRetry}>
            {words.retry}
          </Button>
        }
      >
        {error}
      </Notice>
    );
  }
  if (phase === "loading") {
    return (
      <div role="status" aria-label={words.loadState.loading} className="flex w-full flex-col gap-3 py-2">
        {skeleton ?? (
          <>
            <Skeleton width="94%" />
            <Skeleton />
            <Skeleton width="60%" />
          </>
        )}
      </div>
    );
  }
  if (phase === "empty") return empty;
  return (
    <div aria-busy={phase === "refreshing" || undefined} className="relative w-full">
      {children}
      {phase === "refreshing" && (
        <span className="surface-float pointer-events-none absolute top-1 right-1 flex rounded-full! p-1.5">
          <Spinner label={words.loadState.reloading} />
        </span>
      )}
    </div>
  );
}
