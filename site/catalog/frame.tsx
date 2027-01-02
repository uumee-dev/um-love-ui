import {
  AppFrame,
  AsidePanel,
  Badge,
  BarList,
  Button,
  CardGrid,
  ChangeMark,
  ColorInput,
  DataTable,
  DescriptionList,
  DetailPane,
  ListItem,
  Empty,
  IconTile,
  ListDetail,
  ListToolbar,
  NavGroup,
  NavItem,
  NavSection,
  NavSubItem,
  PageHeader,
  Pager,
  Panel,
  PanelRow,
  ActionBar,
  SaveBar,
  SceneBackground,
  Select,
  SidePanel,
  SidePanelButton,
  Slider,
  Splitter,
  Stack,
  Switch,
  type TableColumn,
  Text,
  Textarea,
  Timeline,
  Toggle,
  toast,
  useMediaQuery,
  useUnsavedChanges,
  LeaveGuardProvider,
  useLeaveGuard,
  Input,
  DateRangeInput,
  FileInput,
  type Locale,
  LocaleProvider,
  TagInput,
  ToggleGroup,
} from "@uumee/um-love-ui";
import {
  History,
  Info,
  ListChecks,
  ListFilter,
  MapPin,
  Settings2,
  Star,
  Users,
  Wrench,
  CalendarDays,
} from "lucide-react";
import { type ComponentProps, type CSSProperties, useState } from "react";
import { PHOTOS } from "../art/photos";
import { blurIn, SCENE_NAMES, type SceneName, SCENES, shapeIn, shapesOf } from "../scenes";
import { DemoRow } from "./Demo";
import type { DemoMap } from "./types";

const NAV = [
  { id: "facilities", label: "設備", icon: <Wrench />, tone: "pink" },
  { id: "plan", label: "点検の予定", icon: <CalendarDays />, tone: "amber" },
  { id: "people", label: "担当者", icon: <Users />, tone: "violet" },
  { id: "tasks", label: "処理", icon: <ListChecks />, tone: "emerald", count: 3 },
] as const;

const PLACES = ["本館 1 階", "本館 3 階", "別館", "屋上"];
/** 場所ごとの、点検の残り。0 の場所には印を出さない */
const PLACE_LEFT: Record<string, number> = { "本館 1 階": 2, 別館: 5 };

const EQUIPMENT = [
  { name: "空調機 2 号", note: "1 月 12 日に点検" },
  { name: "給水ポンプ", note: "1 月 20 日に点検" },
  { name: "非常用の発電機", note: "2 月 3 日に点検" },
];

function AppFrameDemo() {
  const [current, setCurrent] = useState("facilities");
  const [place, setPlace] = useState("本館 3 階");
  const [aside, setAside] = useState<string | null>(null);
  const [item, setItem] = useState(EQUIPMENT[0].name);
  const page = NAV.find((item) => item.id === current) ?? NAV[0];
  return (
    <DemoRow
      label="アプリの枠"
      note="実際の画面では、ページ全体に 1 つだけ置きます。ヘッダーのいちばん左は、いつもアプリの名前です。そのすぐ右の headerStart には、いま扱っている支社やバージョンなど、アプリ全体に関わるものを置きます。広い画面では、ナビと中身の境界線を引くと幅が変わり、境界線の上のボタンで、細い帯にできます。小さい画面ではいつも細い帯、スマホでは下に、phoneNav で決めた項目だけを並べます。右のパネルは、ヘッダーの右端のボタンで開き、もう一度押すと閉じます。"
      column
    >
      <div style={{ height: "32rem", overflow: "hidden", borderRadius: "var(--radius)" }}>
        <AppFrame
          brand="設備管理"
          onHome={() => setCurrent("facilities")}
          headerStart={
            <Text as="span" size="xs" color="muted">
              東京支社
            </Text>
          }
          storageKey="um-love-ui:demo-frame"
          mainMinWidth={20}
          nav={
            <>
              <NavGroup>
                {NAV.map((item) => (
                  <NavItem
                    key={item.id}
                    {...item}
                    href="#"
                    current={item.id === current}
                    onClick={(event) => {
                      event.preventDefault();
                      setCurrent(item.id);
                    }}
                  />
                ))}
                <NavSection label="場所" icon={<MapPin />} count={PLACES.length} defaultOpen>
                  {PLACES.map((name) => (
                    <NavSubItem
                      key={name}
                      label={name}
                      href="#"
                      current={name === place}
                      end={PLACE_LEFT[name] ? `残り ${PLACE_LEFT[name]} 件` : undefined}
                      onClick={(event) => {
                        event.preventDefault();
                        setPlace(name);
                      }}
                    />
                  ))}
                </NavSection>
              </NavGroup>
              <NavGroup end>
                <NavItem label="設定" icon={<Settings2 />} href="#" onClick={(event) => event.preventDefault()} />
              </NavGroup>
            </>
          }
          phoneNav={
            <>
              {NAV.filter((item) => item.id !== "people").map((item) => (
                <NavItem
                  key={item.id}
                  {...item}
                  href="#"
                  current={item.id === current}
                  onClick={(event) => {
                    event.preventDefault();
                    setCurrent(item.id);
                  }}
                />
              ))}
              <NavItem label="設定" icon={<Settings2 />} href="#" onClick={(event) => event.preventDefault()} />
            </>
          }
          aside={aside}
          onAsideChange={setAside}
        >
          <AsidePanel value="info" label={item} icon={<Info />} actions={<Button>点検を記録</Button>}>
            <DescriptionList
              columns={1}
              items={[
                { label: "次の点検", value: EQUIPMENT.find((entry) => entry.name === item)?.note },
                { label: "場所", value: "3 階の機械室" },
              ]}
            />
          </AsidePanel>
          <AsidePanel value="history" label="変更の履歴" icon={<History />}>
            <Timeline label="変更の履歴" items={[{ id: "add", date: "12 月 22 日", title: "フィルターを交換" }]} />
          </AsidePanel>
          <PageHeader title={page.label} icon={page.icon} tone={page.tone} description="点検が近い順" />
          <Panel>
            <div>
              {EQUIPMENT.map((entry) => (
                <ListItem
                  key={entry.name}
                  title={entry.name}
                  description={entry.note}
                  current={aside === "info" && entry.name === item}
                  onOpen={() => {
                    setItem(entry.name);
                    setAside("info");
                  }}
                />
              ))}
            </div>
          </Panel>
        </AppFrame>
      </div>
    </DemoRow>
  );
}

function LayoutDemo() {
  return (
    <>
      <DemoRow label="画面の見出し" note="tone は、ナビの項目と同じ色にします。" column>
        <PageHeader
          title="2 年 1 組"
          description="児童 31 人、担任は田中さんです。"
          icon={<Users />}
          tone="violet"
          actions={<Button variant="solid">児童を追加</Button>}
        />
      </DemoRow>
      <DemoRow label="設定のまとまり" note="PanelRow は、狭い場所では入力が下に回ります。" column>
        <Panel title="通知" description="欠席の連絡が来たときの知らせ方を決めます。">
          <PanelRow label="アプリで知らせる" description="開いている間だけ出ます">
            <Switch defaultChecked />
          </PanelRow>
          <PanelRow label="メールで知らせる">
            <Switch />
          </PanelRow>
        </Panel>
      </DemoRow>
      <DemoRow label="中のまとまり" note="Panel の中で 1 件ずつを分けるときは、inset にします。" column>
        <Panel title="持ち物">
          {["上ばき", "雨具"].map((name) => (
            <Panel key={name} inset>
              <Input label="名前" defaultValue={name} />
              <Switch label="毎日持ってくる" />
            </Panel>
          ))}
        </Panel>
      </DemoRow>
      <DemoRow label="並べる" note="Stack は縦か横、CardGrid は入る数だけ横に並べます。" column>
        <Stack direction="row" gap="sm" wrap>
          <Button>一つ</Button>
          <Button>二つ</Button>
          <Button>三つ</Button>
        </Stack>
        <CardGrid min={10}>
          {["国語", "算数", "理科", "体育"].map((time) => (
            <Panel key={time}>
              <Text bold>{time}</Text>
              <Text size="sm" color="muted">
                今週の宿題
              </Text>
            </Panel>
          ))}
        </CardGrid>
      </DemoRow>
    </>
  );
}

const REQUESTS = [
  {
    id: "R-1042",
    title: "会議室の照明が点滅する",
    place: "3 階 会議室 A",
    status: "未対応",
    tone: "amber",
    due: "12/23",
    text: "入って右奥の 1 本が点滅します。午後の会議までに替えてほしいです。",
  },
  {
    id: "R-1038",
    title: "給湯室の水漏れ",
    place: "2 階 給湯室",
    status: "対応中",
    tone: "sky",
    due: "12/24",
    text: "蛇口の根元から少しずつ漏れています。受け皿を置いてあります。",
  },
  {
    id: "R-1031",
    title: "入館証の読み取りが遅い",
    place: "1 階 通用口",
    status: "未対応",
    tone: "amber",
    due: "12/26",
    text: "朝の混む時間に、1 人あたり 5 秒ほどかかります。",
  },
  {
    id: "R-1027",
    title: "駐輪場の屋根の割れ",
    place: "北側 駐輪場",
    status: "完了",
    tone: "emerald",
    due: "12/28",
    text: "雪の重みで 1 枚が割れました。新しい板に替えました。",
  },
] as const;
type RepairRequest = (typeof REQUESTS)[number];

const REQUEST_COLUMNS: TableColumn<RepairRequest>[] = [
  { key: "title", label: "内容", render: (row) => row.title },
  { key: "status", label: "状態", render: (row) => <Badge tone={row.tone}>{row.status}</Badge> },
  { key: "due", label: "期限", align: "end", render: (row) => row.due },
  { key: "place", label: "場所", hideOrder: 1, render: (row) => row.place },
];

function RequestList({ start }: { start: string | null }) {
  const [openId, setOpenId] = useState(start);
  const request = REQUESTS.find((item) => item.id === openId);
  return (
    <div style={{ height: "24rem" }}>
      <ListDetail
        listWidth={26}
        detailOpen={request !== undefined}
        onBack={() => setOpenId(null)}
        list={
          <DataTable
            label="修理の依頼"
            columns={REQUEST_COLUMNS}
            rows={REQUESTS}
            rowKey={(row) => row.id}
            current={openId ?? undefined}
            onOpen={(row) => setOpenId(row.id)}
          />
        }
      >
        {request && (
          <DetailPane
            title={request.title}
            context={request.place}
            code={request.id}
            facts={[
              { label: "状態", value: <Badge tone={request.tone}>{request.status}</Badge> },
              { label: "期限", value: request.due },
            ]}
          >
            <Text size="sm">{request.text}</Text>
          </DetailPane>
        )}
      </ListDetail>
    </div>
  );
}

function ListDetailDemo() {
  return (
    <>
      <DemoRow
        label="一覧と 1 件"
        note="行を開くと、一覧の上に面が乗り、選んだ行とつながります。もう一度押すと閉じます。面の縁を引くと、隠れる幅だけが変わります。"
        column
      >
        <RequestList start="R-1038" />
      </DemoRow>
      <DemoRow label="狭い場所" note="1 つずつ見せます。上の「一覧に戻る」で戻ります。" column>
        <div style={{ maxWidth: "22rem" }}>
          <RequestList start={null} />
        </div>
      </DemoRow>
      <KeepDetailDemo />
    </>
  );
}

const NOTICES = [
  { title: "冬休みの図書室", date: "12 月 22 日", body: "12 月 27 日から 1 月 6 日まで、図書室を閉めます。" },
  { title: "保護者の面談", date: "12 月 15 日", body: "1 月の面談の希望日を受け付けます。" },
];

function KeepDetailDemo() {
  const [openId, setOpenId] = useState<string | null>(null);
  const notice = NOTICES.find((item) => item.title === openId);
  return (
    <DemoRow
      label="いつも横に並べる"
      note="keepDetail は、読む場所をいつも出しておく画面で使います。重ねずに並べ、境界線で幅を分け合います。"
      column
    >
      <div style={{ height: "15rem" }}>
        <ListDetail
          keepDetail
          listWidth={17}
          detailOpen={notice !== undefined}
          onBack={() => setOpenId(null)}
          list={NOTICES.map((item) => (
            <ListItem
              key={item.title}
              title={item.title}
              description={item.date}
              current={item.title === openId}
              onOpen={() => setOpenId(item.title)}
            />
          ))}
        >
          {notice ? (
            <DetailPane title={notice.title} context={notice.date}>
              <Text size="sm">{notice.body}</Text>
            </DetailPane>
          ) : (
            <Empty title="お知らせを選んでください" description="左の一覧から開けます。" />
          )}
        </ListDetail>
      </div>
    </DemoRow>
  );
}

function DetailPaneDemo() {
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState<readonly string[]>([]);
  const request = REQUESTS[index];
  const isDone = request.status === "完了" || done.includes(request.id);
  return (
    <DemoRow
      label="1 件を読んで決める"
      note="見出しと下の操作は動かず、中身だけがスクロールします。facts には、判断に使う値だけを置きます。"
      column
    >
      <div style={{ height: "22rem" }}>
        <DetailPane
          title={request.title}
          context={request.place}
          code={request.id}
          facts={[
            {
              label: "状態",
              value: <Badge tone={isDone ? "emerald" : request.tone}>{isDone ? "完了" : request.status}</Badge>,
            },
            { label: "期限", value: request.due },
          ]}
          actions={
            <Pager
              compact
              label="依頼"
              total={REQUESTS.length}
              page={index}
              pageSize={1}
              onChange={(next) => setIndex(next)}
            />
          }
          footer={
            <Stack direction="row" gap="sm">
              <Button variant="solid" disabled={isDone} onClick={() => setDone([...done, request.id])}>
                完了にする
              </Button>
              <Button onClick={() => toast.info("担当を選ぶ画面を開きます")}>担当を替える</Button>
            </Stack>
          }
        >
          <Text size="sm">{request.text}</Text>
        </DetailPane>
      </div>
    </DemoRow>
  );
}

const BILLS = [
  { name: "青葉商事の請求", folder: "備品", date: "12/22", amount: 48200 },
  { name: "北斗工務店の請求", folder: "外注費", date: "12/18", amount: 320000 },
  { name: "出張の精算（大阪）", folder: "交通費", date: "12/09", amount: 27640 },
  { name: "みなと食品の請求", folder: "備品", date: "11/30", amount: 9800 },
  { name: "清掃の委託料", folder: "外注費", date: "11/28", amount: 66000 },
];
const FOLDERS = ["交通費", "備品", "外注費"].map((value) => ({ value, label: value }));

function BillList() {
  const [query, setQuery] = useState("");
  const [folder, setFolder] = useState<string | null>(null);
  const shown = BILLS.filter((bill) => bill.name.includes(query) && (folder === null || bill.folder === folder));
  return (
    <SidePanel
      label="絞り込み"
      buttonIcon={<ListFilter />}
      badge={folder === null ? 0 : 1}
      panel={
        <ListToolbar
          query={query}
          onQueryChange={setQuery}
          placeholder="名前で検索"
          filters={[{ id: "folder", label: "科目", value: folder, onValueChange: setFolder, options: FOLDERS }]}
          count={shown.length}
          total={BILLS.length}
        />
      }
    >
      <DataTable
        label="請求"
        rows={shown}
        rowKey={(bill) => bill.name}
        columns={[
          { key: "name", label: "名前", render: (bill) => bill.name },
          { key: "date", label: "日付", hideOrder: 1, render: (bill) => bill.date },
          { key: "amount", label: "金額", align: "end", render: (bill) => `${bill.amount.toLocaleString()} 円` },
        ]}
      />
    </SidePanel>
  );
}

const SECTIONS = ["目的", "用意するもの", "手順", "困ったとき"];

function SectionPanel() {
  const [section, setSection] = useState(SECTIONS[0]);
  return (
    <SidePanel
      label="目次"
      buttonLabel={section}
      panel={(close) =>
        SECTIONS.map((name) => (
          <ListItem
            key={name}
            title={name}
            current={name === section}
            onOpen={() => {
              setSection(name);
              close();
            }}
          />
        ))
      }
    >
      <Panel title={section} action={<SidePanelButton />}>
        <Text size="sm">「{section}」の中身です。</Text>
      </Panel>
    </SidePanel>
  );
}

function SidePanelDemo() {
  return (
    <>
      <DemoRow
        label="左に絞り込みを置く"
        note="ListToolbar を入れると、縦に並びます。境界線を引くと幅が変わり、ダブルクリックで戻ります。"
        column
      >
        <BillList />
      </DemoRow>
      <DemoRow
        label="目次"
        note="選んだ所の中身を右に出します。狭い場所では、buttonLabel がボタンの文字になります。ボタンは、SidePanelButton を置いた所に出ます。"
        column
      >
        <SectionPanel />
      </DemoRow>
      <DemoRow
        label="狭い場所"
        note="ボタンで開き、同じボタンで閉じます。badge は、当てている絞り込みの数です。"
        column
      >
        <div style={{ maxWidth: "22rem" }}>
          <BillList />
        </div>
      </DemoRow>
    </>
  );
}

const REPORTS = [
  {
    id: "sales",
    title: "月ごとの売上",
    note: "12 月 22 日に更新",
    text: "月ごとに、売上の合計を出します。\n返品は引きます。",
    unit: "万円",
    result: [
      ["10 月", 412],
      ["11 月", 388],
      ["12 月", 506],
    ],
  },
  {
    id: "stock",
    title: "在庫の不足",
    note: "12 月 18 日に更新",
    text: "在庫が 5 個より少ない品を、\n少ない順に並べます。",
    unit: "個",
    result: [
      ["封筒（角 2）", 1],
      ["単 3 電池", 2],
      ["ラベル用紙", 4],
    ],
  },
  {
    id: "visit",
    title: "来館者の数",
    note: "12 月 9 日に更新",
    text: "曜日ごとに、来館者の平均を\n出します。",
    unit: "人",
    result: [
      ["平日", 86],
      ["土曜", 154],
      ["日曜", 132],
    ],
  },
];

const PARTS = ["一覧", "結果", "情報"];

function SplitterDemo() {
  const [closed, setClosed] = useState<readonly string[]>([]);
  const change = (part: string) => (isOpen: boolean) =>
    setClosed((now) => (isOpen ? now.filter((name) => name !== part) : [...now, part]));
  const shown = (part: string) => ({ pressed: !closed.includes(part), onPressedChange: change(part) });
  const [reportId, setReportId] = useState(REPORTS[0].id);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const isNarrow = useMediaQuery("(max-width: 47.99rem)");
  const report = REPORTS.find((item) => item.id === reportId) ?? REPORTS[0];
  const text = drafts[report.id] ?? report.text;
  const rows = REPORTS.map((item) => (
    <ListItem
      key={item.id}
      title={item.title}
      description={item.note}
      current={item.id === report.id}
      onOpen={() => setReportId(item.id)}
    />
  ));
  return (
    <>
      <DemoRow
        label="一覧・入力・結果"
        note="集計の条件を書く画面の例です。欄は、上のボタンか、下限より寄せる操作で畳めます。中の欄は、縦にも分けています。"
        column
      >
        <Stack direction="row" gap="sm" wrap>
          {PARTS.map((part) => (
            <Toggle key={part} size="sm" {...shown(part)}>
              {part}
            </Toggle>
          ))}
        </Stack>
        {/* 縦に並べる幅では、高さを決めずに伸ばす */}
        <div style={{ height: isNarrow ? "auto" : "24rem" }}>
          <Splitter
            stackBelow={36}
            panels={[
              {
                id: "list",
                label: "一覧",
                size: 24,
                min: 9,
                open: !closed.includes("一覧"),
                onOpenChange: change("一覧"),
                content: <div>{rows}</div>,
              },
              {
                id: "main",
                label: "本体",
                min: 12,
                content: (
                  <Splitter
                    direction="vertical"
                    panels={[
                      {
                        id: "edit",
                        label: "条件",
                        size: 55,
                        min: 7,
                        content: (
                          <Textarea
                            label="集計の条件"
                            value={text}
                            onValueChange={(next) => setDrafts({ ...drafts, [report.id]: next })}
                          />
                        ),
                      },
                      {
                        id: "result",
                        label: "結果",
                        min: 4,
                        open: !closed.includes("結果"),
                        onOpenChange: change("結果"),
                        content: (
                          <Stack gap="sm">
                            <Text size="sm" bold>
                              {report.title}の結果
                            </Text>
                            <BarList
                              label={`${report.title}の結果`}
                              sort={false}
                              format={(value) => `${value} ${report.unit}`}
                              items={report.result.map(([label, value]) => ({
                                id: String(label),
                                label: String(label),
                                value: Number(value),
                              }))}
                            />
                          </Stack>
                        ),
                      },
                    ]}
                  />
                ),
              },
              {
                id: "info",
                label: "情報",
                size: 22,
                min: 8,
                open: !closed.includes("情報"),
                onOpenChange: change("情報"),
                content: (
                  <DescriptionList
                    columns={1}
                    items={[
                      { label: "名前", value: report.title },
                      { label: "更新", value: report.note },
                      { label: "文字数", value: `${text.length} 字` },
                    ]}
                  />
                ),
              },
            ]}
          />
        </div>
      </DemoRow>
      <DemoRow label="一覧と中身" note="storageKey を渡すと、決めた割合を次も使います。" column>
        <div style={{ height: "14rem" }}>
          <Splitter
            storageKey="um-love-ui:demo-splitter"
            panels={[
              { id: "a", label: "集計の一覧", size: 40, content: <div>{rows}</div> },
              {
                id: "b",
                label: "選んだ集計",
                content: (
                  <Stack gap="sm">
                    <Text bold>{report.title}</Text>
                    <Text size="sm">{text}</Text>
                  </Stack>
                ),
              },
            ]}
          />
        </div>
      </DemoRow>
    </>
  );
}

function IconTileDemo() {
  return (
    <DemoRow label="機能の色" note="active は、いま開いている機能です。">
      {NAV.map((item, index) => (
        <IconTile key={item.id} tone={item.tone} active={index === 0}>
          {item.icon}
        </IconTile>
      ))}
      <IconTile tone="amber" size="lg">
        <Star />
      </IconTile>
    </DemoRow>
  );
}

function SaveBarDemo() {
  const [changes, setChanges] = useState(1);
  return (
    <DemoRow label="保存していない変更" note="変更が 0 件になると消えます。場所は空けておきます。" column>
      <div>
        <Button onClick={() => setChanges((now) => now + 1)}>1 か所変える</Button>
      </div>
      <SaveBar changes={changes} onSave={() => setChanges(0)} onReset={() => setChanges(0)} />
    </DemoRow>
  );
}

function EditorBarDemo() {
  const [name, setName] = useState("冬の講座");
  const [saved, setSaved] = useState("冬の講座");
  return (
    <DemoRow
      label="編集画面の下に置く"
      note="status を渡すと、変更がなくても残ります。名前を空にすると保存できません。"
      column
    >
      <Input label="講座の名前" value={name} onValueChange={setName} />
      <SaveBar
        changes={name === saved ? 0 : 1}
        status="保存済み"
        saveLabel="変更を保存"
        blockedReason={name.trim() ? undefined : "名前を入力してください"}
        start={
          <Button variant="ghost" danger onClick={() => toast.info("削除の確認を開きます")}>
            削除
          </Button>
        }
        onSave={() => setSaved(name)}
        onReset={() => setName(saved)}
      />
    </DemoRow>
  );
}

function ActionBarDemo() {
  return (
    <DemoRow label="画面ごとの操作" note="ActionBar です。狭い場所では、操作が次の段に回ります。" column>
      <ActionBar
        start={
          <Button variant="ghost" danger onClick={() => toast.info("削除の確認を開きます")}>
            削除
          </Button>
        }
        status="下書き"
      >
        <Button onClick={() => toast.info("見本を開きます")}>見本を見る</Button>
        <Button variant="solid" onClick={() => toast.success("公開しました")}>
          公開する
        </Button>
      </ActionBar>
    </DemoRow>
  );
}

function SaveBarDemos() {
  return (
    <>
      <SaveBarDemo />
      <EditorBarDemo />
      <ActionBarDemo />
    </>
  );
}

const SHARING = { expires: true, download: false, scope: "team", message: "写真を共有します" };

function SharingForm() {
  const [saved, setSaved] = useState(SHARING);
  const [draft, setDraft] = useState({ ...SHARING, download: true, message: "旅行の写真です" });
  const change = (next: Partial<typeof SHARING>) => setDraft((now) => ({ ...now, ...next }));
  const mark = (key: keyof typeof SHARING) => ({
    changed: draft[key] !== saved[key],
    onRevert: () => change({ [key]: saved[key] }),
  });
  const keys = Object.keys(SHARING) as (keyof typeof SHARING)[];
  return (
    <Stack>
      <Panel title="共有リンク">
        <ChangeMark {...mark("expires")}>
          <PanelRow label="7 日で切れるリンクにする" description="切れた後は、もう一度送ります">
            <Switch checked={draft.expires} onCheckedChange={(expires) => change({ expires })} />
          </PanelRow>
        </ChangeMark>
        <ChangeMark {...mark("download")}>
          <PanelRow label="ダウンロードを許可する">
            <Switch checked={draft.download} onCheckedChange={(download) => change({ download })} />
          </PanelRow>
        </ChangeMark>
        <ChangeMark {...mark("scope")}>
          <PanelRow label="見られる人">
            <Select
              value={draft.scope}
              onValueChange={(scope) => change({ scope })}
              options={[
                { value: "team", label: "メンバー全員" },
                { value: "link", label: "リンクを知っている人" },
              ]}
            />
          </PanelRow>
        </ChangeMark>
      </Panel>
      <ChangeMark {...mark("message")}>
        <Textarea label="リンクに添える文" value={draft.message} onValueChange={(message) => change({ message })} />
      </ChangeMark>
      <SaveBar
        showsChanges
        changes={keys.filter((key) => draft[key] !== saved[key]).length}
        onSave={() => setSaved(draft)}
        onReset={() => setDraft(saved)}
      />
    </Stack>
  );
}

function BareMarkDemo() {
  const [size, setSize] = useState("large");
  const [note, setNote] = useState("朝の光で撮り直す");
  return (
    <DemoRow
      label="名前の行がない欄"
      note="「元に戻す」は右上の角に重なります。inline を渡すと、中身のすぐ右に出ます。label は読み上げに使います。"
      column
    >
      <ChangeMark label="メモ" changed={note !== ""} onRevert={() => setNote("")}>
        <Textarea aria-label="メモ" value={note} onValueChange={setNote} />
      </ChangeMark>
      <ChangeMark inline label="書き出す大きさ" changed={size !== "small"} onRevert={() => setSize("small")}>
        <ToggleGroup
          aria-label="書き出す大きさ"
          value={size}
          onValueChange={setSize}
          options={[
            { value: "small", label: "小" },
            { value: "large", label: "大" },
          ]}
        />
      </ChangeMark>
    </DemoRow>
  );
}

function ChangeMarkDemos() {
  return (
    <>
      <DemoRow
        label="設定の変更した欄"
        note="変えた欄の左に帯が付き、ポインターを乗せると「元に戻す」が出ます。「変更を見る」は、押すたびに次の欄を見せます。"
        column
      >
        <SharingForm />
      </DemoRow>
      <BareMarkDemo />
    </>
  );
}

const PAGES = ["プロフィール", "通知"] as const;

function ProfileForm() {
  const [name, setName] = useState("佐藤");
  const [saved, setSaved] = useState("佐藤");
  useUnsavedChanges({
    dirty: name !== saved,
    label: "プロフィール",
    blockedReason: name.trim() ? undefined : "名前が空のままでは保存できません",
    onSave: () => setSaved(name),
    onDiscard: () => setName(saved),
  });
  return <Input label="表示する名前" value={name} onValueChange={setName} />;
}

function LeaveForm() {
  const guard = useLeaveGuard();
  const [page, setPage] = useState<(typeof PAGES)[number]>("プロフィール");
  return (
    <Stack>
      <div>
        {PAGES.map((name) => (
          <Button key={name} variant="ghost" aria-current={page === name} onClick={() => guard(() => setPage(name))}>
            {name}
          </Button>
        ))}
      </div>
      {page === "プロフィール" ? <ProfileForm /> : <Text>通知の設定です。</Text>}
    </Stack>
  );
}

function UnsavedChangesDemo() {
  return (
    <DemoRow label="画面を移る前に確認" note="名前を変えてから「通知」を選んでください。" column>
      <LeaveGuardProvider>
        <LeaveForm />
      </LeaveGuardProvider>
    </DemoRow>
  );
}

function DraftForm({ label }: { label: string }) {
  const guard = useLeaveGuard();
  const [text, setText] = useState("");
  const [saved, setSaved] = useState("");
  const [isClosed, setIsClosed] = useState(false);
  useUnsavedChanges({ dirty: text !== saved, label, onSave: () => setSaved(text), onDiscard: () => setText(saved) });
  if (isClosed) return <Button onClick={() => setIsClosed(false)}>{label}をもう一度開く</Button>;
  return (
    <Stack>
      <Input label={label} value={text} onValueChange={setText} />
      <Stack direction="row">
        <Button onClick={() => guard(() => setIsClosed(true))}>{label}を閉じる</Button>
      </Stack>
    </Stack>
  );
}

function LeaveUsesDemo() {
  return (
    <DemoRow label="記事の下書きと見積もり" note="ボタンの文は、用途に合わせて変えられます。" column>
      <LeaveGuardProvider labels={{ discard: "下書きを捨てる", save: "下書きを保存" }}>
        <DraftForm label="記事の本文" />
      </LeaveGuardProvider>
      <LeaveGuardProvider title="見積もりを保存していません" labels={{ cancel: "入力に戻る" }}>
        <DraftForm label="見積もりの金額" />
      </LeaveGuardProvider>
    </DemoRow>
  );
}

function LeaveGuardPage() {
  return (
    <>
      <UnsavedChangesDemo />
      <LeaveUsesDemo />
    </>
  );
}

const RECEIPTS = [
  { id: "tokyo", name: "receipt-01.pdf", size: 1_240_000 },
  { id: "osaka", name: "receipt-02.pdf", size: 860_000 },
];

function LocaleDemo() {
  const [locale, setLocale] = useState<Locale>("ja");
  const isEnglish = locale === "en";
  return (
    <DemoRow
      label="日本語と英語の切り替え"
      note="切り替わるのは、コンポーネントが自分で出す文と、日付と数の書き方です。渡した文（label など）は、アプリで切り替えます。"
      column
    >
      <ToggleGroup
        aria-label="言語"
        options={[
          { value: "ja", label: "日本語" },
          { value: "en", label: "English" },
        ]}
        value={locale}
        onValueChange={(next) => setLocale(next as Locale)}
      />
      <LocaleProvider locale={locale}>
        <Stack>
          <DateRangeInput
            label={isEnglish ? "Trip dates" : "出張の期間"}
            defaultValue={{ start: "2026-12-23", end: "2026-12-25" }}
            optional
          />
          <TagInput label={isEnglish ? "Tags" : "分類"} defaultValue={["travel"]} maxTags={5} />
          <FileInput
            label={isEnglish ? "Receipts" : "領収書"}
            accept=".pdf,image/*"
            multiple
            maxFiles={6}
            maxSize={20 * 1024 * 1024}
            defaultValue={RECEIPTS}
          />
          <Pager page={0} pageSize={20} total={1280} onChange={() => {}} />
        </Stack>
      </LocaleProvider>
    </DemoRow>
  );
}

/** 背景を敷く範囲。position と isolation を指定した要素の後ろに広がる */
const SCENE_AREA: CSSProperties = {
  position: "relative",
  isolation: "isolate",
  height: "13rem",
  overflow: "hidden",
  borderRadius: "var(--radius)",
  background: "var(--background)",
};

function SceneFrameDemo() {
  return (
    <DemoRow
      label="アプリの枠に敷く"
      note="AppFrame の background に渡すと、本体の後ろに広がります。ナビやヘッダーの下には出ません。文章を直に置く画面では、strength を 0.4 までにします。"
      column
    >
      <div style={{ height: "22rem", overflow: "hidden", borderRadius: "var(--radius)" }}>
        <AppFrame
          brand="設備管理"
          onHome={() => {}}
          storageKey={null}
          background={<SceneBackground strength={0.4} />}
          nav={
            <NavGroup>
              <NavItem
                label="設備"
                icon={<Wrench />}
                tone="pink"
                href="#"
                current
                onClick={(e) => e.preventDefault()}
              />
            </NavGroup>
          }
        >
          <PageHeader title="設備" icon={<Wrench />} tone="pink" description="点検の予定と、担当者を決めます。" />
          <Panel title="今月の点検">
            {EQUIPMENT.map((item) => (
              <PanelRow key={item.name} label={item.name}>
                <Text>{item.note}</Text>
              </PanelRow>
            ))}
          </Panel>
        </AppFrame>
      </div>
    </DemoRow>
  );
}

function HeaderlessDemo() {
  const [opened, setOpened] = useState(false);
  return (
    <DemoRow
      label="ヘッダーなし"
      note="ヘッダーに置く物がアプリの名前しかないときは、header を false にして、読む所を広く取ります。スマホで、開いた 1 件の下に入力欄を置く画面では、hidePhoneNav で下の並びも隠し、戻る操作を画面の中に置きます。"
      column
    >
      <div style={{ height: "18rem", overflow: "hidden", borderRadius: "var(--radius)" }}>
        <AppFrame
          header={false}
          hidePhoneNav={opened}
          storageKey={null}
          nav={
            <NavGroup>
              <NavItem
                label="設備"
                icon={<Wrench />}
                tone="pink"
                href="#"
                current
                onClick={(event) => {
                  event.preventDefault();
                  setOpened(false);
                }}
              />
              <NavItem label="設定" icon={<Settings2 />} href="#" onClick={(event) => event.preventDefault()} />
            </NavGroup>
          }
        >
          {opened ? (
            <Stack gap="md">
              <div>
                <Button variant="ghost" size="sm" onClick={() => setOpened(false)}>
                  設備の一覧に戻る
                </Button>
              </div>
              <Panel title={EQUIPMENT[0].name}>
                <Text>{EQUIPMENT[0].note}</Text>
              </Panel>
            </Stack>
          ) : (
            <Panel title="今月の点検">
              <ListItem title={EQUIPMENT[0].name} description={EQUIPMENT[0].note} onOpen={() => setOpened(true)} />
            </Panel>
          )}
        </AppFrame>
      </div>
    </DemoRow>
  );
}

function AppFrameDemos() {
  return (
    <>
      <AppFrameDemo />
      <HeaderlessDemo />
    </>
  );
}

function ScenePatternDemo() {
  return (
    <DemoRow
      label="図形の種類"
      note="pattern で指定します。形が分かるように、濃くして、ぼかしを弱めています。色はカラーテーマに合わせて変わります。"
      column
    >
      <CardGrid min={18}>
        {SCENE_NAMES.map((name) => (
          <Stack key={name} gap="sm">
            <Text>
              {name}: {SCENES[name].label}
            </Text>
            <div style={SCENE_AREA}>
              <SceneBackground pattern={name} strength={1} blur={name === "lights" ? 0 : 4} />
            </div>
          </Stack>
        ))}
      </CardGrid>
    </DemoRow>
  );
}

function SceneAdjustDemo() {
  const [pattern, setPattern] = useState<SceneName>("lights");
  const [shape, setShape] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [strength, setStrength] = useState(0.8);
  const [blur, setBlur] = useState<number | null>(null);
  // 決めた形とぼかしは、図形の種類を替えても残す。決めるまでは、種類ごとの既定を使う
  const usedShape = shapeIn(pattern, shape);
  const usedBlur = blurIn(pattern, blur);
  // 選べる形は種類ごとに違う。立体の骨組みだけは、指定しないと違う形を組み合わせる
  const scene = { pattern, shape: usedShape === "mixed" ? undefined : usedShape } as ComponentProps<
    typeof SceneBackground
  >;
  const times = (value: number) => `${value.toFixed(1)} 倍`;
  return (
    <DemoRow
      label="背景の調整"
      note="種類、形、色、大きさ、速さ、濃さ、ぼかしを変えられます。speed を 0 にすると止まり、blur を 0 にすると輪郭がくっきり出ます。"
      column
    >
      <div style={{ ...SCENE_AREA, height: "20rem" }}>
        <SceneBackground
          {...scene}
          color={color ?? undefined}
          scale={scale}
          speed={speed}
          strength={strength}
          blur={usedBlur}
        />
      </div>
      <CardGrid min={16}>
        <Select
          label="図形の種類"
          value={pattern}
          options={SCENE_NAMES.map((value) => ({ value, label: SCENES[value].label }))}
          onValueChange={setPattern}
        />
        <Select label="図形の形" value={usedShape} options={shapesOf(pattern)} onValueChange={setShape} />
        <ColorInput label="光の色" optional noneLabel="テーマの色" value={color} onValueChange={setColor} />
        <Slider label="大きさ" min={0.3} max={3} step={0.1} value={scale} onValueChange={setScale} format={times} />
        <Slider label="速さ" min={0} max={4} step={0.1} value={speed} onValueChange={setSpeed} format={times} />
        <Slider label="濃さ" min={0} max={1} step={0.05} value={strength} onValueChange={setStrength} format={String} />
        <Slider label="ぼかし" min={0} max={40} value={usedBlur} onValueChange={setBlur} format={(px) => `${px} px`} />
      </CardGrid>
    </DemoRow>
  );
}

function SceneImageDemo() {
  return (
    <DemoRow label="画像に替える" note="image に URL を渡すと、図形の代わりに画像を敷きます。画像は動きません。" column>
      <div style={SCENE_AREA}>
        <SceneBackground image={PHOTOS.lake} />
      </div>
    </DemoRow>
  );
}

function SceneDemos() {
  return (
    <>
      <SceneFrameDemo />
      <ScenePatternDemo />
      <SceneAdjustDemo />
      <SceneImageDemo />
    </>
  );
}

export const demos: DemoMap = {
  "app-frame": AppFrameDemos,
  layout: LayoutDemo,
  "list-detail": ListDetailDemo,
  "detail-pane": DetailPaneDemo,
  "side-panel": SidePanelDemo,
  splitter: SplitterDemo,
  "scene-background": SceneDemos,
  "icon-tile": IconTileDemo,
  "save-bar": SaveBarDemos,
  "change-mark": ChangeMarkDemos,
  "leave-guard": LeaveGuardPage,
  "locale-provider": LocaleDemo,
};
