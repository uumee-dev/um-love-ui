import {
  ApprovalCard,
  type ApprovalDecision,
  Avatar,
  Badge,
  Calendar,
  Composer,
  MediaCard,
  Message,
  Meter,
  Panel,
  RadioGroup,
  type Task,
  TaskList,
  TextDiff,
  toast,
} from "@uumee/um-love-ui";
import { FileText, Package } from "lucide-react";
import { useState } from "react";
import { PEOPLE } from "../art/people";
import { PHOTOS } from "../art/photos";
import styles from "./HomePage.module.css";

const TODAY = "2026-12-23";
const MARKS = { "2026-12-04": 2, "2026-12-10": 3, "2026-12-16": 1, "2026-12-21": 4, "2026-12-23": 12, "2026-12-26": 5 };

function BookingCalendar() {
  const [date, setDate] = useState<string | null>(TODAY);
  const count = date ? (Object.entries(MARKS).find(([day]) => day === date)?.[1] ?? 0) : 0;
  return (
    <Panel title="予約" action={<Badge tone={count > 0 ? "primary" : undefined}>{count} 件</Badge>}>
      <div className={styles.center}>
        <Calendar value={date} onValueChange={setDate} marks={MARKS} unit="件" />
      </div>
    </Panel>
  );
}

const PLANS = { basic: 10, team: 50, company: 200 };

function PlanChoice() {
  const [plan, setPlan] = useState<keyof typeof PLANS>("team");
  const [preview, setPreview] = useState<keyof typeof PLANS | null>(null);
  return (
    <Panel title="プラン">
      <Meter label="使っている容量" value={8} max={PLANS[preview ?? plan]} format={(v, m) => `${v} / ${m} GB`} />
      <RadioGroup
        aria-label="プラン"
        value={plan}
        onValueChange={setPlan}
        onPreviewChange={setPreview}
        options={[
          { value: "basic", label: "基本", effects: [{ label: "容量", value: "10 GB" }] },
          { value: "team", label: "チーム", effects: [{ label: "容量", value: "50 GB" }] },
          { value: "company", label: "全社", effects: [{ label: "容量", value: "200 GB" }] },
        ]}
      />
    </Panel>
  );
}

function PublishApproval() {
  const [decision, setDecision] = useState<ApprovalDecision | null>(null);
  return (
    <ApprovalCard
      title="料金の案内を公開する"
      actions={[
        { value: "back", label: "差し戻す", doneLabel: "差し戻しました", tone: "warning" },
        { value: "publish", label: "公開する", doneLabel: "公開しました", tone: "success", primary: true },
      ]}
      decision={decision}
      onDecide={(value, comment) => setDecision({ value, comment })}
    >
      <TextDiff title="料金の案内" before="月額 1,000 円です。" after="月額 1,200 円です。" />
    </ApprovalCard>
  );
}

function Conversation() {
  const [text, setText] = useState("");
  const [sent, setSent] = useState<string[]>([]);
  return (
    <Panel title="やり取り">
      <Message
        variant="bubble"
        author={PEOPLE.takahashi.name}
        time="10:12"
        avatar={<Avatar name={PEOPLE.takahashi.name} tone={PEOPLE.takahashi.tone} size="sm" />}
      >
        撮影スペースは、何時から使えますか。
      </Message>
      <Message variant="bubble" align="end" tone="primary">
        13 時から空いています。
      </Message>
      {sent.map((line, index) => (
        // oxlint-disable-next-line react/no-array-index-key -- 後ろに足すだけで、並びは変わらない
        <Message key={index} variant="bubble" align="end" tone="primary">
          {line}
        </Message>
      ))}
      <Composer
        value={text}
        onValueChange={setText}
        placeholder="返信を書く"
        onSubmit={(value) => {
          setSent([...sent, value]);
          setText("");
        }}
      />
    </Panel>
  );
}

const TASKS: Task[] = [
  {
    id: "invoice",
    label: "請求書を書き出し",
    status: "running",
    percent: 64,
    icon: <FileText />,
    detail: "32 / 50 件",
  },
  { id: "stock", label: "在庫の表を取り込み", status: "failed", icon: <Package />, detail: "容量が足りません" },
  { id: "backup", label: "バックアップ", status: "done", detail: "1,248 件" },
];

function Jobs() {
  const [tasks, setTasks] = useState(TASKS);
  return (
    <TaskList
      tasks={tasks}
      onCancel={(id) => setTasks(tasks.filter((task) => task.id !== id))}
      onRetry={(id) =>
        setTasks(tasks.map((task) => (task.id === id ? { ...task, status: "queued", detail: undefined } : task)))
      }
    />
  );
}

/** 部品の並び。雰囲気が伝わる程度でよいので、薄れる手前で見える数だけを置く。実際に動く */
export function HomeBoard() {
  return (
    <div className={styles.place}>
      <div className={styles.board}>
        <div>
          <BookingCalendar />
          <PlanChoice />
        </div>
        <div>
          <PublishApproval />
          <Conversation />
        </div>
        <div>
          <MediaCard
            title="撮影スペース"
            src={PHOTOS.lake}
            tone="sky"
            tags={<Badge onImage>空きあり</Badge>}
            description="13:00 から 18:00 まで使えます"
            onOpen={() => toast.info("撮影スペースを開きます")}
          />
          <Jobs />
        </div>
      </div>
    </div>
  );
}
