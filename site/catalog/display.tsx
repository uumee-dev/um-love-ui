import {
  Avatar,
  AvatarGroup,
  Badge,
  BarList,
  Button,
  CardGrid,
  DescriptionList,
  Disclosure,
  Divider,
  Empty,
  IconButton,
  InlineEdit,
  Kbd,
  Meter,
  Notice,
  Progress,
  ScrollArea,
  Skeleton,
  Spinner,
  Stack,
  Stat,
  Switch,
  StatGroup,
  Steps,
  Timeline,
  type TimelineItem,
  toast,
  type Task,
  Tabs,
  TaskList,
  TaskTrace,
  Text,
  TONES,
  LoadState,
  ClosableTabs,
  ToggleGroup,
  Textarea,
  BadgeList,
  ReorderList,
} from "@uumee/um-love-ui";
import {
  ArrowLeftRight,
  Clock,
  Folder,
  Pencil,
  Trash2,
  Upload,
  UserRound,
  Users,
  Package,
  FileText,
  X,
  Film,
  Music,
} from "lucide-react";
import { useState } from "react";
import { PEOPLE } from "../art/people";
import { PHOTOS } from "../art/photos";
import { DemoRow } from "./Demo";
import type { DemoMap } from "./types";

const WIDTH = { width: "22rem", maxWidth: "100%" };

function BadgeDemo() {
  return (
    <>
      <DemoRow label="分類" note="tone の 6 色から、分類ごとに決めます。">
        <Badge>下書き</Badge>
        <Badge tone="amber">備品</Badge>
        <Badge tone="violet">消耗品</Badge>
        <Badge tone="sky" icon={<UserRound />}>
          1 人
        </Badge>
      </DemoRow>
      <DemoRow label="状態" note="色だけでなく、必ず文字でも伝えます。">
        <Badge tone="success">完了</Badge>
        <Badge tone="warning">確認待ち</Badge>
        <Badge tone="danger">失敗</Badge>
        <Badge tone="info">お知らせ</Badge>
      </DemoRow>
      <DemoRow label="画像の上" note="onImage を付けると、後ろの絵が明るくても読めます。">
        <div
          style={{
            padding: "1.5rem",
            borderRadius: "var(--radius)",
            background: `url("${PHOTOS.coast}") center/cover`,
          }}
        >
          <Badge tone="amber" onImage>
            おすすめ
          </Badge>
        </div>
      </DemoRow>
    </>
  );
}

function TabsDemo() {
  return (
    <DemoRow label="中身の切り替え" column>
      <Tabs
        label="予約の情報"
        items={[
          {
            value: "guest",
            label: "利用者",
            icon: <UserRound />,
            content: "4 人で使います。代表者は田中さんです。",
          },
          {
            value: "items",
            label: "備品",
            icon: <Package />,
            count: 2,
            content: "プロジェクターと延長コードを借ります。",
          },
          { value: "memo", label: "メモ", icon: <FileText />, content: "メモはまだありません。" },
        ]}
      />
    </DemoRow>
  );
}

const YEARS = Array.from({ length: 12 }, (_, index) => ({
  value: String(2026 - index),
  label: `${2026 - index} 年度`,
  count: 120 - index * 7,
  content: `${2026 - index} 年度の決算の書類です。`,
}));

function ManyTabsDemo() {
  return (
    <DemoRow
      label="タブが多いとき"
      note="入りきらないときは、いまの名前のボタンから選びます。横には送りません。"
      column
    >
      <div style={{ maxWidth: "24rem" }}>
        <Tabs label="会計の年度" items={YEARS} defaultValue="2019" />
      </div>
    </DemoRow>
  );
}

function TabsPage() {
  return (
    <>
      <TabsDemo />
      <FilterTabsDemo />
      <ManyTabsDemo />
      <VerticalTabsDemo />
      <FillTabsDemo />
    </>
  );
}

function DescriptionListDemo() {
  const details = [
    { label: "予約番号", value: "R-20261220-0412", copy: "R-20261220-0412" },
    { label: "利用日時", value: "2026 年 12 月 26 日 14:00" },
    {
      label: "部屋",
      value: "会議室 A",
      action: <IconButton label="部屋を変更" icon={<Pencil />} size="sm" onClick={() => toast.info("変更します")} />,
    },
    { label: "要望", value: "" },
    {
      label: "確認用のリンク",
      value: "https://rooms.example.com/r/9f2c4b7e1a3d5f608192a4c6e8b0d2f4",
      copy: "https://rooms.example.com/r/9f2c4b7e1a3d5f608192a4c6e8b0d2f4",
    },
  ];
  return (
    <>
      <DemoRow label="1 列" onPanel note="狭い場所では、名前の下に値を置きます。" column>
        <DescriptionList items={details} />
      </DemoRow>
      <DemoRow label="複数の列" onPanel note="columns は上限です。wide の項目は、1 行すべてを使います。" column>
        <DescriptionList
          columns={3}
          items={[
            { label: "定員", value: "8 人" },
            { label: "広さ", value: "24 平方メートル" },
            { label: "階", value: "3 階" },
            { label: "内線", value: null },
            { label: "管理", value: "総務部" },
            { label: "今月の利用", value: "18 回" },
            { label: "メモ", value: "窓側の照明が切れかけています。次の点検で交換します。", wide: true },
          ]}
        />
      </DemoRow>
    </>
  );
}

function StatDemo() {
  return (
    <>
      <DemoRow label="前回との差" note="better で、増えると良いか減ると良いかを決めます。" column>
        <StatGroup>
          <Stat label="売上" value={1248} unit="万円" previous={980} previousLabel="先月" better="up" />
          <Stat label="返品" value={3} unit="点" previous={12} previousLabel="先月" better="down" />
          <Stat label="出荷までの時間" value={48} unit="時間" previous={41} previousLabel="前回" better="down" />
          <Stat label="従業員" value={6} unit="人" previous={6} previousLabel="先月" />
        </StatGroup>
      </DemoRow>
      <DemoRow
        label="目標と上限"
        note="goal は届くと達成、limit は超えると注意になります。better が down の目標は、以下で達成です。"
        column
      >
        <StatGroup min={13}>
          <Stat label="今月の予約" value={320} unit="件" goal={500} />
          <Stat label="欠品" value={2} unit="点" goal={5} better="down" goalLabel="許容" />
          <Stat label="経費" value={84} unit="万円" limit={100} limitLabel="予算" />
          <Stat label="残業" value={23} unit="時間" limit={20} />
        </StatGroup>
      </DemoRow>
      <DemoRow label="推移を添える" note="まだ値がないときは、null を渡します。" column>
        <StatGroup>
          <Stat
            label="来館者"
            value={412}
            unit="人"
            previous={366}
            better="up"
            trend={[220, 260, 240, 310, 366, 412]}
          />
          <Stat label="貸し出し中" value={18} unit="台" trend={[40, 31, 35, 22, 24, 18]} />
          <Stat label="満足度" value={null} note="まだ計測していません" />
        </StatGroup>
      </DemoRow>
    </>
  );
}

const USAGE = [
  { id: "labor", label: "人件費", value: 426 },
  { id: "rent", label: "家賃", value: 312 },
  { id: "buy", label: "仕入れ", value: 189 },
  { id: "ads", label: "広告", value: 41 },
  { id: "travel", label: "交通費", value: 24 },
  { id: "other", label: "どの科目にも分けていない、振り替える前の一時的な支払い", value: 18 },
  { id: "fee", label: "手数料", value: 9 },
];

function BarListDemo() {
  const [current, setCurrent] = useState("labor");
  return (
    <>
      <DemoRow label="上位だけを出す" onPanel note="limit を超えた分は「ほか N 件」にまとめます。" column>
        <BarList
          label="科目ごとの支出"
          items={USAGE.map((item) => ({ ...item, icon: <Folder /> }))}
          format={(value) => `${value} 万円`}
          limit={4}
          current={current}
          onOpen={setCurrent}
        />
      </DemoRow>
      <DemoRow
        label="割合を比べる"
        onPanel
        note="割合は max を 100 にします。行に render を渡すと、リンクになります。"
        column
      >
        <BarList
          label="担当ごとの割合"
          max={100}
          format={(value) => `${value}%`}
          items={[
            // oxlint-disable-next-line jsx-a11y/anchor-has-content -- 中身は、表と BarList が入れる
            { id: "a", label: "佐藤", value: 46, tone: "violet", render: <a href="#sato" /> },
            { id: "b", label: "鈴木", value: 31, tone: "sky" },
            { id: "c", label: "田中", value: 23, tone: "amber" },
          ]}
        />
      </DemoRow>
      <DemoRow label="増減を比べる" onPanel note="負の値は、0 の位置から左へ伸びます。" column>
        <BarList
          label="前の月との差"
          format={(value) => `${value > 0 ? "+" : ""}${value} 万円`}
          items={[
            { id: "sales", label: "店頭", value: 64 },
            { id: "web", label: "通信販売", value: 28 },
            { id: "event", label: "催事", value: -35 },
          ]}
        />
      </DemoRow>
      <DemoRow label="項目がないとき" onPanel column>
        <BarList label="科目ごとの支出" items={[]} />
      </DemoRow>
    </>
  );
}

const STEPS = [
  { id: "date", label: "日時を選ぶ", description: "12 月 26 日" },
  { id: "room", label: "部屋を選ぶ", description: "会議室 A" },
  { id: "approve", label: "承認を受ける" },
  { id: "done", label: "予約の確定" },
];

function StepsDemo() {
  const [current, setCurrent] = useState(2);
  const [completed, setCompleted] = useState(2);
  return (
    <>
      <DemoRow
        label="進める・戻る"
        onPanel
        note="completed を渡すと、戻って直した後も、先の済んだ手順へ移れます。"
        column
      >
        <Steps label="予約の手順" steps={STEPS} current={current} completed={completed} onSelect={setCurrent} />
        <div>
          <Button
            size="sm"
            disabled={current >= STEPS.length}
            onClick={() => {
              setCurrent(current + 1);
              setCompleted(Math.max(completed, current + 1));
            }}
          >
            次へ進む
          </Button>
        </div>
      </DemoRow>
      <DemoRow label="失敗や差し戻し" onPanel note="状態の呼び方は statusLabels で替えます。" column>
        <Steps label="差し戻された予約" steps={STEPS} current={2} failed statusLabels={{ failed: "差し戻し" }} />
      </DemoRow>
      <DemoRow label="狭い場所" onPanel note="置いた場所が狭いと、縦に並びます。" column>
        <div style={{ maxWidth: "16rem" }}>
          <Steps label="予約の手順（縦）" steps={STEPS} current={1} />
        </div>
      </DemoRow>
    </>
  );
}

const member = (id: "sato" | "suzuki") => ({ name: PEOPLE[id].name, tone: PEOPLE[id].tone });

const HISTORY: TimelineItem[] = [
  {
    id: "1",
    date: "12 月 23 日",
    time: "18:20",
    actor: member("suzuki"),
    title: "点検の記録を 6 件追加しました",
    detail: "3 階の設備",
  },
  { id: "2", date: "12 月 23 日", time: "17:05", actor: member("sato"), title: "担当を変更しました" },
  {
    id: "3",
    date: "12 月 23 日",
    time: "09:00",
    icon: <Upload />,
    tone: "danger",
    title: "遠隔の監視が切れました",
    detail: "通信機の電源を確かめてください。戻ると、自動で再開します。",
  },
  { id: "4", date: "12 月 22 日", time: "21:12", actor: member("sato"), title: "担当者に鈴木さんを追加しました" },
  { id: "5", date: "12 月 22 日", time: "20:48", icon: <Trash2 />, title: "古い部品の廃棄を記録しました" },
  { id: "6", date: "12 月 20 日", time: "16:42", actor: member("suzuki"), title: "点検の表を作りました" },
];

const DELIVERY: TimelineItem[] = [
  {
    id: "1",
    date: "12 月 23 日",
    time: "14:10",
    actor: { name: "配送員" },
    tone: "danger",
    title: "不在のため持ち帰りました",
  },
  { id: "2", date: "12 月 23 日", time: "08:30", icon: <Upload />, title: "配達に出ました" },
  { id: "3", date: "12 月 22 日", time: "19:02", tone: "success", title: "配送センターに着きました" },
];

function TimelineDemo() {
  return (
    <>
      <DemoRow label="日付ごとの履歴" onPanel note="limit を超えた分は「さらに表示」で足します。" column>
        <Timeline label="設備の履歴" items={HISTORY} limit={4} />
      </DemoRow>
      <DemoRow
        label="配送や設備の記録"
        onPanel
        note="人がいない記録は actor を省き、icon と tone で種類を示します。"
        column
      >
        <Timeline label="配送の記録" items={DELIVERY} />
      </DemoRow>
      <DemoRow label="履歴がないとき" onPanel column>
        <Timeline label="新しい設備の記録" items={[]} />
      </DemoRow>
    </>
  );
}

function DisclosureDemo() {
  return (
    <DemoRow label="続きを開く" note="note に今の値を出すと、開かなくても見当が付きます。" column>
      <div>
        <Disclosure title="締め日" note="毎月 25 日" defaultOpen>
          変えると、次の月の集計から反映します。
        </Disclosure>
        <Disclosure title="対象から外す科目" note="4 件">
          ここに書いた科目は、集計に入れません。
        </Disclosure>
        <Disclosure title="くわしい設定" note="変更なし">
          通信の上限など、普段は変えない設定です。
        </Disclosure>
      </div>
    </DemoRow>
  );
}

function DisclosureSmallDemo() {
  return (
    <DemoRow label="低い形" note="sm は、記録や内訳の行のように、続けて並べるときに使います。" column>
      <div>
        <Disclosure size="sm" title="写真の取り込み" note="1.2 秒">
          2026-07.zip から 128 枚を取り込みました。
        </Disclosure>
        <Disclosure size="sm" title="縮小した画像の作成" note="8.4 秒">
          128 枚のうち 3 枚は、元の画像が小さいため、そのまま使います。
        </Disclosure>
      </div>
    </DemoRow>
  );
}

function DisclosurePlainDemo() {
  return (
    <DemoRow label="枠のない形" note="plain は、文や記録の途中に挟みます。" onPanel column>
      <Disclosure variant="plain" title="取り込めなかった写真" note="3 枚">
        元の画像が壊れていました。
      </Disclosure>
    </DemoRow>
  );
}

function DisclosureActionsDemo() {
  const [name, setName] = useState("春の写真");
  return (
    <DemoRow label="見出しの横の操作" note="名前を変える欄は heading に、ほかの操作は actions に置きます。" column>
      <div>
        <Disclosure
          title="受け取る人"
          description="完了したときに、メールで知らせます"
          actions={<IconButton label="受け取る人を外す" icon={<Trash2 />} size="sm" />}
        >
          佐藤さんと鈴木さんです。
        </Disclosure>
        <Disclosure
          title={name}
          heading={<InlineEdit label="まとまりの名前" value={name} onSave={setName} />}
          note="12 枚"
        >
          名前を変えても、開いたままです。
        </Disclosure>
      </div>
    </DemoRow>
  );
}

function DisclosurePage() {
  return (
    <>
      <DisclosureDemo />
      <DisclosureSmallDemo />
      <DisclosurePlainDemo />
      <DisclosureActionsDemo />
    </>
  );
}

function BothScrollDemo() {
  return (
    <DemoRow label="縦と横に送る" onPanel note="both は、折り返さない記録や、列の多い表に使います。" column>
      <ScrollArea maxHeight="8rem" orientation="both" label="通信の記録">
        <pre style={{ margin: 0 }}>
          {Array.from(
            { length: 12 },
            (_, index) =>
              `12:0${index % 10} GET /files/${index + 1}?fields=name,size,owner,updated,tags,place,memo,thumbnail,history,members`,
          ).join("\n")}
        </pre>
      </ScrollArea>
    </DemoRow>
  );
}

function ScrollAreaDemo() {
  return (
    <DemoRow label="高さを決めて流す" onPanel note="続きがある端は、中身が薄れます。" column>
      <ScrollArea maxHeight="10rem" label="記録">
        {Array.from({ length: 14 }, (_, index) => (
          <p key={`line-${index + 1}`} style={{ paddingBlock: "0.25rem" }}>
            {index + 1} 行目の記録
          </p>
        ))}
      </ScrollArea>
    </DemoRow>
  );
}

function DividerDemo() {
  return (
    <DemoRow label="分ける" onPanel note="children を渡すと、日付などの区切りを示せます。" column>
      <Text>前のまとまり</Text>
      <Divider />
      <Text>次のまとまり</Text>
      <Divider>
        <Clock />
        12 月 23 日
      </Divider>
    </DemoRow>
  );
}

function NoticeDemo() {
  const [isShown, setIsShown] = useState(true);
  return (
    <DemoRow label="種類" note="何が起きていて、どうすればよいかを書きます。" column>
      <Notice tone="danger" title="送信できませんでした" action={<Button size="sm">接続を確かめる</Button>}>
        サーバーにつながりません。入力した内容はこの端末に残っています。
      </Notice>
      <Notice tone="warning" title="予算の残りが少なくなっています">
        あと 8 万円です。大きな支払いは、翌月に回せるか確かめてください。
      </Notice>
      {isShown && (
        <Notice title="担当者が 1 人増えました" onClose={() => setIsShown(false)}>
          鈴木さんが、この帳簿を見られるようになりました。
        </Notice>
      )}
      <Notice tone="success" title="引っ越しが終わりました">
        児童 612 人と 18 学級を読み込みました。
      </Notice>
    </DemoRow>
  );
}

function EmptyDemo() {
  return (
    <>
      <DemoRow label="まだ何もないとき" note="次にすることを 1 つだけ置きます。" column>
        <Empty
          icon={<Users />}
          title="担当者がまだいません"
          description="追加すると、点検を分担できます。"
          action={<Button>担当者を追加</Button>}
        />
      </DemoRow>
      <DemoRow label="当てはまらないとき" note="「まだない」とは文を分け、戻り方を置きます。" column>
        <Empty
          title="「天文」に当てはまる備品がありません"
          description="名前と分類で検索しています。"
          action={<Button size="sm">絞り込みを解除</Button>}
        />
      </DemoRow>
    </>
  );
}

function ProgressDemo() {
  const [count, setCount] = useState(2);
  return (
    <>
      <DemoRow label="終わりのある処理" onPanel note="あとどれくらいかを、note に書きます。">
        <div style={WIDTH}>
          <Progress label="名簿を書き出し中" value={count} max={6} note={`${count} / 6 件`} />
        </div>
        <Button size="sm" onClick={() => setCount((now) => (now >= 6 ? 0 : now + 1))}>
          進める
        </Button>
        <div style={WIDTH}>
          <Progress label="帳簿を確認中" value={null} note="残り時間は不明" />
        </div>
      </DemoRow>
      <DemoRow label="棒だけ" onPanel note="一覧の行など、隣に名前があるときは barOnly にします。">
        <div style={WIDTH}>
          <Progress barOnly label="写真を読み込み中" tone="sky" value={count} max={6} note={`${count} / 6 枚`} />
        </div>
      </DemoRow>
      <DemoRow label="上限のある量" column onPanel note="Meter は、next に決めた後の量を渡すと、差を重ねて見せます。">
        <div style={WIDTH}>
          <Meter
            label="今月の予約"
            value={31}
            max={50}
            next={43}
            warnAt={40}
            format={(value, max) => `${value} / ${max} 件`}
          />
        </div>
        <div style={WIDTH}>
          <Meter label="倉庫の使用量" value={9.8} max={9.8} format={(value, max) => `${value} / ${max} 棚`} />
        </div>
        <div style={WIDTH}>
          <Meter
            label="入荷した後の使用量"
            value={9.1}
            max={9.8}
            next={10.2}
            format={(value, max) => `${value.toFixed(1)} / ${max} 棚`}
            formatAmount={(amount) => `${amount.toFixed(1)} 棚`}
          />
        </div>
      </DemoRow>
      <DemoRow
        label="多いほど良い量"
        column
        onPanel
        note='good="high" は、満杯を赤にしません。少ない側は warnBelow で注意します。'
      >
        <div style={WIDTH}>
          <Meter label="端末の電池" value={100} max={100} good="high" warnBelow={20} format={(value) => `${value}%`} />
        </div>
        <div style={WIDTH}>
          <Meter
            label="コピー用紙の在庫"
            value={3}
            max={50}
            good="high"
            warnBelow={10}
            format={(value) => `${value} 冊`}
          />
        </div>
        <div style={WIDTH}>
          <Meter label="提出した人" value={12} max={12} good="high" format={(value, max) => `${value} / ${max} 人`} />
        </div>
      </DemoRow>
    </>
  );
}

const TASKS: Task[] = [
  {
    id: "1",
    label: "12 月の請求書を書き出し",
    status: "running",
    percent: 64,
    icon: <FileText />,
    detail: "32 / 50 件、あと 40 秒ほど",
  },
  { id: "2", label: "名簿を変換", status: "running", icon: <UserRound /> },
  { id: "3", label: "重複を検索", status: "queued", icon: <Package /> },
  { id: "4", label: "在庫の表を書き出し", status: "failed", detail: "容量が足りません" },
  { id: "5", label: "バックアップ", status: "done", detail: "1,248 件、3 分 12 秒" },
];

const IMPORTS: Task[] = [
  {
    id: "orders",
    label: "注文の CSV を取り込む",
    status: "done",
    detail: "1,190 件を登録、14 件は不一致",
    defaultOpen: true,
    steps: [
      { id: "read", label: "形式を確かめる", status: "done" },
      { id: "match", label: "商品の台帳と照合する", status: "done", detail: "14 件の商品コードがありません" },
      { id: "notify", label: "担当に知らせる", status: "failed", detail: "宛先が設定されていません" },
      { id: "report", label: "不一致の一覧", status: "done", href: "#" },
    ],
  },
  { id: "stock", label: "在庫の表を取り込む", status: "canceled", detail: "312 行中 120 行で中止" },
];

function ImportTasksDemo() {
  const [tasks, setTasks] = useState(IMPORTS);
  return (
    <DemoRow label="した事の経過" note="steps を渡すと、行の下で開けます。" column>
      <TaskList
        label="取り込み"
        statusLabels={{ done: "取り込み済み" }}
        tasks={tasks}
        onRetry={(id) =>
          setTasks(tasks.map((task) => (task.id === id ? { ...task, status: "queued", detail: undefined } : task)))
        }
      />
    </DemoRow>
  );
}

function TaskListDemo() {
  const [tasks, setTasks] = useState(TASKS);
  return (
    <DemoRow label="処理の待ち行列" note="percent が分からないときは、輪が回ります。" column>
      <TaskList
        tasks={tasks}
        onCancel={(id) => setTasks(tasks.filter((task) => task.id !== id))}
        onRetry={(id) =>
          setTasks(tasks.map((task) => (task.id === id ? { ...task, status: "queued", detail: undefined } : task)))
        }
        onOpen={(id) => toast.info(`${tasks.find((task) => task.id === id)?.label}を開きます`)}
      />
    </DemoRow>
  );
}

const RENDERS: Task[] = [
  {
    id: "cover",
    label: "表紙の動画",
    status: "running",
    percent: 38,
    statusLabel: "38%",
    icon: <Film />,
    detail: "12 / 32 コマ",
    openable: true,
  },
  {
    id: "sound",
    label: "館内放送の音声",
    status: "running",
    statusLabel: "取り消し中",
    icon: <Music />,
    canceling: true,
  },
  { id: "index", label: "索引の更新", status: "running", icon: <Package />, cancelable: false },
];

function RenderTasksDemo() {
  const [tasks, setTasks] = useState(RENDERS);
  return (
    <DemoRow
      label="行ごとの違い"
      note="openable で途中の結果を開き、cancelable と canceling で取り消せるかを決めます。"
      column
    >
      <TaskList
        label="書き出し"
        cancelLabel="書き出しをやめる"
        tasks={tasks}
        onCancel={(id) => setTasks(tasks.map((task) => (task.id === id ? { ...task, canceling: true } : task)))}
        onOpen={(id) => toast.info(`${tasks.find((task) => task.id === id)?.label}の途中を開きます`)}
      />
    </DemoRow>
  );
}

function TaskTraceDemo() {
  return (
    <DemoRow label="1 つの処理の経過" note="TaskTrace は、枠を付けずに、返事や結果の上に置きます。" column>
      <TaskTrace label="在庫の表を読んでいます" status="running" />
      <TaskTrace
        label="3 件の発注をまとめました"
        status="done"
        defaultOpen
        steps={[
          { id: "read", label: "在庫の表を読む", status: "done", detail: "1,248 行" },
          { id: "price", label: "仕入れ先の価格の一覧", status: "done", href: "#" },
          { id: "mail", label: "仕入れ先に確かめる", status: "failed", detail: "返事がありません" },
        ]}
      />
      <TaskTrace label="まとめられませんでした" status="failed" />
    </DemoRow>
  );
}

function TaskListPage() {
  return (
    <>
      <TaskListDemo />
      <ImportTasksDemo />
      <RenderTasksDemo />
      <TaskTraceDemo />
    </>
  );
}

function AvatarDemo() {
  return (
    <>
      <DemoRow label="大きさと動作中" note="active を指定すると、縁が光ります。">
        <Avatar name="佐藤" tone="violet" size="sm" />
        <Avatar name="佐藤" tone="violet" />
        <Avatar name="佐藤" tone="violet" size="lg" active />
        <Avatar name="佐藤" tone="violet" size="xl" />
      </DemoRow>
      <DemoRow label="画像がないとき" note="色は 6 つです。toneAt(順番) で割り当てられます。">
        {TONES.map((tone, index) => (
          <Avatar key={tone} name={"あいうえおか"[index]} tone={tone} />
        ))}
      </DemoRow>
      <DemoRow label="いっぱいに敷く" note='shape="cover" は、カードの表紙のように、置いた枠を埋めます。'>
        {[PHOTOS.coast, undefined].map((src) => (
          <div
            key={src ?? "none"}
            style={{ width: "6rem", aspectRatio: "2 / 3", overflow: "hidden", borderRadius: "var(--radius)" }}
          >
            <Avatar shape="cover" name="佐藤" tone="violet" src={src} />
          </div>
        ))}
      </DemoRow>
      <DemoRow label="重ねて並べる">
        <AvatarGroup items={Object.values(PEOPLE).map((member) => ({ ...member }))} max={3} size="md" />
      </DemoRow>
    </>
  );
}

function SkeletonDemo() {
  const [isLoading, setIsLoading] = useState(true);
  return (
    <DemoRow
      label="読み込み中の形"
      onPanel
      note="出てくるものと同じ大きさにします。切り替えても、まわりが動きません。"
      column
    >
      <Switch label="読み込み中" checked={isLoading} onCheckedChange={setIsLoading} />
      <CardGrid min={15}>
        {Object.values(PEOPLE)
          .slice(0, 3)
          .map((person, index) => (
            <Stack key={person.id} gap="sm">
              {isLoading ? (
                <Skeleton shape="block" height="8rem" />
              ) : (
                <img
                  src={Object.values(PHOTOS)[index]}
                  alt=""
                  style={{ width: "100%", height: "8rem", objectFit: "cover", borderRadius: "var(--radius-lg)" }}
                />
              )}
              <Stack direction="row" gap="sm">
                {isLoading ? (
                  <Skeleton shape="circle" width="2.5rem" height="2.5rem" />
                ) : (
                  <Avatar name={person.name} tone={person.tone} size="md" />
                )}
                <div style={{ flex: 1 }}>
                  <Text as="div" size="sm" bold>
                    {isLoading ? <Skeleton width="40%" /> : person.name}
                  </Text>
                  <Text as="div" size="xs" color="muted">
                    {isLoading ? <Skeleton width="65%" /> : `${person.role}が撮影`}
                  </Text>
                </div>
              </Stack>
            </Stack>
          ))}
      </CardGrid>
    </DemoRow>
  );
}

function SpinnerDemo() {
  return (
    <DemoRow label="短い待ち">
      <Spinner />
      <Spinner size="md" />
      <Spinner size="lg" />
    </DemoRow>
  );
}

function LoadStateDemo() {
  const [state, setState] = useState("ready");
  return (
    <DemoRow label="4 つの状態" onPanel note="読み直しの間は、前の中身を残します。" column>
      <Stack>
        <ToggleGroup
          aria-label="状態"
          value={state}
          onValueChange={setState}
          options={[
            { value: "loading", label: "読み込み中" },
            { value: "error", label: "失敗" },
            { value: "empty", label: "0 件" },
            { value: "ready", label: "中身" },
            { value: "refreshing", label: "読み直し" },
          ]}
        />
        <LoadState
          loading={state === "loading" || state === "refreshing"}
          error={state === "error" ? "サーバーにつながりません。" : undefined}
          onRetry={() => setState("ready")}
          isEmpty={state === "loading" || state === "empty"}
          empty={
            <Empty
              title="ファイルはまだありません"
              action={<Button onClick={() => setState("ready")}>追加する</Button>}
            />
          }
        >
          <Stack>
            <Text>見積書.pdf</Text>
            <Text>議事録.txt</Text>
          </Stack>
        </LoadState>
      </Stack>
    </DemoRow>
  );
}

const FILES = [
  { id: "mail", label: "確認メール.txt", body: "ご注文ありがとうございます。" },
  { id: "config", label: "設定.json", body: '{ "limit": 10, }' },
  { id: "long", label: "年末年始の営業についてのお知らせ（下書き）.txt", body: "12 月 29 日から休みます。" },
];

function ClosableTabsDemo() {
  const [files, setFiles] = useState(FILES);
  const [texts, setTexts] = useState<Record<string, string>>({});
  return (
    <DemoRow
      label="開いて閉じる"
      note="点は未保存、数はエラーの件数です。最初のタブは fixed で、閉じられません。"
      column
    >
      <ClosableTabs
        onClose={(id) => setFiles((now) => now.filter((file) => file.id !== id))}
        onAdd={() =>
          setFiles((now) => {
            const id = `new-${Date.now()}`;
            return [...now, { id, label: "無題.txt", body: "" }];
          })
        }
        addLabel="新しい文書"
        empty={<Empty title="開いている文書はありません" />}
        label="開いている文書"
        items={files.map((file) => ({
          id: file.id,
          label: file.label,
          fixed: file.id === "mail",
          dirty: texts[file.id] !== undefined && texts[file.id] !== file.body,
          errors: file.id === "config" ? 1 : 0,
          content: (
            <Textarea
              label="本文"
              mono
              value={texts[file.id] ?? file.body}
              onValueChange={(next) => setTexts((now) => ({ ...now, [file.id]: next }))}
            />
          ),
        }))}
      />
    </DemoRow>
  );
}

function BadgeActionDemo() {
  const [tag, setTag] = useState<string | null>(null);
  const items = ["国語", "算数", "理科", "社会", "音楽", "体育"].map((label) => ({
    label,
    tone: "sky" as const,
    pressed: tag === label,
    onClick: () => setTag(tag === label ? null : label),
  }));
  return (
    <DemoRow label="クリックと省略" note="札をクリックすると絞り込みます。多いときは、後ろを「+N」にまとめます。">
      <BadgeList items={items} />
      <Text color="muted">{tag ? `「${tag}」で絞り込み中` : "絞り込みなし"}</Text>
    </DemoRow>
  );
}

function BadgePage() {
  return (
    <>
      <BadgeDemo />
      <BadgeSizeDemo />
      <BadgeActionDemo />
      <BadgeEditDemo />
      <BadgeFitDemo />
    </>
  );
}

function BadgeSizeDemo() {
  return (
    <DemoRow label="小さい札" note="表の行や見出しの横には sm を使い、hint で補足を足します。">
      <Text bold>12 月の請求書</Text>
      <Badge size="sm" tone="info" hint="はじめから入っている見本です">
        見本
      </Badge>
      <Badge size="sm" tone="warning" count={2}>
        未確認
      </Badge>
    </DemoRow>
  );
}

function BadgeEditDemo() {
  const [tags, setTags] = useState(["風景", "夕方", "海辺"]);
  return (
    <DemoRow label="札ごとの操作" note="actions は、札の右に続けて出します。">
      {tags.map((tag, index) => (
        <Badge
          key={tag}
          tone="sky"
          wrap
          actions={[
            {
              label: `${tag}を先頭にする`,
              icon: <ArrowLeftRight />,
              onClick: () => setTags([tag, ...tags.filter((_, at) => at !== index)]),
            },
            { label: `${tag}を外す`, icon: <X />, onClick: () => setTags(tags.filter((_, at) => at !== index)) },
          ]}
        >
          {tag}
        </Badge>
      ))}
    </DemoRow>
  );
}

function BadgeFitDemo() {
  return (
    <DemoRow label="1 行に収める" note='max="fit" は、置いた幅に入る数だけを出します。' column>
      <div style={{ maxWidth: "16rem" }}>
        <BadgeList
          max="fit"
          items={["風景", "夕方", "海辺", "旅行", "お気に入り", "2026 年"].map((label) => ({
            label,
            onClick: () => toast.info(`${label}で絞り込みます`),
          }))}
        />
      </div>
    </DemoRow>
  );
}

function KbdDemo() {
  return (
    <DemoRow label="ショートカット" note="塗りのボタンの中でも、文字の色に合わせて読めます。">
      <Kbd keys={["Ctrl", "B"]} />
      <Button variant="solid">
        保存 <Kbd keys={["Ctrl", "Enter"]} />
      </Button>
    </DemoRow>
  );
}

function FillTabsDemo() {
  return (
    <DemoRow label="高さの決まった枠" note="fill は中身だけを送り、actions は並びの右に置きます。" column>
      <div style={{ height: "14rem" }}>
        <Tabs
          fill
          keepMounted
          label="書類の情報"
          actions={
            <Button size="sm" icon={<Upload />}>
              追加
            </Button>
          }
          items={[
            {
              value: "history",
              label: "履歴",
              content: (
                <ScrollArea label="履歴">
                  {Array.from({ length: 14 }, (_, index) => (
                    <p key={`history-${index + 1}`} style={{ paddingBlock: "0.25rem" }}>
                      {index + 1} 回目の変更
                    </p>
                  ))}
                </ScrollArea>
              ),
            },
            {
              value: "memo",
              label: "メモ",
              mark: (
                <Badge size="sm" tone="warning">
                  未保存
                </Badge>
              ),
              content: <Textarea aria-label="メモ" defaultValue="書きかけの文は、タブを移っても残ります。" />,
            },
          ]}
        />
      </div>
    </DemoRow>
  );
}

function VerticalTabsDemo() {
  return (
    <DemoRow label="縦に並べる" note="設定のように項目が多い画面で使います。" column>
      <Tabs
        orientation="vertical"
        label="設定"
        items={["全般", "通知", "共有", "保存先", "書き出し"].map((name) => ({
          value: name,
          label: name,
          content: <Text>{name}の設定です。</Text>,
        }))}
      />
    </DemoRow>
  );
}

function HorizontalScrollDemo() {
  return (
    <DemoRow label="横に並べて送る" note="マウスの縦のホイールでも、横に送れます。" column>
      <ScrollArea orientation="horizontal" label="会議室の一覧">
        {Array.from({ length: 16 }, (_, index) => (
          <Button key={`room-${index + 1}`}>会議室 {index + 1}</Button>
        ))}
      </ScrollArea>
    </DemoRow>
  );
}

function ScrollAreaPage() {
  return (
    <>
      <ScrollAreaDemo />
      <HorizontalScrollDemo />
      <TermsScrollDemo />
      <BothScrollDemo />
    </>
  );
}

function ReorderListDemo() {
  const [items, setItems] = useState(["出席の確認", "健康の観察", "今日の予定", "係の連絡"]);
  return (
    <DemoRow label="順番を決める" note="矢印で前後に動かします。外した項目は、通知から戻せます。" column>
      <ReorderList
        label="朝の会の順"
        items={items}
        keyOf={(name) => name}
        nameOf={(name) => name}
        onChange={setItems}
        onRemove={(name) => {
          const before = items;
          setItems(items.filter((item) => item !== name));
          toast.success(`「${name}」を外しました`, { action: { label: "元に戻す", onClick: () => setItems(before) } });
        }}
      />
    </DemoRow>
  );
}

function ReorderUsesDemo() {
  const [columns, setColumns] = useState(["名前", "部署", "入社日"]);
  const [approvers, setApprovers] = useState(["課長", "部長", "経理"]);
  const [tracks, setTracks] = useState(["開店前の放送", "案内の放送", "閉店の音楽"]);
  return (
    <DemoRow label="表の列・承認の順・放送の順" note="外す操作の呼び方は removeLabel で変えます。" column>
      <CardGrid min={16}>
        <ReorderList label="表の列" items={columns} keyOf={String} nameOf={String} onChange={setColumns} />
        <ReorderList
          label="承認の順"
          items={approvers}
          keyOf={String}
          nameOf={String}
          onChange={setApprovers}
          removeLabel="解除"
          emptyText="承認する人がいません"
          onRemove={(name) => setApprovers((now) => now.filter((one) => one !== name))}
        />
        <ReorderList label="放送の順" items={tracks} keyOf={String} nameOf={String} onChange={setTracks} />
      </CardGrid>
    </DemoRow>
  );
}

function ReorderListPage() {
  return (
    <>
      <ReorderListDemo />
      <ReorderUsesDemo />
    </>
  );
}

function FilterTabsDemo() {
  const [value, setValue] = useState("open");
  return (
    <DemoRow label="中身を持たないタブ" note="content を省き、下の一覧は value で出し分けます。" column>
      <Tabs
        label="問い合わせの状態"
        value={value}
        onValueChange={setValue}
        items={[
          { value: "open", label: "未対応", count: 3 },
          { value: "doing", label: "対応中", count: 5 },
          { value: "done", label: "完了", count: 128 },
        ]}
      />
      <Text color="muted">
        {value === "done" ? "完了の一覧です" : value === "doing" ? "対応中の一覧です" : "未対応の一覧です"}
      </Text>
    </DemoRow>
  );
}

function TermsScrollDemo() {
  return (
    <DemoRow label="規約を読む" onPanel note="申し込みの前に読む長い文です。" column>
      <ScrollArea maxHeight="8rem" label="利用規約">
        {["申し込み", "料金", "解約", "個人情報", "禁止すること", "免責", "規約の変更"].map((name, index) => (
          <p key={name} style={{ paddingBlock: "0.25rem" }}>
            第 {index + 1} 条（{name}）。この条では、{name}の扱いを定めます。
          </p>
        ))}
      </ScrollArea>
    </DemoRow>
  );
}

export const demos: DemoMap = {
  avatar: AvatarDemo,
  "task-list": TaskListPage,
  badge: BadgePage,
  kbd: KbdDemo,
  "description-list": DescriptionListDemo,
  stat: StatDemo,
  "bar-list": BarListDemo,
  steps: StepsDemo,
  timeline: TimelineDemo,
  tabs: TabsPage,
  disclosure: DisclosurePage,
  "scroll-area": ScrollAreaPage,
  "reorder-list": ReorderListPage,
  divider: DividerDemo,
  notice: NoticeDemo,
  empty: EmptyDemo,
  progress: ProgressDemo,
  skeleton: SkeletonDemo,
  spinner: SpinnerDemo,
  "load-state": LoadStateDemo,
  "closable-tabs": ClosableTabsDemo,
};
