import {
  addDays,
  addMonths,
  Avatar,
  Button,
  Calendar,
  CardGrid,
  Checkbox,
  CheckboxGroup,
  ChipGroup,
  ColorInput,
  Combobox,
  Toggle,
  DateInput,
  type DateRange,
  DateRangeInput,
  Field,
  Form,
  FormSection,
  IconButton,
  useRowKeys,
  useDebouncedValue,
  RangeSlider,
  FieldLayout,
  FileDropArea,
  FileInput,
  type FileItem,
  DescriptionList,
  InlineEdit,
  Input,
  Meter,
  NumberInput,
  type Option,
  RadioGroup,
  SearchBox,
  SearchInput,
  ToggleGroup,
  Select,
  Slider,
  Stack,
  SuggestInput,
  Switch,
  SwitchCard,
  TagInput,
  CodeBlock,
  Textarea,
  TimeInput,
  toast,
  todayDate,
  EditableText,
} from "@uumee/um-love-ui";
import {
  CloudUpload,
  Copy,
  HardDrive,
  ImagePlus,
  LayoutGrid,
  Link2,
  List,
  MapPin,
  RefreshCw,
  Store,
  Truck,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { PEOPLE, type PersonId } from "../art/people";
import { DemoRow } from "./Demo";
import type { DemoMap } from "./types";

const WIDTH = { width: "20rem", maxWidth: "100%" };

function InputDemo() {
  const [name, setName] = useState("");
  const [urls, setUrls] = useState<readonly string[]>(["https://example.com/a", "https://example.com/b"]);
  const rows = useRowKeys(urls.length);
  return (
    <>
      <DemoRow label="名前・説明・エラー" note="エラーには、何をすれば直るかを書きます。">
        <div style={WIDTH}>
          <Input label="よみがな" description="名簿の並び順に使います。" defaultValue="やまだ はな" optional />
        </div>
        <div style={WIDTH}>
          <Input
            label="名前"
            placeholder="例: 山田 花"
            value={name}
            onValueChange={setName}
            error={name === "" && "名前を入力してください。"}
          />
        </div>
      </DemoRow>
      <DemoRow label="前後に添える" note="start と end に、アイコン・単位・操作を置きます。">
        <div style={WIDTH}>
          <Input aria-label="参考のページ" placeholder="https://" start={<Link2 />} />
        </div>
        <div style={WIDTH}>
          <Input aria-label="貸し出しの日数" defaultValue="14" end="日" />
        </div>
      </DemoRow>
      <DemoRow label="説明と操作" note="help は「?」をクリックすると出ます。action は名前の行の右端です。">
        <div style={WIDTH}>
          <Input
            label="学校のページの URL"
            help="半角の英数字とハイフンが使えます。あとから変えると、古い URL は開けなくなります。"
            action={
              <Button size="sm" variant="ghost">
                自動で作る
              </Button>
            }
            limit={20}
            defaultValue="midori-es"
          />
        </div>
      </DemoRow>
      <DemoRow label="入力の種類" note="type に合わせて、キーボードと入力の補助が変わります。">
        <div style={WIDTH}>
          <Input label="メール" type="email" autoComplete="email" placeholder="name@example.com" />
        </div>
        <div style={WIDTH}>
          <Input label="パスワード" type="password" autoComplete="new-password" defaultValue="um-love-ui-sample" />
        </div>
        <div style={WIDTH}>
          <Input label="共有する URL" type="url" placeholder="https://" />
        </div>
        <div style={WIDTH}>
          <Input label="郵便番号" inputMode="numeric" autoComplete="postal-code" placeholder="1000001" />
        </div>
      </DemoRow>
      <DemoRow label="行を増減する" note="useRowKeys で key を振ると、途中を消しても入力欄がずれません。" column>
        {urls.map((url, index) => (
          <Stack key={rows.keys[index]} direction="row" gap="sm">
            <Input
              aria-label={`参考のページ ${index + 1}`}
              value={url}
              onValueChange={(next) => setUrls(urls.with(index, next))}
            />
            <IconButton
              label={`${index + 1} 行目を消す`}
              icon={<X />}
              onClick={() => {
                rows.remove(index);
                setUrls(urls.toSpliced(index, 1));
              }}
            />
          </Stack>
        ))}
        <div>
          <Button size="sm" onClick={() => setUrls([...urls, ""])}>
            行を追加
          </Button>
        </div>
      </DemoRow>
      <DemoRow label="サイズと状態" note="読み取り専用は字を読めて送れます。無効は薄くなり、送りません。">
        <div style={WIDTH}>
          <Input aria-label="小" size="sm" placeholder="小" />
        </div>
        <div style={WIDTH}>
          <Input label="読み取り専用" defaultValue="出席番号 12" readOnly />
        </div>
        <div style={WIDTH}>
          <Input label="無効" defaultValue="変更できません" disabled />
        </div>
      </DemoRow>
    </>
  );
}

const SCOPES: Option<"team" | "all">[] = [
  { value: "team", label: "同じ部署の人" },
  { value: "all", label: "全員" },
];

function FieldDemo() {
  const [score, setScore] = useState(4);
  return (
    <>
      <DemoRow label="まとめて名前を付ける" note="group を指定すると、中の入力はそれぞれの名前を持ちます。">
        <div style={WIDTH}>
          <Field group label="連絡先" help="どちらか 1 つは入力してください。">
            <Input label="メール" type="email" />
            <Input label="電話番号" type="tel" />
          </Field>
        </div>
      </DemoRow>
      <DemoRow label="2 つの入力をまとめる" note="中の入力には aria-label で名前を付けます。">
        <div style={WIDTH}>
          <Field group label="定員" description="下限に届かない回は、中止になります。">
            <Stack direction="row" gap="sm" wrap>
              <NumberInput aria-label="下限" defaultValue={5} min={1} unit="人" />
              〜
              <NumberInput aria-label="上限" defaultValue={30} min={1} unit="人" />
            </Stack>
          </Field>
        </div>
      </DemoRow>
      <DemoRow
        label="名前を左に置く"
        note="FieldLayout の中では、広い場所で名前と説明が左の列に並びます。inline は、狭いときも入力を名前の右に置きます。"
        column
      >
        <FieldLayout layout="side">
          <Stack gap="lg">
            <Input label="表示名" description="一覧に出す名前です。" defaultValue="第1会議室" />
            <Select label="公開の範囲" options={SCOPES} defaultValue="team" />
            <Textarea label="備考" help="備品の場所や、鍵の受け取り方を書きます。" />
            <Field inline label="予約を受け付ける" description="オフの間は、一覧にだけ出します。">
              <Switch defaultChecked />
            </Field>
          </Stack>
        </FieldLayout>
      </DemoRow>
      <DemoRow label="自作の入力" note="children を関数にすると、名前・説明・エラーを結ぶ属性を受け取れます。">
        <div style={WIDTH}>
          <Field label="満足度" description="5 が、いちばん満足です。">
            {(control) => (
              <div {...control} role="group" style={{ display: "flex", gap: "0.25rem" }}>
                {[1, 2, 3, 4, 5].map((point) => (
                  <Toggle key={point} size="sm" pressed={score === point} onPressedChange={() => setScore(point)}>
                    {point}
                  </Toggle>
                ))}
              </div>
            )}
          </Field>
        </div>
      </DemoRow>
    </>
  );
}

const MEMBERS: Option[] = ["山田 花", "佐藤 翔", "鈴木 葵", "高橋 陸"].map((name) => ({ value: name, label: name }));
const EXTRAS: Option[] = [
  { value: "cable", label: "接続ケーブル" },
  { value: "bag", label: "持ち運び用の袋" },
];

function FormSectionDemo() {
  const [sent, setSent] = useState<string[] | null>(null);
  return (
    <DemoRow
      label="フォームで送る"
      note="足りないまま送ると、その入力の下に理由が出ます。埋まると、まとまりの印が灯ります。"
      column
    >
      <Form
        onReset={() => setSent(null)}
        onSubmit={(data) => {
          setSent(
            [...data].map(([key, value]) => `${key}: ${value instanceof File ? value.name || "（なし）" : value}`),
          );
        }}
      >
        <Stack>
          <div>
            <FormSection title="借りる人" description="問い合わせの連絡先になります。">
              <Select label="借りる部署" name="section" required options={SECTIONS} />
              <Combobox label="担当者" name="owner" required options={MEMBERS} />
              <Input label="利用の目的" name="title" required />
              <SuggestInput label="返す場所" name="return" options={ROOMS} optional />
              <Textarea label="備考" name="note" optional />
            </FormSection>
            <FormSection title="機材" description="在庫が足りないときは、総務から連絡します。">
              <ChipGroup label="機材の種類" name="kind" required options={KINDS} />
              <NumberInput label="台数" name="count" required defaultValue={1} unit="台" />
              <CheckboxGroup label="一緒に借りる物" name="extra" optional options={EXTRAS} />
              <Slider label="音量の上限" name="volume" defaultValue={80} />
              <TagInput label="使う場所" name="room" required options={ROOMS} />
              <ColorInput label="予定表の色" name="color" optional />
            </FormSection>
            <FormSection title="日時と受け取り" description="前の日まで、変更できます。">
              <DateRangeInput label="利用する期間" name="period" required />
              <TimeInput label="受け取る時刻" name="time" optional />
              <DateInput label="申請した日" name="date" defaultValue={TODAY} required />
              <ToggleGroup label="返却の通知" name="when" options={TIMINGS} />
              <RadioGroup label="受け取り方" name="receive" required options={RECEIVE} />
              <Switch label="返却の前日に知らせる" name="remind" defaultChecked />
              <Checkbox label="利用の決まりに同意" name="agree" required />
              <FileInput label="申請書" name="form" accept=".pdf" optional />
            </FormSection>
          </div>
          <Stack direction="row" gap="sm">
            <Button type="submit" variant="solid">
              申し込む
            </Button>
            <Button type="submit" name="as" value="draft" formNoValidate>
              下書きを保存
            </Button>
            <Button type="reset" variant="ghost">
              最初に戻す
            </Button>
          </Stack>
          {sent && <CodeBlock title="FormData">{sent.join("\n")}</CodeBlock>}
        </Stack>
      </Form>
    </DemoRow>
  );
}

const SECTIONS: Option[] = [
  { value: "sales", label: "営業部" },
  { value: "general", label: "総務部" },
];
const ROOMS: Option[] = ["第1会議室", "第2会議室", "研修室", "受付"].map((room) => ({ value: room, label: room }));
const TIMINGS: Option[] = [
  { value: "day", label: "前日" },
  { value: "morning", label: "当日の朝" },
];
const KINDS: Option[] = [
  { value: "projector", label: "プロジェクター" },
  { value: "mic", label: "マイク" },
];
const RECEIVE: Option[] = [
  { value: "desk", label: "総務の窓口" },
  { value: "room", label: "会議室に置いておく" },
];

function TextareaDemo() {
  const [memo, setMemo] = useState("");
  const [sent, setSent] = useState("");
  const [order, setOrder] = useState("[参考1] の配置に合わせて、机を並べ替える。椅子は [参考2] と同じ数にする。");
  const [text, setText] = useState("空調の室外機を点検。異音はなく、フィルターを交換した。");
  return (
    <>
      <DemoRow label="長い文" note="書いた量に合わせて伸びます。" column>
        <Textarea
          label="説明"
          value={text}
          onValueChange={setText}
          footer={`${[...text].length} 文字`}
          description="点検の記録に残ります。"
        />
      </DemoRow>
      <DemoRow label="文字数の上限" note="limit で数を出します。超えても文字は消さず、直すまで送れません。" column>
        <Textarea label="設備の説明" limit={40} defaultValue="3 階の研修室にある、壁掛けのプロジェクターです。" />
      </DemoRow>
      <DemoRow label="キーで保存" note="onCommit と onCancel を渡します。変換中は呼びません。" column>
        <Textarea
          label="作業のメモ"
          value={memo}
          onValueChange={setMemo}
          onCommit={() => {
            setSent(memo);
            setMemo("");
          }}
          onCancel={() => setMemo("")}
        />
        {sent && <p>保存した内容: {sent}</p>}
      </DemoRow>
      <DemoRow label="上に置くものと、目立たせる範囲" note="header と marks を渡します。" column>
        <Textarea
          label="指示"
          header="添付: 平面図"
          value={order}
          onValueChange={setOrder}
          marks={[...order.matchAll(/\[参考\d+\]/g)].map((hit) => ({
            start: hit.index,
            end: hit.index + hit[0].length,
          }))}
        />
      </DemoRow>
      <DemoRow label="等幅の字" note="設定やコードなど、記号の位置を読む文に使います。" column>
        <Textarea label="機器の設定" mono defaultValue={"timeout=30\nretry=3"} />
      </DemoRow>
    </>
  );
}

/** value を渡さない検索欄。name を付けると、普通のフォームで送れます */
function SearchFormDemo() {
  const [sent, setSent] = useState("");
  return (
    <DemoRow label="フォームで検索する" note="value を省くと自分で持ちます。Enter で q が送られます。">
      <form
        style={WIDTH}
        onSubmit={(event) => {
          event.preventDefault();
          setSent(String(new FormData(event.currentTarget).get("q")));
        }}
      >
        <SearchInput name="q" placeholder="生徒の名前を検索" />
      </form>
      <p>送った言葉: {sent || "なし"}</p>
    </DemoRow>
  );
}

function SearchInputDemo() {
  const [query, setQuery] = useState("ノート");
  const settled = useDebouncedValue(query);
  return (
    <DemoRow label="検索" note="useDebouncedValue で、書くのが止まってから検索します。">
      <div style={WIDTH}>
        <SearchInput value={query} onValueChange={setQuery} placeholder="注文した商品を検索" />
      </div>
      <p>検索する言葉: {settled || "なし"}</p>
    </DemoRow>
  );
}

const FOUND: Option[] = [
  { value: "room-1", label: "第1会議室", description: "3 階・12 人まで", group: "部屋" },
  { value: "room-2", label: "第2会議室", description: "3 階・6 人まで", group: "部屋" },
  { value: "file-1", label: "会議室の使い方.pdf", description: "総務のフォルダ", group: "ファイル" },
];

function SearchBoxDemo() {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState("なし");
  return (
    <DemoRow label="欄の下に結果を出す" note="絞り込みはアプリで行い、当てはまるものだけを options に渡します。" column>
      <div style={WIDTH}>
        <SearchBox
          value={query}
          onValueChange={setQuery}
          placeholder="部屋とファイルを検索"
          options={FOUND.filter((option) => option.label.includes(query.trim()))}
          onSelect={(value) => setPicked(FOUND.find((option) => option.value === value)?.label ?? value)}
          onSubmit={(text) => setPicked(`「${text}」のすべての結果`)}
          footer="選ばずに Enter を押すと、すべての結果を開きます。"
        />
      </div>
      <p>開いたもの: {picked}</p>
    </DemoRow>
  );
}

function NumberInputDemo() {
  return (
    <>
      <DemoRow label="数を決める" note="min と max を超える値にはなりません。">
        <NumberInput label="予約の人数" defaultValue={2} min={1} max={8} unit="人" />
        <NumberInput label="注文の数" defaultValue={4} min={1} max={12} unit="個" size="sm" />
      </DemoRow>
      <DemoRow label="書き方を決める" note="format で、桁の区切りや通貨を変えます。">
        <NumberInput label="開校した年" defaultValue={1998} format={{ useGrouping: false }} />
        <NumberInput label="単価" defaultValue={12800} format={{ style: "currency", currency: "JPY" }} />
        <NumberInput label="在庫" placeholder="未入力" optional />
      </DemoRow>
    </>
  );
}

function SliderDemo() {
  const [committed, setCommitted] = useState(40);
  return (
    <>
      <DemoRow label="量を決める" note="format で、値の書き方を決めます。">
        <div style={WIDTH}>
          <Slider label="音量" defaultValue={60} format={(value) => `${value}%`} />
        </div>
        <div style={WIDTH}>
          <Slider
            label="再生の速さ"
            description="標準は 1.0 倍です。"
            defaultValue={1.2}
            min={0.5}
            max={2}
            step={0.1}
            format={(value) => `${value.toFixed(1)} 倍`}
          />
        </div>
      </DemoRow>
      <DemoRow label="数でも書く" note="input で数の欄を、resetValue で既定に戻すボタンを添えます。" column>
        <Slider label="余白" input unit="px" resetValue={24} defaultValue={24} max={96} step={4} />
      </DemoRow>
      <DemoRow label="範囲を決める" note="RangeSlider は、下の端と上の端の 2 つを決めます。" column>
        <RangeSlider label="価格" defaultValue={[2000, 8000]} max={20000} step={500} format={(yen) => `${yen} 円`} />
      </DemoRow>
      <DemoRow label="離したら反映" note="onValueCommit は、離したときに呼びます。hideValue で右の値を省きます。">
        <div style={WIDTH}>
          <Slider label="照明の明るさ" defaultValue={40} hideValue onValueCommit={setCommitted} />
        </div>
        <p>反映した明るさ: {committed}</p>
      </DemoRow>
    </>
  );
}

const TODAY = todayDate();
const WEEKEND = (date: string) => [0, 6].includes(new Date(date).getUTCDay());

function DateInputDemo() {
  const [date, setDate] = useState<string | null>(TODAY);
  return (
    <>
      <DemoRow label="書くか選ぶ" note="12/23 や 20261223 のようにも書けます。">
        <div style={WIDTH}>
          <DateInput label="来店する日" value={date} onValueChange={setDate} />
        </div>
        <div style={WIDTH}>
          <DateInput label="支払いの期限" optional weekStart="monday" />
        </div>
      </DemoRow>
      <DemoRow label="選べる日を絞る" note="選べない理由は、messages で替えられます。">
        <div style={WIDTH}>
          <DateInput
            label="打ち合わせの日"
            description="今日から 2 か月先までの平日です。"
            min={TODAY}
            max={addMonths(TODAY, 2)}
            isUnavailable={WEEKEND}
            messages={{ unavailable: "土日は受け付けていません。" }}
          />
        </div>
      </DemoRow>
      <DemoRow label="ほかの国の書き方" note="locale は、欄の書き方と読み方も変えます。">
        <div style={WIDTH}>
          <DateInput label="入国する日" locale="en-US" defaultValue={TODAY} />
        </div>
      </DemoRow>
      <DemoRow label="状態">
        <div style={WIDTH}>
          <DateInput label="期限" error="期限を入力してください。" />
        </div>
        <div style={WIDTH}>
          <DateInput label="受け付けた日" defaultValue={TODAY} readOnly />
        </div>
        <div style={WIDTH}>
          <DateInput label="取り消した日" disabled />
        </div>
      </DemoRow>
    </>
  );
}

const PRESETS = [
  { label: "今日", range: { start: TODAY, end: TODAY } },
  { label: "過去 7 日", range: { start: addDays(TODAY, -6), end: TODAY } },
  { label: "過去 30 日", range: { start: addDays(TODAY, -29), end: TODAY } },
  { label: "今月", range: { start: `${TODAY.slice(0, 8)}01`, end: TODAY } },
];

const BOOKED = new Set([addDays(TODAY, 4), addDays(TODAY, 5), addDays(TODAY, 12)]);

function DateRangeInputDemo() {
  const [range, setRange] = useState<DateRange | null>({ start: addDays(TODAY, -6), end: TODAY });
  return (
    <>
      <DemoRow label="期間を選ぶ" note="presets に、よく使う期間を渡します。">
        <div style={WIDTH}>
          <DateRangeInput label="勤務を集計する期間" presets={PRESETS} value={range} onValueChange={setRange} />
        </div>
      </DemoRow>
      <DemoRow label="空いている期間だけ" note="nights は泊で数え、予約済みの日もチェックアウトにできます。">
        <div style={WIDTH}>
          <DateRangeInput label="宿泊する期間" nights min={TODAY} isUnavailable={(date) => BOOKED.has(date)} optional />
        </div>
      </DemoRow>
    </>
  );
}

function TimeInputDemo() {
  return (
    <>
      <DemoRow label="時刻を入れる" note="step は一覧の間隔です。間の時刻も書けます。">
        <div style={WIDTH}>
          <TimeInput label="出勤した時刻" defaultValue="08:52" step={15} />
        </div>
        <div style={WIDTH}>
          <TimeInput label="予約する時刻" min="11:00" max="20:00" onlySteps optional />
        </div>
      </DemoRow>
      <DemoRow label="日をまたぐ" note="min を max より後にすると、翌日までの範囲になります。">
        <div style={WIDTH}>
          <TimeInput label="夜勤の休憩" min="22:00" max="05:00" optional />
        </div>
      </DemoRow>
    </>
  );
}

function CalendarDemo() {
  const [date, setDate] = useState<string | null>(TODAY);
  const [month, setMonth] = useState(TODAY.slice(0, 7));
  const marks = { [addDays(TODAY, -2)]: 4, [TODAY]: 12, [addDays(TODAY, 3)]: true, [addDays(TODAY, 9)]: 1 };
  const vacancy = { [addDays(TODAY, 1)]: "満", [addDays(TODAY, 2)]: "残少", [addDays(TODAY, 6)]: "休" };
  return (
    <>
      <DemoRow label="印と件数" note="marks に件数か true を渡します。単位は unit です。">
        <Calendar value={date} onValueChange={setDate} marks={marks} unit="件" />
        <span>{date ? `${marks[date] ?? 0} 件の予約` : "日を選んでください"}</span>
      </DemoRow>
      <DemoRow label="短い文字の印" note="onMonthChange で、表示している月の分だけ読めます。">
        <Calendar marks={vacancy} onMonthChange={setMonth} />
        <span>表示中の月: {month}</span>
      </DemoRow>
      <DemoRow label="表記を変える" note="weekStart と locale で、週の始まりと曜日・月の書き方を変えます。">
        <Calendar weekStart="monday" locale="en-US" />
      </DemoRow>
    </>
  );
}

const SAVED: FileItem[] = [
  { id: "1", name: "タクシーの領収書.jpg", size: 2_400_000, status: "done" },
  {
    id: "2",
    name: "出張の精算に添える宿泊の明細書_2026年12月_最終版.pdf",
    size: 860_000,
    status: "uploading",
    progress: 62,
  },
  { id: "3", name: "会場の利用料.pdf", size: 48_000, status: "error", error: "通信が切れました" },
];

function FileInputDemo() {
  const [files, setFiles] = useState<readonly FileItem[]>(SAVED);
  const change = (id: string, next: Partial<FileItem>) =>
    setFiles((now) => now.map((item) => (item.id === id ? { ...item, ...next } : item)));
  return (
    <>
      <DemoRow label="状態を渡す" note="status と progress は、アップロードするアプリが書き換えます。" column>
        <FileInput
          label="経費の領収書"
          multiple
          maxFiles={6}
          maxSize={20 * 1024 * 1024}
          value={files}
          onValueChange={setFiles}
          onAdd={(added) => added.forEach((item) => change(item.id, { status: "waiting" }))}
          onRetry={(item) => change(item.id, { status: "uploading", progress: 0, error: undefined })}
        />
      </DemoRow>
      <DemoRow label="保存済みのファイル" note="大きさが分からないものは、size を省きます。" column>
        <FileInput label="契約書" defaultValue={[{ id: "1", name: "保守の契約書.pdf" }]} />
      </DemoRow>
      <DemoRow label="画像を 1 件" note="multiple を省くと、選び直すたびに入れ替わります。">
        <div style={WIDTH}>
          <FileInput label="社員証の写真" accept="image/*" />
        </div>
        <div style={WIDTH}>
          <FileInput label="添付" error="ファイルを追加してください。" />
        </div>
        <div style={WIDTH}>
          <FileInput label="無効" disabled />
        </div>
      </DemoRow>
    </>
  );
}

function FileDropAreaDemo() {
  const [names, setNames] = useState<readonly string[]>([]);
  const add = (files: File[]) => setNames((now) => [...now, ...files.map((file) => file.name)]);
  return (
    <DemoRow label="範囲で受け取る" note="count を渡すと、maxFiles は持っている分との合計です。" column>
      <FileDropArea onFiles={add} accept="image/*" maxSize={5 * 1024 * 1024} maxFiles={3} count={names.length}>
        {(open) => (
          <Stack gap="sm">
            <Textarea label="故障の内容" placeholder="画像は、ここに貼り付けるかドロップします" />
            <div>
              <Button size="sm" icon={<ImagePlus />} onClick={open}>
                画像を添える
              </Button>
            </div>
          </Stack>
        )}
      </FileDropArea>
      {names.length > 0 && <p>添えた画像: {names.join("、")}</p>}
    </DemoRow>
  );
}

const STATES: Option[] = [
  { value: "", label: "すべて" },
  { value: "open", label: "受付中", description: "まだ発送していない注文" },
  { value: "sent", label: "発送済み" },
];

const SHIPPING: Option[] = [
  { value: "normal", label: "通常の便", description: "3 日ほどで届く", icon: <Truck />, group: "配送" },
  { value: "fast", label: "お急ぎ便", description: "翌日に届く。追加の料金", icon: <Truck />, group: "配送" },
  { value: "shop", label: "店で受け取る", description: "送料はかからない", icon: <Store />, group: "店舗" },
];

function SelectDemo() {
  const [shipping, setShipping] = useState<string | null>(null);
  return (
    <>
      <DemoRow label="一覧から 1 つ" note="説明・アイコン・まとまりは、options に書きます。">
        <div style={WIDTH}>
          <Select label="注文の状態" options={STATES} defaultValue="" />
        </div>
        <div style={WIDTH}>
          <Select
            label="受け取り方"
            options={SHIPPING}
            value={shipping}
            onValueChange={setShipping}
            error={shipping === null && "受け取り方を選んでください。"}
          />
        </div>
      </DemoRow>
      <DemoRow label="外せる" note="optional を指定すると、選んだ後で外せます。">
        <div style={WIDTH}>
          <Select label="指定の時間帯" options={SLOTS} optional />
        </div>
      </DemoRow>
    </>
  );
}

const SLOTS: Option[] = [
  { value: "am", label: "午前中" },
  { value: "pm", label: "午後" },
];

const STAFF: Option[] = (Object.keys(PEOPLE) as PersonId[]).map((id) => ({
  value: id,
  label: PEOPLE[id].name,
  description: PEOPLE[id].role,
  icon: <Avatar name={PEOPLE[id].name} tone={PEOPLE[id].tone} size="sm" />,
}));

/** 検索のデモで使う、番号の付いた取引先 */
const CLIENTS: Option[] = Array.from({ length: 200 }, (_, index) => {
  const id = `C-${String(index + 1).padStart(4, "0")}`;
  const area = ["東京", "大阪", "名古屋", "福岡"][index % 4];
  return { value: id, label: `${area}の取引先 ${index + 1}`, meta: id };
});

function ComboboxDemo() {
  const [assignee, setAssignee] = useState<string | null>(null);
  const [searched, setSearched] = useState("");
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState<Option[]>([
    { value: "open-day", label: "学校公開" },
    { value: "drill", label: "年度末の避難訓練と、引き渡し訓練をまとめて行う行事の準備" },
  ]);
  return (
    <>
      <DemoRow label="文字で絞り込む" note="名前と説明のどちらでも見つかります。optional で、選択を外せます。">
        <div style={WIDTH}>
          <Combobox label="担当者" options={STAFF} placeholder="名前で検索" defaultValue="sato" />
        </div>
        <div style={WIDTH}>
          <Combobox label="確認する人" options={STAFF} placeholder="名前で検索" optional />
        </div>
      </DemoRow>
      <DemoRow label="番号でも探す" note="空白で区切った言葉をすべて含むものに絞り、件数を出します。">
        <div style={WIDTH}>
          <Combobox label="取引先" options={CLIENTS} placeholder="名前か番号" searchValue showsCount />
        </div>
      </DemoRow>
      <DemoRow label="なければ作る" note="同じ名前がないときは、書いた名前で作れます。">
        <div style={WIDTH}>
          <Combobox
            label="行事"
            options={projects}
            placeholder="名前で検索"
            onCreate={(name) => {
              setProjects([...projects, { value: name, label: name }]);
              return name;
            }}
          />
        </div>
      </DemoRow>
      <DemoRow label="ボタンから開く" note="trigger にボタンを渡すと、開いた面の中で絞り込みます。">
        <Combobox
          options={STAFF}
          placeholder="名前で検索"
          value={assignee}
          onValueChange={setAssignee}
          trigger={<Button>{STAFF.find((person) => person.value === assignee)?.label ?? "担当者を選ぶ"}</Button>}
        />
      </DemoRow>
      <DemoRow
        label="取りに行く"
        note="onSearch を渡すと、呼び出し側で絞り込みます。取得中と、失敗してやり直す形を出せます。"
      >
        <div style={WIDTH}>
          <Combobox
            label="取引先を検索"
            options={loading || failed ? [] : CLIENTS.filter((c) => c.label.includes(searched)).slice(0, 20)}
            onSearch={setSearched}
            loading={loading}
            empty="当てはまる取引先がありません"
            searchError={failed && "候補を取得できませんでした"}
            onRetry={() => setFailed(false)}
          />
        </div>
        <Toggle pressed={loading} onPressedChange={setLoading}>
          読み込み中にする
        </Toggle>
        <Toggle pressed={failed} onPressedChange={setFailed}>
          失敗にする
        </Toggle>
      </DemoRow>
    </>
  );
}

const SKILLS: Option[] = ["受付", "経理", "英語", "手話", "運転", "調理", "救命"].map((skill, index) => ({
  value: skill,
  label: skill,
  meta: `${14 - index * 2} 人`,
  disabled: skill === "救命",
}));

/** 呼び出し側で検索する宛先。値は社員番号で、欄には名前が出る */
const DIRECTORY: Option[] = CLIENTS.slice(0, 40);

function TagInputDemo() {
  const [query, setQuery] = useState("");
  return (
    <>
      <DemoRow label="タグを付ける" note="候補にない文字も、そのまま新しいタグになります。">
        <div style={WIDTH}>
          <TagInput label="技能" noun="技能" options={SKILLS} defaultValue={["受付", "英語"]} />
        </div>
        <div style={WIDTH}>
          <TagInput
            label="担当の業務"
            description="canCreate={false} では、候補からだけ選べます。"
            options={SKILLS}
            canCreate={false}
          />
        </div>
      </DemoRow>
      <DemoRow label="まとめて足す" note="読点で区切るか、区切った文字を貼り付けます。数と文字数に上限を付けられます。">
        <div style={WIDTH}>
          <TagInput
            label="商品の分類"
            noun="分類"
            description="10 個まで、1 つは 12 文字までです。"
            maxTags={10}
            maxLength={12}
            suggestions={["文具", "紙", "収納", "清掃", "飲料", "菓子", "衛生", "電池", "工具", "照明", "防災"]}
          />
        </div>
      </DemoRow>
      <DemoRow label="取りに行く" note="onSearch を渡すと、呼び出し側で絞り込みます。選んだ名前は覚えています。">
        <div style={WIDTH}>
          <TagInput
            label="請求書の送り先"
            noun="取引先"
            canCreate={false}
            options={DIRECTORY.filter((client) => client.label.includes(query)).slice(0, 8)}
            onSearch={setQuery}
          />
        </div>
      </DemoRow>
    </>
  );
}

const PLACES: Option[] = [
  { value: "1f", label: "1 階の受付", meta: "8 回", group: "よく使う場所" },
  { value: "meet", label: "第2会議室", meta: "5 回", group: "よく使う場所" },
  { value: "gym", label: "体育館", meta: "改修中", group: "ほかの場所", disabled: true },
];

function SuggestInputDemo() {
  return (
    <DemoRow label="候補を添える" note="候補にない場所も書いたとおりに使えます。group で見出しを分けます。">
      <div style={WIDTH}>
        <SuggestInput label="集合する場所" options={PLACES} placeholder="場所を書く" start={<MapPin />} />
      </div>
    </DemoRow>
  );
}

function CheckboxDemo() {
  return (
    <>
      <DemoRow label="1 つのこと">
        <Checkbox
          label="変更をメールで受け取る"
          description="オフにすると、アプリの中だけで知らせます。"
          defaultChecked
        />
        <Checkbox label="利用の決まりに同意" error="同意しないと登録できません。" />
        <Checkbox label="読み取り専用" defaultChecked readOnly />
        <Checkbox label="無効" disabled />
      </DemoRow>
      <DemoRow label="いくつでも選ぶ" note="cards を指定すると、選んだカードが灯ります。" column>
        <CheckboxGroup
          cards
          label="一緒に書き出すもの"
          defaultValue={["lines"]}
          options={[
            { value: "lines", label: "注文の明細", description: "商品ごとに 1 行" },
            { value: "customer", label: "お届け先", description: "名前と住所" },
            { value: "payment", label: "支払いの記録", description: "経理の権限が必要です", disabled: true },
          ]}
        />
      </DemoRow>
    </>
  );
}

const PLAN_STORAGE = { basic: 10, team: 50, large: 200 };

function RadioEffectsDemo() {
  const [plan, setPlan] = useState<keyof typeof PLAN_STORAGE>("basic");
  const [preview, setPreview] = useState<keyof typeof PLAN_STORAGE | null>(null);
  return (
    <DemoRow label="選ぶ前に変わる値" note="effects は選択肢の中に、onPreviewChange は外の値に出します。" column>
      <Meter label="使っている容量" value={8} max={PLAN_STORAGE[preview ?? plan]} format={(v, m) => `${v} / ${m} GB`} />
      <RadioGroup
        cards
        label="プラン"
        value={plan}
        onValueChange={setPlan}
        onPreviewChange={setPreview}
        options={[
          { value: "basic", label: "基本", effects: [{ label: "月額", value: "0 円" }] },
          {
            value: "team",
            label: "チーム",
            effects: [
              { label: "月額", value: "+1,200 円", tone: "warning" },
              { label: "容量", value: "+40 GB", tone: "success" },
            ],
          },
          { value: "large", label: "大容量", disabledReason: "管理者だけが変えられます" },
        ]}
      />
    </DemoRow>
  );
}

function RadioGroupDemo() {
  return (
    <>
      <RadioEffectsDemo />
      <DemoRow label="縦に並べる">
        <RadioGroup
          label="お知らせの宛先"
          defaultValue="all"
          options={[
            { value: "all", label: "全員の保護者", description: "学校のすべての学年に送る" },
            { value: "grade", label: "学年を選ぶ", description: "送る前に学年を指定する" },
          ]}
        />
      </DemoRow>
      <DemoRow label="カードで並べる" note="選ぶと何が変わるかを、説明に書くときに使います。" column>
        <RadioGroup
          cards
          label="受け取り方"
          defaultValue="shop"
          options={[
            { value: "shop", label: "店で受け取る", description: "当日から。送料はかからない", icon: <Store /> },
            { value: "home", label: "自宅に届ける", description: "3 日ほど。送料がかかる", icon: <Truck /> },
          ]}
        />
      </DemoRow>
      <DemoRow label="説明の長いカード" note="説明が細く折れるときは、cardMin でカードの最小の幅を広げます。" column>
        <RadioGroup
          cards
          cardMin={20}
          label="保存する場所"
          defaultValue="shared"
          options={[
            {
              value: "shared",
              label: "共有フォルダ",
              description: "メンバー全員が開けます。外の人に見せる前の下書きは、置かないでください",
            },
            {
              value: "private",
              label: "自分だけのフォルダ",
              description: "ほかの人には見えません。共有するときは、後から共有フォルダへ移します",
            },
            {
              value: "archive",
              label: "保管庫",
              description: "書き換えられない形で残します。取り出すには、管理者の操作が要ります",
            },
          ]}
        />
      </DemoRow>
    </>
  );
}

function SwitchDemo() {
  return (
    <DemoRow label="すぐ切り替わる設定" note="PanelRow の中では、行の名前が Switch の名前になります。">
      <Switch label="予約の前日に知らせる" description="お客様にメールを送ります。" defaultChecked />
      <Switch label="通知音" />
      <Switch label="2 段階認証" error="管理者はオンにしてください。" />
      <Switch label="読み取り専用" defaultChecked readOnly />
      <Switch label="無効" disabled />
    </DemoRow>
  );
}

function FeatureCards() {
  const [on, setOn] = useState({ backup: true, share: true, duplicate: false, faces: true });
  const bind = (key: keyof typeof on) => ({
    checked: on[key],
    onCheckedChange: (checked: boolean) => setOn((now) => ({ ...now, [key]: checked })),
  });
  return (
    <CardGrid min={14} gap="sm">
      <SwitchCard
        title="自動バックアップ"
        icon={<CloudUpload />}
        tone="sky"
        {...bind("backup")}
        status={on.backup ? "1,284 枚を保存済み" : "オフ。新しい写真は保存されません"}
        note={on.backup && "3 分前に確認"}
        onOpen={() => toast.info("バックアップの詳細を開きます")}
      />
      <SwitchCard
        title="共有リンク"
        icon={<Link2 />}
        tone="violet"
        {...bind("share")}
        count={on.share ? 3 : 0}
        countLabel="答え待ち"
        status={on.share ? "3 人が見る許可を待っています" : "オフ。リンクは開けません"}
        onOpen={() => toast.info("共有の詳細を開きます")}
      />
      <SwitchCard
        title="重複の整理"
        icon={<Copy />}
        tone="amber"
        {...bind("duplicate")}
        status={on.duplicate ? "似た写真を探しています" : "オフ。似た写真もそのまま残ります"}
        onOpen={() => toast.info("重複の詳細を開きます")}
      />
      <SwitchCard
        title="人ごとにまとめる"
        icon={<Users />}
        tone="emerald"
        {...bind("faces")}
        status={on.faces ? "12 枚を読み込めませんでした。形式を確かめてください" : "オフ"}
        statusTone={on.faces ? "warning" : undefined}
        onOpen={() => toast.info("人の詳細を開きます")}
      />
    </CardGrid>
  );
}

function SwitchCardDemo() {
  return (
    <>
      <DemoRow
        label="機能の一覧"
        note="カードをクリックすると詳しい画面へ移り、Switch は別に操作できます。状況は 2 行までにします。"
        column
      >
        <FeatureCards />
      </DemoRow>
      <DemoRow
        label="切り替えられない機能"
        note="disabledReason は Switch だけを無効にします。checked を省くと、Switch のないカードになります。"
        column
      >
        <CardGrid min={14} gap="sm">
          <SwitchCard
            title="撮影場所の記録"
            icon={<MapPin />}
            tone="orange"
            checked={false}
            disabledReason="管理者がオフにしています"
            status="オフ。管理者だけが変えられます"
            onOpen={() => toast.info("場所の詳細を開きます")}
          />
          <SwitchCard
            title="同期"
            icon={<RefreshCw />}
            tone="pink"
            checked
            onCheckedChange={() => toast.info("この見本では切り替わりません")}
            status="つながりません。5 分後にやり直します"
            statusTone="danger"
            onOpen={() => toast.info("同期の詳細を開きます")}
          />
          <SwitchCard
            title="容量"
            icon={<HardDrive />}
            tone="sky"
            status="100 GB のうち 64 GB を使用中"
            render={<a href="?page=components&entry=progress" />}
          />
        </CardGrid>
      </DemoRow>
    </>
  );
}

function ToggleGroupDemo() {
  const [mode, setMode] = useState<"week" | "month">("week");
  const [kinds, setKinds] = useState<string[]>(["room"]);
  return (
    <>
      <DemoRow label="1 つを選ぶ" note="選ぶと、すぐ画面に反映されるものに使います。">
        <ToggleGroup
          aria-label="期間"
          value={mode}
          onValueChange={setMode}
          options={[
            { value: "week", label: "週" },
            { value: "month", label: "月" },
          ]}
        />
        <ToggleGroup
          iconOnly
          aria-label="見せ方"
          options={[
            { value: "card", label: "カード", icon: <LayoutGrid /> },
            { value: "list", label: "一覧", icon: <List /> },
          ]}
        />
      </DemoRow>
      <DemoRow label="まだ選んでいない" note="value か defaultValue に null を渡すと、未選択になります。">
        <ToggleGroup
          label="出欠"
          defaultValue={null}
          options={[
            { value: "yes", label: "出席" },
            { value: "no", label: "欠席" },
          ]}
        />
      </DemoRow>
      <DemoRow label="いくつでもオンにする" note="ChipGroup は、1 つも選ばなくてよいときに使います。">
        <ChipGroup
          aria-label="設備の種類"
          value={kinds}
          onValueChange={setKinds}
          options={[
            { value: "room", label: "部屋", meta: 24 },
            { value: "car", label: "車", meta: 6 },
            { value: "device", label: "機器", meta: 18 },
          ]}
        />
      </DemoRow>
    </>
  );
}

function ColorInputDemo() {
  const [color, setColor] = useState<string | null>("#8b5cf6");
  return (
    <>
      <DemoRow label="色を選ぶ" note="左端は「色なし」、右端は好きな色です。番号を書いても選べます。" column>
        <ColorInput label="予定表の色" value={color} onValueChange={setColor} optional />
      </DemoRow>
      <DemoRow label="決まった色から" note="presets に名前を付け、allowCustom={false} で絞ります。" column>
        <ColorInput
          label="制服の色"
          allowCustom={false}
          defaultValue="#1F2A44"
          presets={[
            { value: "#1f2a44", label: "紺" },
            { value: "#6b7280", label: "灰" },
            { value: "#7f1d1d", label: "えんじ" },
          ]}
        />
      </DemoRow>
    </>
  );
}

function InlineEditDemo() {
  const [phone, setPhone] = useState("204");
  const [name, setName] = useState("第1会議室");
  const [pending, setPending] = useState<{ done: () => void; fail: () => void } | null>(null);
  const [saved, setSaved] = useState("研修室");
  const [isOpen, setIsOpen] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  return (
    <>
      <DemoRow label="その場で変える" note="値をクリックして変えます。optional は空にできます。" column>
        <InlineEdit label="部屋の名前" size="lg" value={name} onSave={setName} />
        <InlineEdit label="内線番号" value={phone} onSave={setPhone} optional />
      </DemoRow>
      <DemoRow label="保存を待つ" note="Promise を返すと保存中になり、失敗すると理由を出して名前を残します。" column>
        <InlineEdit
          label="予約の表示名"
          value={saved}
          limit={20}
          onSave={(next) =>
            new Promise<void>((resolve, reject) =>
              setPending({
                done: () => {
                  setSaved(next);
                  resolve();
                },
                fail: () => reject(new Error("同じ名前の部屋があります")),
              }),
            ).finally(() => setPending(null))
          }
        />
        {pending && (
          <Stack direction="row" gap="sm">
            <Button size="sm" onClick={pending.done}>
              成功させる
            </Button>
            <Button size="sm" onClick={pending.fail}>
              失敗させる
            </Button>
          </Stack>
        )}
      </DemoRow>
      <DemoRow
        label="値のクリックを別の動きにする"
        note="onValueClick を渡すと、変えるのは鉛筆のボタンだけになります。onDirtyChange で、書きかけがあるかを受け取れます。"
        column
      >
        <InlineEdit
          label="部屋の名前"
          value={name}
          onSave={setName}
          onValueClick={() => setIsOpen(!isOpen)}
          onDirtyChange={setIsDirty}
        />
        {isOpen && <p>3 階・12 人まで</p>}
        {isDirty && <p>まだ決めていない名前があります</p>}
      </DemoRow>
      <DemoRow label="項目の値として" note="sm は、まわりの値と同じ太さと行の高さになります。" column>
        <DescriptionList
          items={[
            { label: "名前", value: <InlineEdit label="名前" size="sm" value={name} onSave={setName} /> },
            { label: "定員", value: "12 人" },
          ]}
        />
      </DemoRow>
    </>
  );
}

function EditableTextDemo() {
  const [text, setText] = useState("受付の手順をまとめます。\n来客には入館証を渡し、帰りに回収します。");
  const [fails, setFails] = useState(false);
  return (
    <>
      <DemoRow label="読んで直す" note="保存している間と、失敗したときの表示です。" column>
        <Stack>
          <Switch label="保存に失敗させる" checked={fails} onCheckedChange={setFails} />
          <EditableText
            label="作業の説明"
            value={text}
            limit={200}
            onSave={async (next) => {
              await new Promise((resolve) => setTimeout(resolve, 600));
              if (fails) throw new Error("通信できませんでした");
              setText(next);
            }}
          />
          <Button onClick={() => setText((now) => `${now}\n（ほかの人の追記）`)}>ほかの人が変更する</Button>
        </Stack>
      </DemoRow>
    </>
  );
}

function SearchPage() {
  return (
    <>
      <SearchInputDemo />
      <SearchFormDemo />
    </>
  );
}

export const demos: DemoMap = {
  "date-input": DateInputDemo,
  "date-range-input": DateRangeInputDemo,
  "time-input": TimeInputDemo,
  calendar: CalendarDemo,
  "file-input": FileInputDemo,
  "file-drop-area": FileDropAreaDemo,
  input: InputDemo,
  field: FieldDemo,
  form: FormSectionDemo,
  textarea: TextareaDemo,
  "search-box": SearchBoxDemo,
  "search-input": SearchPage,
  "number-input": NumberInputDemo,
  slider: SliderDemo,
  select: SelectDemo,
  combobox: ComboboxDemo,
  "tag-input": TagInputDemo,
  "suggest-input": SuggestInputDemo,
  checkbox: CheckboxDemo,
  "radio-group": RadioGroupDemo,
  switch: SwitchDemo,
  "switch-card": SwitchCardDemo,
  "toggle-group": ToggleGroupDemo,
  "color-input": ColorInputDemo,
  "inline-edit": InlineEditDemo,
  "editable-text": EditableTextDemo,
};
