import { Hand } from "lucide-react";
import { type ReactNode, useState } from "react";
import type { StatusTone } from "../../lib/tone";
import { useMessages } from "../../locale/use-messages";
import { Badge } from "./badge";
import { Button } from "./button";
import { Notice } from "./notice";
import { Textarea } from "./textarea";

export interface ApprovalAction {
  /** 操作を見分ける値。onDecide と decision でやり取りします */
  value: string;
  /** ボタンの名前。する事を書きます（「公開する」「差し戻す」） */
  label: string;
  /** 決めた後に出す名前（「公開しました」「差し戻しました」） */
  doneLabel: string;
  /** 決めた後の印の色 */
  tone?: StatusTone;
  /** いちばん進める操作。塗りのボタンにします。1 つだけ指定します */
  primary?: boolean;
  /** 元に戻せない操作 */
  danger?: boolean;
  /** 理由や条件を書かせます。required は、書くまで決められません */
  comment?: "optional" | "required";
  /** comment の欄の名前（「差し戻す理由」「公開の条件」）。省くと、ボタンの名前と commentLabel を並べます */
  commentLabel?: string;
  /** 選べない理由。渡すと無効になり、理由を出します */
  disabledReason?: string;
}

export interface ApprovalDecision {
  /** 選んだ操作の value */
  value: string;
  /** 添えた理由や条件 */
  comment?: string;
  /** 決めた人 */
  by?: string;
  /** 決めた日時 */
  at?: ReactNode;
}

interface ApprovalCardProps {
  /** 何を決めるか（「返金の申請」「料金表の公開」など） */
  title: string;
  /** なぜ確かめるか */
  description?: ReactNode;
  /** 申請した人や日時 */
  meta?: ReactNode;
  /** 決めると変わること。TextDiff・DescriptionList・対象の一覧を置きます */
  children?: ReactNode;
  /** 選べる操作。左から順に並びます */
  actions: readonly ApprovalAction[];
  /** 決めた結果。渡すと操作を閉じて、結果を記録として出します */
  decision?: ApprovalDecision | null;
  /** 操作を決めたときに呼びます。Promise を返すと、終わるまで処理中にします */
  onDecide: (value: string, comment: string) => void | Promise<unknown>;
  /** 決める前の状態の名前 */
  pendingLabel?: string;
  /** 理由や条件を書く欄の名前 */
  commentLabel?: string;
  /** ボタンの文（cancel） */
  labels?: { cancel?: string };
}

/** 進める前に、人が確かめて決める面です。何が変わるかを読んでから決め、決めた結果も記録として残ります */
export function ApprovalCard({
  title,
  description,
  meta,
  children,
  actions,
  decision,
  onDecide,
  pendingLabel = useMessages().approvalCard.pending,
  commentLabel = useMessages().approvalCard.comment,
  labels,
}: ApprovalCardProps) {
  const words = useMessages();
  const text = { cancel: words.cancel, ...labels };
  const [asking, setAsking] = useState<ApprovalAction | null>(null);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const chosen = actions.find((action) => action.value === decision?.value);
  const close = () => {
    setFailure(null);
    setAsking(null);
    setComment("");
  };
  const decide = async (value: string, text: string) => {
    const result = onDecide(value, text);
    if (!(result instanceof Promise)) return close();
    setFailure(null);
    setBusy(value);
    try {
      await result;
      close();
    } catch (error) {
      setFailure(error instanceof Error && error.message ? error.message : words.tryAgain);
    } finally {
      setBusy(null);
    }
  };
  const reasons = actions.filter((action) => action.disabledReason);
  return (
    <section aria-label={title} data-tone="warning" className="surface w-full overflow-hidden">
      <div className="flex flex-wrap items-start gap-3 border-b bg-head px-4 py-3 last:border-b-0">
        {!decision && <Hand aria-hidden className="mt-0.5 size-5 shrink-0 text-tone-ink" />}
        <div className="min-w-0 flex-1 basis-48 wrap-anywhere">
          <h3 className="font-bold text-sm leading-6">{title}</h3>
          {description && <p className="text-muted-foreground text-sm">{description}</p>}
          {meta && <p className="text-muted-foreground text-xs">{meta}</p>}
        </div>
        {decision ? (
          <Badge tone={chosen?.tone ?? "neutral"}>{chosen?.doneLabel ?? decision.value}</Badge>
        ) : (
          <Badge tone="warning">{pendingLabel}</Badge>
        )}
      </div>
      {children && <div className="p-4">{children}</div>}
      {decision && (decision.comment || decision.by || decision.at) && (
        <div className="px-4 py-3 text-sm not-nth-2:border-t">
          {(decision.by || decision.at) && (
            <p className="flex flex-wrap gap-x-2 text-muted-foreground text-xs">
              {decision.by && <span>{decision.by}</span>}
              {decision.at && <span className="tabular-nums">{decision.at}</span>}
            </p>
          )}
          {decision.comment && <p className="whitespace-pre-line wrap-anywhere">{decision.comment}</p>}
        </div>
      )}
      {!decision && (
        <div className="flex flex-col gap-3 px-4 py-3 not-nth-2:border-t">
          {failure && (
            <Notice tone="danger" title={words.failed}>
              {failure}
            </Notice>
          )}
          {asking ? (
            <>
              <Textarea
                label={asking.commentLabel ?? words.approvalCard.commentOf(asking.label, commentLabel)}
                optional={asking.comment === "optional"}
                value={comment}
                onValueChange={setComment}
                autoFocus
              />
              <div className="flex flex-wrap justify-end gap-2">
                <Button disabled={busy !== null} onClick={close}>
                  {text.cancel}
                </Button>
                <Button
                  variant="solid"
                  danger={asking.danger}
                  loading={busy === asking.value}
                  disabled={asking.comment === "required" && comment.trim() === ""}
                  onClick={() => void decide(asking.value, comment.trim())}
                >
                  {asking.label}
                </Button>
              </div>
            </>
          ) : (
            <>
              {reasons.map((action) => (
                <p key={action.value} className="text-muted-foreground text-xs">
                  {words.approvalCard.disabled(action.label, action.disabledReason ?? "")}
                </p>
              ))}
              <div className="flex flex-wrap justify-end gap-2">
                {actions.map((action) => (
                  <Button
                    key={action.value}
                    variant={action.primary ? "solid" : undefined}
                    danger={action.danger}
                    loading={busy === action.value}
                    disabled={action.disabledReason !== undefined || busy !== null}
                    onClick={() => {
                      setFailure(null);
                      if (action.comment) setAsking(action);
                      else void decide(action.value, "");
                    }}
                  >
                    {action.label}
                  </Button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
