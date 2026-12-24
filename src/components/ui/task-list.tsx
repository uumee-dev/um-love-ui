import { cn } from "cn";
import { Check, ChevronRight, CircleSlash, Clock, RotateCw, X } from "lucide-react";
import { type ReactNode, useState } from "react";
import type { StatusTone, Tone } from "../../lib/tone";
import { useMessages } from "../../locale/use-messages";
import { Badge } from "./badge";
import { Empty } from "./empty";
import { IconButton } from "./icon-button";
import { Spinner } from "./spinner";

type TaskStatus = "queued" | "running" | "done" | "failed" | "canceled";

const TONES: Record<TaskStatus, Tone | StatusTone> = {
  queued: "neutral",
  running: "primary",
  done: "success",
  failed: "danger",
  canceled: "neutral",
};

export interface TaskStep {
  /** 経過の中で重ならない id */
  id: string;
  /** した事（「形式を確かめる」など） */
  label: ReactNode;
  /** この手順の状態 */
  status: "waiting" | "running" | "done" | "failed" | "skipped";
  /** 結果や、失敗した理由 */
  detail?: ReactNode;
  /** 開ける先（結果のファイル・ページ） */
  href?: string;
}

const STEP_MARKS = {
  waiting: <Clock className="size-4" />,
  running: <Spinner label="" />,
  done: <Check data-tone="success" className="size-4 text-tone-ink" />,
  failed: <X data-tone="danger" className="size-4 text-tone-ink" />,
  skipped: <CircleSlash className="size-4" />,
};

export interface Task {
  /** 処理を見分ける id */
  id: string;
  /** 処理の名前 */
  label: string;
  /** 待機中・処理中・完了・失敗・中止のどれか */
  status: TaskStatus;
  /** 進み具合（0〜100）。分からないときは省くと、輪が回ります */
  percent?: number;
  /** 種類のアイコン */
  icon?: ReactNode;
  /** 量や残り時間（「4 / 6 件、あと 40 秒」など） */
  detail?: ReactNode;
  /** した事の経過。渡すと、行の下で開けます */
  steps?: readonly TaskStep[];
  /** 経過を開いた状態で出します */
  defaultOpen?: boolean;
  /** この処理だけの状態の呼び方（「学習中 3 / 10」「取り消し中」など）。省くと、statusLabels の呼び方と割合を出します */
  statusLabel?: string;
  /** 名前をクリックして開けるか。省くと、完了した処理だけが開けます（途中の結果を見せるときは true） */
  openable?: boolean;
  /** 取り消せるか。false にすると、取り消すボタンを出しません */
  cancelable?: boolean;
  /** 取り消しを受け付けて、止まるのを待っている間か。ボタンを無効にします */
  canceling?: boolean;
}

interface TaskListProps {
  /** 並べる処理 */
  tasks: readonly Task[];
  /** 待機中と処理中の行に、取り消すボタンを出します */
  onCancel?: (id: string) => void;
  /** 取り消すボタンの名前（「生成をやめる」など） */
  cancelLabel?: string;
  /** 失敗した行と中止した行に、やり直すボタンを出します */
  onRetry?: (id: string) => void;
  /** 名前をクリックしたときの動き。完了した行と、openable の行で開けます */
  onOpen?: (id: string) => void;
  /** 状態の呼び方（取り込みなら { running: "取り込み中" } など） */
  statusLabels?: Partial<Record<TaskStatus, string>>;
  /** 何の一覧か（読み上げ用） */
  label?: string;
  /** 処理がないときに出すもの */
  empty?: ReactNode;
}

const RADIUS = 14;
const LENGTH = 2 * Math.PI * RADIUS;

function Ring({ task }: { task: Task }) {
  const isUnknown = task.status === "running" && task.percent === undefined;
  const ratio = task.status === "done" ? 1 : task.status === "running" ? (task.percent ?? 25) / 100 : 0;
  return (
    <span
      aria-hidden
      data-tone={TONES[task.status]}
      className="relative flex size-9 shrink-0 items-center justify-center text-tone-ink"
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        strokeWidth="2.5"
        className={isUnknown ? "absolute inset-0 animate-spin" : "absolute inset-0 -rotate-90"}
      >
        <circle cx="16" cy="16" r={RADIUS} className="stroke-hover-2" />
        <circle
          cx="16"
          cy="16"
          r={RADIUS}
          strokeLinecap="round"
          strokeDasharray={LENGTH}
          strokeDashoffset={LENGTH * (1 - ratio)}
          className="stroke-tone transition-[stroke-dashoffset] duration-(--duration-slow)"
          opacity={ratio === 0 ? 0 : 1}
        />
      </svg>
      <span className="[&_svg]:size-4">
        {task.status === "done" ? (
          <Check />
        ) : task.status === "failed" ? (
          <X />
        ) : task.status === "canceled" ? (
          <CircleSlash />
        ) : (
          task.icon
        )}
      </span>
    </span>
  );
}

function Steps({ steps }: { steps: readonly TaskStep[] }) {
  const words = useMessages();
  return (
    <ol className="flex w-full flex-col pt-2">
      {steps.map((step) => (
        // 印の下の線が、次の行へ続く
        <li key={step.id} className="group/step relative flex gap-3 pb-3 text-sm last:pb-1">
          <span aria-hidden className="absolute top-5 bottom-0 left-2 w-px bg-border group-last/step:hidden" />
          <span
            role="img"
            aria-label={words.taskList.step[step.status]}
            className="flex size-4 h-5 shrink-0 items-center text-muted-foreground"
          >
            {STEP_MARKS[step.status]}
          </span>
          <span className="min-w-0 flex-1 leading-5 wrap-anywhere">
            {step.href ? (
              <a
                href={step.href}
                target="_blank"
                rel="noreferrer"
                className="focus-ring rounded-sm underline decoration-border underline-offset-4 hover:decoration-current"
              >
                {step.label}
              </a>
            ) : (
              <span>{step.label}</span>
            )}
            {step.detail && <span className="block text-muted-foreground text-xs leading-relaxed">{step.detail}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

function TaskRow({
  task,
  labels,
  onCancel,
  cancelLabel,
  onRetry,
  onOpen,
}: { task: Task; labels: Record<TaskStatus, string> } & Pick<
  TaskListProps,
  "onCancel" | "cancelLabel" | "onRetry" | "onOpen"
>) {
  const words = useMessages();
  const [isOpen, setIsOpen] = useState(task.defaultOpen ?? false);
  const isActive = task.status === "queued" || task.status === "running";
  const failed = task.steps?.filter((step) => step.status === "failed").length ?? 0;
  const badge = (
    <Badge tone={TONES[task.status]}>
      {task.statusLabel ??
        `${labels[task.status]}${task.status === "running" && task.percent !== undefined ? ` ${Math.round(task.percent)}%` : ""}`}
    </Badge>
  );
  const name = <span className="block font-bold text-sm wrap-anywhere">{task.label}</span>;
  return (
    <li className="border-b py-2.5 last:border-b-0">
      <div className="flex min-h-10 items-center gap-3">
        <Ring task={task} />
        <span className="min-w-0 flex-1">
          {(task.openable ?? task.status === "done") && onOpen ? (
            <button
              type="button"
              onClick={() => onOpen(task.id)}
              className="focus-ring rounded-sm text-left underline decoration-border underline-offset-4 hover:decoration-current"
            >
              {name}
            </button>
          ) : (
            name
          )}
          {task.detail && <span className="block text-muted-foreground text-xs tabular-nums">{task.detail}</span>}
          {/* 狭い所では状態を名前の下に置く。横に置くと、名前が細く折れる */}
          <span className="flex pt-1 @md:hidden">{badge}</span>
          {task.steps && task.steps.length > 0 && (
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setIsOpen(!isOpen)}
              className="focus-ring -mx-1.5 mt-0.5 flex min-h-7 items-center gap-1.5 rounded-md px-1.5 text-muted-foreground text-xs tabular-nums hover:bg-hover"
            >
              {words.taskList.steps(task.steps.length)}
              {failed > 0 && (
                <span data-tone="danger" className="text-tone-ink">
                  {words.taskList.failures(failed)}
                </span>
              )}
              <ChevronRight
                aria-hidden
                className={cn("size-4 transition-[rotate] duration-(--duration-base)", isOpen && "rotate-90")}
              />
            </button>
          )}
        </span>
        <span className="hidden shrink-0 @md:flex">{badge}</span>
        {isActive && onCancel && task.cancelable !== false && (
          <IconButton
            label={cancelLabel ?? words.taskList.cancel}
            icon={<X />}
            size="sm"
            disabled={task.canceling}
            onClick={() => onCancel(task.id)}
          />
        )}
        {(task.status === "failed" || task.status === "canceled") && onRetry && (
          <IconButton label={words.retry} icon={<RotateCw />} size="sm" onClick={() => onRetry(task.id)} />
        )}
      </div>
      {isOpen && task.steps && (
        <div className="pl-12">
          <Steps steps={task.steps} />
        </div>
      )}
    </li>
  );
}

const TRACE_MARKS = {
  running: <Spinner label="" />,
  done: <Check data-tone="success" className="text-tone-ink" />,
  failed: <X data-tone="danger" className="text-tone-ink" />,
};

interface TaskTraceProps {
  /** いましている事か、終わった結果（「資料を読んでいます」「3 件を書き換えました」など） */
  label: ReactNode;
  /** 処理中・完了・失敗のどれか。処理中は輪が回ります */
  status: "running" | "done" | "failed";
  /** した事の経過。渡すと、名前をクリックして開けます */
  steps?: readonly TaskStep[];
  /** 経過を開いた状態で出します */
  defaultOpen?: boolean;
}

/** 1 つの処理が、いま何をしているかと、した事の経過です。返事や結果の上に、枠を付けずに置きます */
export function TaskTrace({ label, status, steps = [], defaultOpen = false }: TaskTraceProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const head = (
    <>
      <span className="flex h-5 shrink-0 items-center text-muted-foreground [&_svg]:size-4">{TRACE_MARKS[status]}</span>
      <span
        role="status"
        data-tone={status === "failed" ? "danger" : undefined}
        className={cn("min-w-0 wrap-anywhere leading-5", status === "failed" && "text-tone-ink")}
      >
        {label}
      </span>
    </>
  );
  const row = "flex min-h-8 max-w-full items-start gap-2 py-1.5 text-left font-bold text-sm";
  if (steps.length === 0) return <div className={row}>{head}</div>;
  return (
    <div className="flex w-full flex-col items-start">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(row, "focus-ring -mx-1.5 rounded-md px-1.5 hover:bg-hover pointer-coarse:min-h-11")}
      >
        {head}
        <ChevronRight
          aria-hidden
          className={cn(
            "my-0.5 size-4 shrink-0 text-muted-foreground transition-[rotate] duration-(--duration-base)",
            isOpen && "rotate-90",
          )}
        />
      </button>
      {isOpen && <Steps steps={steps} />}
    </div>
  );
}

/** 時間のかかる処理の一覧です。どれが動いていて、あとどれくらいかと、した事の経過を、行ごとに見せます */
export function TaskList({
  tasks,
  onCancel,
  cancelLabel,
  onRetry,
  onOpen,
  statusLabels,
  label = useMessages().taskList.label,
  empty = <Empty title={useMessages().taskList.empty} />,
}: TaskListProps) {
  const words = useMessages();
  if (tasks.length === 0) return <div className="surface w-full">{empty}</div>;
  const labels = { ...words.taskList.status, ...statusLabels };
  return (
    <ul aria-label={label} className="surface @container flex w-full flex-col px-4">
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          labels={labels}
          onCancel={onCancel}
          cancelLabel={cancelLabel}
          onRetry={onRetry}
          onOpen={onOpen}
        />
      ))}
    </ul>
  );
}
