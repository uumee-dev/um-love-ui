import {
  Breadcrumbs,
  Button,
  CardGrid,
  CheckboxGroup,
  Avatar,
  AvatarGroup,
  Badge,
  CommandMenu,
  DataTable,
  type DateRange,
  Empty,
  Highlight,
  IconButton,
  ListItem,
  ListToolbar,
  type Option,
  MediaCard,
  Pager,
  Progress,
  pageOf,
  SavedViews,
  SearchInput,
  ScrollArea,
  ToggleGroup,
  SelectionBar,
  RangeSlider,
  type TableColumn,
  type TableSort,
  Stack,
  Text,
  toast,
  LogList,
  type LogListHandle,
  usePaging,
  useSavedViews,
  useStoredState,
  useUrlState,
} from "@uumee/um-love-ui";
import { Download, FileText, LayoutGrid, Images, Settings2, Table2, Trash2, Package } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PEOPLE, type PersonId } from "../art/people";
import { DemoRow } from "./Demo";
import type { DemoMap } from "./types";
import styles from "./Demo.module.css";

interface Row {
  id: string;
  name: string;
  tag: string;
  views: number;
  updated: string;
}

const ROWS: Row[] = [
  { id: "projector", name: "プロジェクター", tag: "映像", views: 18, updated: "12/23" },
  { id: "speaker", name: "携帯スピーカー", tag: "音響", views: 9, updated: "12/22" },
  { id: "screen", name: "巻き取りスクリーン", tag: "映像", views: 14, updated: "12/21" },
  { id: "cart", name: "台車", tag: "運搬", views: 6, updated: "12/20" },
];

const COLUMNS: TableColumn<Row>[] = [
  { key: "name", label: "名前", canSort: true, render: (row) => row.name },
  { key: "tag", label: "分類", hideOrder: 1, render: (row) => row.tag },
  { key: "views", label: "貸し出し", align: "end", canSort: true, render: (row) => row.views },
  { key: "updated", label: "更新", align: "end", canSort: true, render: (row) => row.updated },
];
const compare = (a: string | number, b: string | number) =>
  typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), "ja");
const sorted = (rows: readonly Row[], { key, direction }: TableSort) =>
  key === "recommended"
    ? [...rows]
    : rows.toSorted((a, b) => compare(a[key as keyof Row], b[key as keyof Row]) * (direction === "asc" ? 1 : -1));

function ListToolbarDemo() {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [sort, setSort] = useState<TableSort>({ key: "updated", direction: "desc" });
  const [view, setView] = useState("table");
  const [period, setPeriod] = useState<DateRange | null>(null);
  const [views, setViews] = useState<readonly [number, number]>([0, 20]);
  const isNarrowed = views[0] > 0 || views[1] < 20;
  const shown = sorted(
    ROWS.filter((row) => row.name.includes(query) && (tag === null || row.tag === tag))
      .filter((row) => {
        const date = `2026-${row.updated.replace("/", "-")}`;
        return !period || (date >= period.start && date <= period.end);
      })
      .filter((row) => row.views >= views[0] && row.views <= views[1]),
    sort,
  );
  return (
    <DemoRow label="検索・絞り込み・並び順" note="下の一覧が、選ぶたびに変わります。" column>
      <ListToolbar
        query={query}
        onQueryChange={setQuery}
        placeholder="備品を検索"
        filters={[
          {
            id: "tag",
            label: "分類",
            value: tag,
            onValueChange: setTag,
            options: ["映像", "音響", "運搬"].map((name) => ({ value: name, label: name })),
          },
        ]}
        period={{ label: "更新日の期間", value: period, onValueChange: setPeriod }}
        extra={{
          label: "貸し出しの数",
          control: <RangeSlider label="貸し出しの数" min={0} max={20} value={views} onValueChange={setViews} />,
          summary: isNarrowed ? `${views[0]} 〜 ${views[1]} 回` : null,
          onClear: () => setViews([0, 20]),
        }}
        sort={{
          options: [
            { value: "updated", label: "更新" },
            { value: "recommended", label: "おすすめ順", directionless: true },
            { value: "name", label: "名前" },
            { value: "views", label: "貸し出しの数" },
          ],
          value: sort.key,
          direction: sort.direction,
          onChange: (key, direction) => setSort({ key, direction }),
        }}
        view={{
          options: [
            { value: "card", label: "カード", icon: <LayoutGrid /> },
            { value: "table", label: "表", icon: <Table2 /> },
          ],
          value: view,
          onValueChange: setView,
        }}
        count={shown.length}
        total={ROWS.length}
      />
      {view === "table" ? (
        <DataTable
          label="備品"
          columns={COLUMNS}
          rows={shown}
          rowKey={(row) => row.id}
          // oxlint-disable-next-line jsx-a11y/anchor-has-content -- 中身は、表と BarList が入れる
          rowLink={(row) => <a href={`#${row.id}`} />}
          empty={<Text color="muted">当てはまる備品がありません</Text>}
        />
      ) : (
        <CardGrid min={12} gap="sm">
          {shown.map((row) => (
            <MediaCard
              key={row.id}
              title={row.name}
              meta={<span>貸し出し {row.views} 回</span>}
              onOpen={() => toast.info(`${row.name}を開きます`)}
            />
          ))}
        </CardGrid>
      )}
    </DemoRow>
  );
}

const FILTERS = [
  { id: "kind", label: "書類", options: ["請求書", "領収書", "見積書"] },
  {
    id: "partner",
    label: "取引先",
    options: [
      "すみだ川物流センター",
      "青葉商事",
      "北斗工務店",
      "みなと食品",
      "さくら医院",
      "山手不動産",
      "中央印刷",
      "丸山電機",
      "西川クリーンサービス",
      "東都リース",
      "高台運送",
      "川島文具",
    ],
  },
  { id: "owner", label: "担当", options: ["佐藤", "鈴木", "田中"] },
  { id: "format", label: "形式", options: ["PDF", "CSV"] },
];

function ManyFiltersDemo() {
  const [query, setQuery] = useState("");
  const [values, setValues] = useState<Record<string, string | null>>({ partner: "すみだ川物流センター" });
  return (
    <DemoRow
      label="絞り込みが多いとき"
      note="候補が 10 件を超える絞り込みは、打って絞れます。狭い場所では「絞り込み」にまとめます。"
      column
    >
      <ListToolbar
        query={query}
        onQueryChange={setQuery}
        placeholder="経理の書類を検索"
        filters={FILTERS.map((filter) => ({
          id: filter.id,
          label: filter.label,
          value: values[filter.id] ?? null,
          onValueChange: (value) => setValues((now) => ({ ...now, [filter.id]: value })),
          options: filter.options.map((name) => ({ value: name, label: name })),
        }))}
        count={12}
        total={150}
      />
    </DemoRow>
  );
}

const KEPT = Array.from({ length: 48 }, (_, index) => ({
  id: String(index + 1),
  name: `${["青木 陽菜", "井上 大和", "上田 結衣", "遠藤 湊"][index % 4]}（${index + 1} 番）`,
  tag: ["1 組", "2 組", "1 組", "3 組"][index % 4],
}));

interface KeptListProps {
  /** 最後に開いた行。詳細から戻ったとき、その行のページと位置を出す */
  openedId: string | null;
  onOpen: (id: string) => void;
}

function KeptList({ openedId, onOpen }: KeptListProps) {
  const [{ keyword, kind }, setUrl] = useUrlState({ keyword: "", kind: "" });
  const [prefs, setPrefs] = useStoredState("um-love-ui-demo:list", { direction: "asc" as "asc" | "desc", size: 10 });
  const shown = KEPT.filter((row) => row.name.includes(keyword) && (!kind || row.tag === kind));
  if (prefs.direction === "desc") shown.reverse();
  const [page, setPage] = usePaging({
    total: shown.length,
    pageSize: prefs.size,
    resetKey: `${keyword}/${kind}/${prefs.direction}`,
    focusIndex: shown.findIndex((row) => row.id === openedId),
  });
  const list = useRef<HTMLDivElement>(null);
  // 開いた行がある一覧に戻ったら、その行が見える位置まで送る
  useEffect(() => {
    list.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "center" });
  }, []);
  return (
    <>
      <ListToolbar
        query={keyword}
        onQueryChange={(next) => setUrl({ keyword: next })}
        placeholder="名前で探す"
        filters={[
          {
            id: "kind",
            label: "組",
            value: kind || null,
            onValueChange: (next) => setUrl({ kind: next ?? "" }),
            options: ["1 組", "2 組", "3 組"].map((name) => ({ value: name, label: name })),
          },
        ]}
        sort={{
          options: [{ value: "added", label: "出席番号" }],
          value: "added",
          direction: prefs.direction,
          onChange: (_, direction) => setPrefs((now) => ({ ...now, direction })),
        }}
        count={shown.length}
        total={KEPT.length}
      />
      <div ref={list}>
        {pageOf(shown, page, prefs.size).map((row) => (
          <ListItem
            key={row.id}
            title={row.name}
            meta={row.tag}
            current={openedId === row.id}
            onOpen={() => onOpen(row.id)}
          />
        ))}
      </div>
      <Pager
        total={shown.length}
        page={page}
        pageSize={prefs.size}
        onChange={(next, size) => {
          setPage(next);
          setPrefs((now) => ({ ...now, size }));
        }}
      />
    </>
  );
}

function KeptStateDemo() {
  const [openedId, setOpenedId] = useState<string | null>(null);
  const [isDetail, setIsDetail] = useState(false);
  return (
    <DemoRow
      label="条件を残す"
      note="条件は URL と端末に残ります。行を開いて戻ると、同じページのその行に戻ります。"
      column
    >
      {isDetail ? (
        <Stack>
          <Text>{KEPT.find((row) => row.id === openedId)?.name}の詳細です。</Text>
          <div>
            <Button onClick={() => setIsDetail(false)}>一覧に戻る</Button>
          </div>
        </Stack>
      ) : (
        <KeptList
          openedId={openedId}
          onOpen={(id) => {
            setOpenedId(id);
            setIsDetail(true);
          }}
        />
      )}
    </DemoRow>
  );
}

const LISTS = {
  staff: {
    label: "社員名簿",
    unit: "人",
    group: "部署",
    groups: ["営業部", "開発部", "総務部"],
    value: "勤続年数",
    names: ["佐藤 花子", "鈴木 一郎", "田中 美咲", "高橋 健", "伊藤 直子"],
  },
  stock: {
    label: "在庫",
    unit: "点",
    group: "分類",
    groups: ["文具", "家具", "家電"],
    value: "在庫数",
    names: ["万年筆", "木の椅子", "卓上ライト", "A5 ノート", "本棚"],
  },
  bills: {
    label: "請求",
    unit: "件",
    group: "状態",
    groups: ["未払い", "支払済み", "下書き"],
    value: "金額（千円）",
    names: ["青葉商事", "北斗工務店", "みなと食品", "さくら医院", "山手不動産"],
  },
};
type ListKey = keyof typeof LISTS;

/** 一覧のコンポーネントを、呼び方と単位だけを替えて組みます */
function ListUse({ use }: { use: (typeof LISTS)[ListKey] }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [page, setPage] = useState({ index: 0, size: 5 });
  // ビューは、絞り込みを名前と一緒に持つ
  const [views, setViews] = useState<{ id: string; name: string; group: string | null }[]>([
    { id: "first", name: `${use.groups[0]}だけ`, group: use.groups[0] ?? null },
  ]);
  const [view, setView] = useState<string | null>(null);
  const applied = views.find((one) => one.id === view);
  const all = Array.from({ length: 23 }, (_, index) => ({
    id: String(index),
    name: `${use.names[index % use.names.length]} ${index + 1}`,
    group: use.groups[index % use.groups.length] ?? "",
    value: ((index * 7) % 40) + 1,
  }));
  const shown = all.filter((row) => row.name.includes(query) && (group === null || row.group === group));
  const pageRows = pageOf(shown, page.index, page.size);
  return (
    <Stack>
      <ListToolbar
        unit={use.unit}
        query={query}
        onQueryChange={setQuery}
        placeholder={`${use.label}を検索`}
        filters={[
          {
            id: "group",
            label: use.group,
            value: group,
            onValueChange: setGroup,
            options: use.groups.map((name) => ({ value: name, label: name })),
          },
        ]}
        count={shown.length}
        total={all.length}
        actions={
          <SavedViews
            noun="検索条件"
            views={views}
            value={view}
            modified={applied !== undefined && applied.group !== group}
            onValueChange={(id) => {
              setView(id);
              setGroup(views.find((one) => one.id === id)?.group ?? null);
            }}
            onCreate={(name) => {
              setViews((now) => [...now, { id: name, name, group }]);
              setView(name);
            }}
            onOverwrite={(id) => setViews((now) => now.map((one) => (one.id === id ? { ...one, group } : one)))}
            onRename={(id, name) => setViews((now) => now.map((one) => (one.id === id ? { ...one, name } : one)))}
            onDelete={(id) => {
              setViews((now) => now.filter((one) => one.id !== id));
              setView(null);
            }}
          />
        }
      />
      <DataTable
        label={use.label}
        unit={use.unit}
        columns={[
          { key: "name", label: "名前", render: (row) => row.name },
          { key: "group", label: use.group, render: (row) => row.group },
          { key: "value", label: use.value, align: "end", render: (row) => row.value },
        ]}
        rows={pageRows}
        rowKey={(row) => row.id}
        selected={selected}
        onSelectedChange={setSelected}
      />
      <SelectionBar
        unit={use.unit}
        count={selected.length}
        // ページを送ると選んだ行が見えなくなるので、表示の外の数を出す
        hidden={selected.filter((id) => !pageRows.some((row) => row.id === id)).length}
        total={pageRows.length}
        onSelectAll={() => setSelected([...new Set([...selected, ...pageRows.map((row) => row.id)])])}
        onClear={() => setSelected([])}
      >
        <Button
          size="sm"
          icon={<Download />}
          onClick={() => toast.success(`${selected.length} ${use.unit}を書き出します`)}
        >
          書き出す
        </Button>
      </SelectionBar>
      <Pager
        unit={use.unit}
        sizes={[5, 10, 20]}
        total={shown.length}
        page={page.index}
        pageSize={page.size}
        onChange={(index, size) => setPage({ index, size })}
      />
    </Stack>
  );
}

function ListUsesDemo() {
  const [key, setKey] = useState<ListKey>("staff");
  return (
    <DemoRow label="社員名簿・在庫・請求" note="同じ組み立てで、呼び方と単位だけを替えています。" column>
      <ToggleGroup
        aria-label="用途"
        options={Object.entries(LISTS).map(([value, use]) => ({ value, label: use.label }))}
        value={key}
        onValueChange={(next) => setKey(next as ListKey)}
      />
      <ListUse key={key} use={LISTS[key]} />
    </DemoRow>
  );
}

function ListToolbarPage() {
  return (
    <>
      <ListUsesDemo />
      <ListToolbarDemo />
      <KeptStateDemo />
      <ManyFiltersDemo />
    </>
  );
}

interface ViewState {
  text: string;
  group: string;
  direction: "asc" | "desc";
  layout: string;
}

const FIRST_VIEWS = [
  { id: "room", name: "会議室、新しい順", state: { text: "", group: "会議室", direction: "desc", layout: "table" } },
  { id: "car", name: "社用車のカード", state: { text: "", group: "社用車", direction: "asc", layout: "card" } },
] satisfies { id: string; name: string; state: ViewState }[];

const RESERVATIONS = Array.from({ length: 48 }, (_, index) => ({
  id: String(index + 1),
  name: `${["会議室 A", "社用車 1", "研修室", "社用車 2"][index % 4]} の予約 ${index + 1}`,
  tag: ["会議室", "社用車", "会議室", "社用車"][index % 4],
}));

function SavedViewsDemo() {
  const [{ text, group }, setUrl, isFromUrl] = useUrlState({ text: "", group: "" });
  const [prefs, setPrefs] = useStoredState("um-love-ui-demo:view-prefs", {
    direction: "asc" as ViewState["direction"],
    layout: "table",
  });
  const views = useSavedViews<ViewState>({
    key: "um-love-ui-demo:views",
    initial: FIRST_VIEWS,
    current: { text, group, ...prefs },
    isFromUrl,
    apply: ({ text, group, direction, layout }, { isOpening }) => {
      setUrl({ text, group }, { replace: isOpening });
      setPrefs({ direction, layout });
    },
  });
  const shown = RESERVATIONS.filter((row) => row.name.includes(text) && (!group || row.tag === group));
  if (prefs.direction === "desc") shown.reverse();
  return (
    <DemoRow
      label="保存したビュー"
      note="絞り込み・並び順・表示形に名前を付けます。「開いたときに表示する」を選んで、再読み込みしてください。"
      column
    >
      <ListToolbar
        query={text}
        onQueryChange={(next) => setUrl({ text: next })}
        placeholder="名前で探す"
        filters={[
          {
            id: "group",
            label: "種類",
            value: group || null,
            onValueChange: (next) => setUrl({ group: next ?? "" }),
            options: ["会議室", "社用車"].map((name) => ({ value: name, label: name })),
          },
        ]}
        sort={{
          options: [{ value: "added", label: "追加した順" }],
          value: "added",
          direction: prefs.direction,
          onChange: (_, direction) => setPrefs((now) => ({ ...now, direction })),
        }}
        view={{
          options: [
            { value: "card", label: "カード", icon: <LayoutGrid /> },
            { value: "table", label: "表", icon: <Table2 /> },
          ],
          value: prefs.layout,
          onValueChange: (layout) => setPrefs((now) => ({ ...now, layout })),
        }}
        count={shown.length}
        total={RESERVATIONS.length}
        actions={<SavedViews {...views} />}
      />
      {prefs.layout === "card" ? (
        <ScrollArea maxHeight="24rem" label="ビューの一覧">
          <CardGrid min={9} gap="sm">
            {shown.map((row) => (
              <MediaCard
                key={row.id}
                title={row.name}
                meta={<span>{row.tag}</span>}
                onOpen={() => toast.info(`${row.name}を開きます`)}
              />
            ))}
          </CardGrid>
        </ScrollArea>
      ) : (
        <DataTable
          label="ビューの一覧"
          rows={shown}
          maxHeight="24rem"
          rowKey={(row) => row.id}
          columns={[
            { key: "name", label: "名前", render: (row) => row.name },
            { key: "tag", label: "種類", render: (row) => row.tag },
          ]}
        />
      )}
    </DemoRow>
  );
}

interface BillRow {
  id: string;
  name: string;
  tags: string[];
  place: string;
  memo: string;
  size: number;
  views: number;
  updated: string;
}

const PARTNERS = ["青葉商事", "北斗工務店", "みなと食品", "山手不動産"];

const MANY: BillRow[] = Array.from({ length: 150 }, (_, index) => ({
  id: `p${index + 1}`,
  name:
    index === 2
      ? "本社ビルの空調設備の入れ替え工事と、その後の試運転にかかった費用の請求（分割の 2 回目）"
      : `請求 ${String(index + 1).padStart(3, "0")}`,
  tags: index % 3 === 0 ? ["外注", "要確認"] : ["備品"],
  place: PARTNERS[index % PARTNERS.length],
  memo: index % 4 === 0 ? "金額を確かめてから支払う" : "そのまま支払える",
  size: ((index * 7) % 50) / 10 + 1.2,
  views: (index * 37) % 400,
  updated: `12/${String((index % 23) + 1).padStart(2, "0")}`,
}));

const BILL_COLUMNS: TableColumn<BillRow>[] = [
  { key: "name", label: "名前", canSort: true, render: (row) => row.name },
  { key: "tags", label: "区分", hideOrder: 3, render: (row) => row.tags.map((tag) => <Badge key={tag}>{tag}</Badge>) },
  { key: "place", label: "取引先", hideOrder: 2, render: (row) => row.place },
  { key: "memo", label: "メモ", hideOrder: 1, wrap: true, render: (row) => row.memo },
  { key: "size", label: "金額（万円）", align: "end", canSort: true, render: (row) => row.size.toFixed(1) },
  {
    key: "views",
    label: "明細の数",
    hideOrder: 4,
    align: "end",
    canSort: true,
    render: (row) => row.views.toLocaleString(),
  },
  { key: "updated", label: "更新", hideOrder: 5, align: "end", canSort: true, render: (row) => row.updated },
];

function ManyRowsDemo() {
  const [rows, setRows] = useState(MANY);
  const [sort, setSort] = useState<TableSort>({ key: "name", direction: "asc" });
  const [selected, setSelected] = useState<string[]>([]);
  const [current, setCurrent] = useState<string>();
  const remove = (ids: readonly string[]) => {
    setRows((now) => now.filter((row) => !ids.includes(row.id)));
    setSelected((now) => now.filter((id) => !ids.includes(id)));
    toast.success(`${ids.length} 件を削除しました`, { action: { label: "元に戻す", onClick: () => setRows(MANY) } });
  };
  return (
    <DemoRow
      label="150 件と横長の表"
      note="列の名前と最初の列は残ります。狭い所では、hideOrder を渡した列を順に省きます。"
      column
    >
      <DataTable
        label="すべての請求"
        maxHeight="24rem"
        columns={BILL_COLUMNS}
        rows={rows.toSorted((a, b) => {
          const key = sort.key as "name" | "size" | "views" | "updated";
          return compare(a[key], b[key]) * (sort.direction === "asc" ? 1 : -1);
        })}
        rowKey={(row) => row.id}
        rowLabel={(row) => row.name}
        sort={sort}
        onSortChange={setSort}
        selected={selected}
        onSelectedChange={setSelected}
        current={current}
        onOpen={(row) => setCurrent(row.id)}
        rowActions={(row) => [
          { label: "開く", icon: <FileText />, onSelect: () => setCurrent(row.id) },
          { label: "削除", icon: <Trash2 />, danger: true, onSelect: () => remove([row.id]) },
        ]}
        bulkActions={(ids) => (
          <>
            <Button size="sm" icon={<Download />} onClick={() => toast.success(`${ids.length} 件を書き出しました`)}>
              書き出す
            </Button>
            <Button size="sm" danger icon={<Trash2 />} onClick={() => remove(ids)}>
              削除
            </Button>
          </>
        )}
      />
    </DemoRow>
  );
}

const HUGE: BillRow[] = Array.from({ length: 5000 }, (_, index) => ({
  ...MANY[index % MANY.length],
  id: `h${index + 1}`,
  name: `仕訳 ${String(index + 1).padStart(4, "0")}`,
}));

function HugeTableDemo() {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <DemoRow
      label="列を選んで幅を変える"
      note="5,000 行です。右端の印で列を選び、列の境目をドラッグします。Shift + クリックでまとめて選べます。"
      column
    >
      <DataTable
        label="仕訳の一覧"
        unit="行"
        columns={[
          ...BILL_COLUMNS.map((column) => ({ ...column, wrap: false })),
          { key: "memo-short", label: "確認メモ", defaultHidden: true, render: (row) => row.memo },
        ]}
        rows={HUGE}
        rowKey={(row) => row.id}
        rowLabel={(row) => row.name}
        selected={selected}
        onSelectedChange={setSelected}
        bulkActions={(ids) => (
          <Button size="sm" onClick={() => toast.success(`${ids.length} 件を書き出しました`)}>
            書き出す
          </Button>
        )}
        rowActions={(row) => [{ label: "開く", onSelect: () => toast.info(`${row.name}を開きます`) }]}
        columnPicker
        resizable
        maxHeight="24rem"
      />
    </DemoRow>
  );
}

function TableStatesDemo() {
  const [state, setState] = useState("empty");
  return (
    <DemoRow label="行がないとき" note="まだない、読み込み中、読み込めないを分けます。" column>
      <ToggleGroup
        aria-label="表の状態"
        value={state}
        onValueChange={setState}
        options={[
          { value: "empty", label: "0 件" },
          { value: "loading", label: "読み込み中" },
          { value: "error", label: "エラー" },
        ]}
      />
      <DataTable
        label="備品（状態のデモ）"
        columns={COLUMNS}
        rows={[]}
        rowKey={(row) => row.id}
        loading={state === "loading"}
        error={
          state === "error" ? (
            <Empty
              title="読み込めませんでした"
              description="接続を確かめて、もう一度試してください。"
              action={<Button onClick={() => setState("loading")}>もう一度読み込む</Button>}
            />
          ) : undefined
        }
        empty={<Empty title="備品はまだありません" description="追加すると、ここに並びます。" />}
      />
    </DemoRow>
  );
}

function DataTableDemo() {
  const [sort, setSort] = useState<TableSort>({ key: "views", direction: "desc" });
  const [selected, setSelected] = useState<string[]>(["speaker"]);
  return (
    <>
      <ListUsesDemo />
      <ManyRowsDemo />
      <HugeTableDemo />
      <TableStatesDemo />
      <DemoRow label="並べ替えと選択" note="列の名前をクリックすると、並び順が変わります。" column>
        <DataTable
          label="備品"
          columns={COLUMNS}
          rows={sorted(ROWS, sort)}
          rowKey={(row) => row.id}
          sort={sort}
          onSortChange={setSort}
          selected={selected}
          onSelectedChange={setSelected}
          onOpen={(row) => toast.info(`${row.name}を開きます`)}
        />
      </DemoRow>
      <DemoRow label="フォルダを挟む" note="spanRow は行いっぱいに、rowTools は右端にいつも出します。" column>
        <DataTable
          label="書類とフォルダ"
          columns={[
            { key: "name", label: "名前", render: (row) => row.name },
            { key: "updated", label: "更新", render: (row) => row.updated },
          ]}
          rows={[
            { id: "folder", name: "請求書", updated: "", depth: 0 },
            { id: "a", name: "12 月の請求書.pdf", updated: "12/20", depth: 1 },
            { id: "b", name: "出張の領収書.pdf", updated: "12/18", depth: 0 },
          ]}
          rowKey={(row) => row.id}
          depthOf={(row) => row.depth}
          spanRow={(row) => row.id === "folder" && <b>{row.name}</b>}
          rowTools={(row) => (
            <Button size="sm" onClick={() => toast.info(`${row.name}を開きます`)}>
              開く
            </Button>
          )}
          renderRow={(row, draw) => draw({ isPicked: row.id === "b", "data-entry": row.id })}
        />
      </DemoRow>
      <DemoRow label="合計の行" note="数の列は align を end にして、桁をそろえます。" column>
        <DataTable
          label="今月の経費"
          columns={[
            { key: "step", label: "種類", render: (row) => row.step },
            { key: "model", label: "担当", render: (row) => row.model },
            { key: "tokens", label: "金額（円）", align: "end", render: (row) => row.tokens.toLocaleString() },
          ]}
          rows={[
            { step: "交通費", model: "佐藤", tokens: 9420 },
            { step: "備品", model: "鈴木", tokens: 2310 },
            { step: "会議費", model: "佐藤", tokens: 1180 },
          ]}
          rowKey={(row) => row.step}
          total={{ step: "合計", tokens: "12,910" }}
        />
      </DemoRow>
    </>
  );
}

const RECORDS = Array.from({ length: 137 }, (_, index) => ({ id: String(index + 1), name: `在庫の品 ${index + 1}` }));

const FILES = ["12 月の請求書.pdf", "出張の領収書.pdf", "備品の見積書.pdf"];

function SelectionBarDemo() {
  const [selected, setSelected] = useState<string[]>(["12 月の請求書.pdf"]);
  return (
    <DemoRow label="まとめて操作" onPanel note="一覧の後ろに置くと、長い一覧でも下の端に残ります。" column>
      <CheckboxGroup
        label="経理の書類"
        options={FILES.map((name) => ({ value: name, label: name }))}
        value={selected}
        onValueChange={setSelected}
      />
      <SelectionBar
        count={selected.length}
        total={FILES.length}
        onSelectAll={() => setSelected(FILES)}
        onClear={() => setSelected([])}
      >
        <Button size="sm" icon={<Download />} onClick={() => toast.success(`${selected.length} 件を書き出します`)}>
          書き出す
        </Button>
      </SelectionBar>
    </DemoRow>
  );
}

const VERSIONS = [
  { name: "第 1 版", text: "受付は 9 時から 17 時までです。" },
  { name: "第 2 版", text: "受付は平日の 9 時から 17 時までです。" },
  { name: "第 3 版", text: "受付は平日の 9 時から 18 時までです。土曜は午前だけ受け付けます。" },
];

function PagerDemo() {
  const [page, setPage] = useState({ index: 0, size: 10 });
  const [version, setVersion] = useState(2);
  const [far, setFar] = useState(311);
  const [open, setOpen] = useState(0);
  return (
    <>
      <DemoRow label="一覧を送る" note="「…」をクリックすると、省いた番号から選べます。" column>
        <DataTable
          label="在庫"
          columns={[{ key: "name", label: "名前", render: (row) => row.name }]}
          rows={pageOf(RECORDS, page.index, page.size)}
          rowKey={(row) => row.id}
        />
        <Pager
          total={RECORDS.length}
          page={page.index}
          pageSize={page.size}
          onChange={(index, size) => setPage({ index, size })}
        />
      </DemoRow>
      <DemoRow label="ページが多いとき" note="200 ページを超えると、番号を書いて移れます。" column>
        <Pager total={12_480} page={far} pageSize={20} sizes={[]} onChange={setFar} />
      </DemoRow>
      <DemoRow
        label="全部の数が分からないとき"
        note="total を省いて hasNext を渡します。記録や検索の結果に使います。"
        column
      >
        <Pager page={open} pageSize={20} sizes={[]} hasNext={open < 4} onChange={setOpen} />
      </DemoRow>
      <DemoRow label="1 件ずつ送る" note="compact は短い形です。数をクリックすると、版の名前から選べます。" column>
        <Stack>
          <Pager
            compact
            label="版"
            total={VERSIONS.length}
            page={version}
            onChange={setVersion}
            nameOf={(index) => VERSIONS[index]?.name ?? ""}
          />
          <Text>
            {VERSIONS[version]?.name}: {VERSIONS[version]?.text}
          </Text>
        </Stack>
      </DemoRow>
    </>
  );
}

const face = (id: PersonId) => <Avatar name={PEOPLE[id].name} tone={PEOPLE[id].tone} size="sm" />;

function HighlightDemo() {
  const [query, setQuery] = useState("請求");
  const words = query.split(/\s+/);
  return (
    <DemoRow label="検索した語を強調" onPanel note="表のセルや本文など、どの文にも使えます。" column>
      <SearchInput value={query} onValueChange={setQuery} placeholder="語を入力" />
      <p>
        <Highlight words={words}>
          12 月分の請求書の金額が、注文書と合っていません。請求の元データを確かめます。
        </Highlight>
      </p>
    </DemoRow>
  );
}

const COMMANDS: Option[] = [
  { value: "stock", label: "在庫の一覧", icon: <Package />, group: "画面" },
  { value: "settings", label: "設定", icon: <Settings2 />, group: "画面" },
  ...(Object.keys(PEOPLE) as PersonId[]).map((id) => ({
    value: id,
    label: PEOPLE[id].name,
    description: PEOPLE[id].role,
    icon: face(id),
    group: "担当者",
  })),
];

function CommandMenuDemo() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <DemoRow label="どこからでも開く" note="画面・人・操作を、1 つの欄から選びます。">
      <Button onClick={() => setIsOpen(true)}>検索を開く</Button>
      <CommandMenu
        open={isOpen}
        onOpenChange={setIsOpen}
        options={COMMANDS}
        placeholder="画面や担当者を検索"
        onSelect={(value) => toast.info(`${COMMANDS.find((item) => item.value === value)?.label}を開きます`)}
      />
    </DemoRow>
  );
}

const MANY_COMMANDS: Option[] = Array.from({ length: 200 }, (_, index) => ({
  value: `item-${index + 1}`,
  label: `品番 A-${String(index + 1).padStart(4, "0")}`,
  group: index < 120 ? "文具" : "備品",
}));

function ManyCommandsDemo() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <DemoRow label="200 件から探す" note="中だけがスクロールし、入力欄は上に残ります。">
      <Button onClick={() => setIsOpen(true)}>品番を検索</Button>
      <CommandMenu
        open={isOpen}
        onOpenChange={setIsOpen}
        options={MANY_COMMANDS}
        placeholder="ファイル名で検索"
        onSelect={(value) => toast.info(`${value} を開きます`)}
      />
    </DemoRow>
  );
}

function FailedCommandsDemo() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [isFailed, setIsFailed] = useState(true);
  return (
    <DemoRow label="失敗とやり直し" note="searchError を渡すと文を出し、onRetry で取り直します。">
      <Button
        onClick={() => {
          setIsFailed(true);
          setIsOpen(true);
        }}
      >
        失敗した検索を開く
      </Button>
      <CommandMenu
        open={isOpen}
        onOpenChange={setIsOpen}
        options={isFailed ? [] : MANY_COMMANDS.filter((item) => item.label.includes(query)).slice(0, 20)}
        query={query}
        onQueryChange={setQuery}
        searchError={isFailed && "検索できませんでした"}
        onRetry={() => setIsFailed(false)}
        placeholder="サーバーのファイルを検索"
        onSelect={(value) => toast.info(`${value} を開きます`)}
      />
    </DemoRow>
  );
}

function CommandMenuPage() {
  return (
    <>
      <CommandMenuDemo />
      <ManyCommandsDemo />
      <FailedCommandsDemo />
    </>
  );
}

function BreadcrumbsDemo() {
  const open = (id: string) => toast.info(`${id} を開きます`);
  return (
    <DemoRow label="上に戻る道" note="5 段以上になると、間がメニューに入ります。" column>
      <Breadcrumbs
        onOpen={open}
        items={[
          { id: "学校", label: "学校" },
          { id: "2 年", label: "2 年" },
          { id: "class", label: "1 組" },
        ]}
      />
      <Breadcrumbs
        onOpen={open}
        items={["学校", "2026 年度", "2 年", "1 組", "出席の記録"].map((label) => ({ id: label, label }))}
      />
    </DemoRow>
  );
}

function SearchResultsDemo() {
  const [query, setQuery] = useState("請求");
  return (
    <DemoRow label="検索結果" onPanel note="highlight に語を渡し、文は 2 行まで出します。" column>
      <SearchInput value={query} onValueChange={setQuery} placeholder="案件と文書を検索" />
      <div>
        <ListItem
          highlight={query.split(/\s+/)}
          lines={2}
          icon={<FileText />}
          title="12 月分の請求書の金額違い"
          meta="問い合わせ"
          description="注文書は 128,000 円ですが、請求書が 132,000 円になっています。請求の元データを確かめてください。"
          onOpen={() => toast.info("請求の問い合わせを開きます")}
        />
        <ListItem
          highlight={query.split(/\s+/)}
          lines={2}
          icon={<FileText />}
          title="請求の締め日"
          meta="手順書"
          description="毎月 25 日に締め、翌月の 3 営業日までに請求書を送ります。"
          onOpen={() => toast.info("請求の手順書を開きます")}
        />
      </div>
    </DemoRow>
  );
}

function RelatedDemo() {
  return (
    <DemoRow label="関連と添付" onPanel note="行の操作は action に置き、開けないものは理由を出します。" column>
      <div style={{ maxWidth: "24rem" }}>
        <ListItem
          title="注文書_第2版.pdf"
          description="180 KB"
          icon={<FileText />}
          action={
            <IconButton
              label="ダウンロード"
              icon={<Download />}
              size="sm"
              onClick={() => toast.success("注文書_第2版.pdf を保存しました")}
            />
          }
          onOpen={() => toast.info("注文書を開きます")}
        />
        <ListItem
          title="返金の手続き"
          description="手順書"
          tags={<Badge tone="warning">確認待ち</Badge>}
          icon={<FileText />}
          onOpen={() => toast.info("返金の手順書を開きます")}
        />
        <ListItem title="見積書_旧.pdf" unavailable="削除されました" icon={<FileText />} />
        <ListItem
          title="経理の締め日（リンク）"
          description="render に a 要素を渡します"
          icon={<FileText />}
          render={<a href="#closing-day" />}
        />
      </div>
    </DemoRow>
  );
}

function InboxDemo() {
  const [current, setCurrent] = useState("sato");
  const members = Object.values(PEOPLE);
  return (
    <DemoRow label="受け取ったものの一覧" onPanel note="count はまだ対応していない件数です。" column>
      <div style={{ maxWidth: "20rem" }}>
        <ListItem
          title="経理の相談"
          description="高橋さんが 2 件書きました"
          icon={<AvatarGroup items={members} max={2} />}
          meta="18:20"
          count={2}
          countLabel="未読"
          current={current === "team"}
          onOpen={() => setCurrent("team")}
        />
        <ListItem
          title="佐藤"
          description="見積もりを直しました"
          icon={face("sato")}
          meta="昨日"
          current={current === "sato"}
          onOpen={() => setCurrent("sato")}
        />
        <ListItem title="読むだけの行" icon={<Images />} />
      </div>
    </DemoRow>
  );
}

const STEPS = [
  { id: "receive", title: "受け取り", note: "2 件", file: "inbox/receive.csv" },
  { id: "check", title: "内容の確認", note: "1 件", file: "inbox/2026-12/check-result.csv" },
];

function CompactDemo() {
  const [open, setOpen] = useState<string | null>("receive");
  return (
    <DemoRow label="狭い所と開く行" onPanel note="expanded を渡した行は、すぐ下に中身を置きます。" column>
      <div style={{ maxWidth: "16rem" }}>
        {STEPS.map((step) => (
          <div key={step.id}>
            <ListItem
              size="sm"
              title={step.title}
              meta={step.note}
              expanded={open === step.id}
              onOpen={() => setOpen(open === step.id ? null : step.id)}
            />
            {open === step.id && (
              <div style={{ paddingLeft: "1.25rem" }}>
                <ListItem size="sm" mono wrap title={step.file} onOpen={() => toast.info(`${step.file} を開きます`)} />
              </div>
            )}
          </div>
        ))}
        <ListItem size="sm" title="片付け" meta="0 件" disabled onOpen={() => {}} />
      </div>
    </DemoRow>
  );
}

function ProgressRowsDemo() {
  return (
    <DemoRow
      label="行の下の中身"
      onPanel
      note="footer は、タイトルの左の端にそろえて、行のいちばん下に出します。"
      column
    >
      <div style={{ maxWidth: "24rem" }}>
        <ListItem
          title="写真の取り込み"
          meta="今日 14:20"
          icon={<Images />}
          footer={<Progress label="写真の取り込み" value={4} max={6} barOnly />}
          description="4 / 6 枚"
          onOpen={() => toast.info("写真の取り込みを開きます")}
        />
        <ListItem
          title="請求書の書き出し"
          meta="昨日"
          icon={<FileText />}
          footer={<Progress label="請求書の書き出し" value={12} max={12} barOnly />}
          description="12 / 12 件"
          onOpen={() => toast.info("請求書の書き出しを開きます")}
        />
      </div>
    </DemoRow>
  );
}

function FramedRowsDemo() {
  const [current, setCurrent] = useState("import");
  return (
    <DemoRow
      label="1 件を面で囲む"
      onPanel
      note="文の量や、下に置く中身が行ごとに違うときは、framed で 1 件ずつを面にします。どこまでが 1 件かが、読まなくても分かります。"
      column
    >
      <div style={{ maxWidth: "26rem" }}>
        <ListItem
          framed
          wrap
          title="写真の取り込み"
          meta="今日 14:20"
          icon={<Images />}
          description="6 枚のうち 4 枚を取り込みました。残りの 2 枚は、形式を確かめています。"
          tags={<Badge tone="info">処理中</Badge>}
          footer={<Progress label="写真の取り込み" value={4} max={6} barOnly />}
          current={current === "import"}
          onOpen={() => setCurrent("import")}
        />
        <ListItem
          framed
          wrap
          title="請求書の書き出し"
          meta="昨日"
          icon={<FileText />}
          description="12 件を書き出しました。"
          tags={<Badge tone="success">完了</Badge>}
          current={current === "export"}
          onOpen={() => setCurrent("export")}
        />
        <ListItem
          framed
          wrap
          title="古い見積書の整理"
          meta="12/28"
          icon={<FileText />}
          description="3 年より前の見積書を、保管庫へ移します。移す前に、取引先ごとの件数を確かめてください。"
          current={current === "archive"}
          onOpen={() => setCurrent("archive")}
        />
        <ListItem
          framed
          title="取り込みの記録.txt"
          description="読むだけの行は、縁が薄くなります"
          icon={<FileText />}
        />
        <ListItem framed title="見積書_旧.pdf" unavailable="削除されました" icon={<FileText />} />
      </div>
    </DemoRow>
  );
}

function ListItemDemo() {
  return (
    <>
      <SearchResultsDemo />
      <RelatedDemo />
      <ProgressRowsDemo />
      <FramedRowsDemo />
      <InboxDemo />
      <CompactDemo />
    </>
  );
}

const LOG_KINDS = ["取り込み", "書き出し", "通知", "バックアップ"];
const logLine = (index: number) => ({
  id: String(index + 1),
  time: `${String(Math.floor(index / 120) % 24).padStart(2, "0")}:${String(Math.floor(index / 2) % 60).padStart(2, "0")}`,
  text: `${LOG_KINDS[index % LOG_KINDS.length]}の処理 ${index + 1} 件目${index % 97 === 0 ? " は、容量が足りず失敗しました" : " が終わりました"}`,
});

function LogListDemo() {
  const [lines, setLines] = useState(() => Array.from({ length: 2000 }, (_, index) => logLine(index)));
  const list = useRef<LogListHandle>(null);
  return (
    <DemoRow label="2,000 行のログ" note="行へ移ると追従をやめます。末尾にいる間は、増えた行に付いていきます。" column>
      <Stack>
        <div className={styles.actions}>
          <Button onClick={() => list.current?.jumpTo("971")}>失敗の行へ（971 行目）</Button>
          <Button onClick={() => list.current?.jumpTo("1")}>最初の行へ</Button>
          <Button
            onClick={() =>
              setLines((now) => [...now, ...Array.from({ length: 5 }, (_, index) => logLine(now.length + index))])
            }
          >
            5 行増やす
          </Button>
        </div>
        <LogList ref={list} label="処理のログ" items={lines} getId={(line) => line.id} height="18rem">
          {(line) => (
            <Stack direction="row">
              <Text color="muted">{line.time}</Text>
              <Text>{line.text}</Text>
            </Stack>
          )}
        </LogList>
      </Stack>
    </DemoRow>
  );
}

function SavedViewsPage() {
  return (
    <>
      <SavedViewsDemo />
      <ListUsesDemo />
    </>
  );
}

function PagerPage() {
  return (
    <>
      <PagerDemo />
      <ListUsesDemo />
    </>
  );
}

function SelectionBarPage() {
  return (
    <>
      <SelectionBarDemo />
      <ListUsesDemo />
    </>
  );
}

export const demos: DemoMap = {
  "list-toolbar": ListToolbarPage,
  "saved-views": SavedViewsPage,
  "data-table": DataTableDemo,
  "selection-bar": SelectionBarPage,
  pager: PagerPage,
  highlight: HighlightDemo,
  "command-menu": CommandMenuPage,
  breadcrumbs: BreadcrumbsDemo,
  "list-item": ListItemDemo,
  "log-list": LogListDemo,
};
