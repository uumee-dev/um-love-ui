import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  ActivityFeed,
  ActivityLog,
  AnnotatedText,
  BadgeList,
  BarList,
  Calendar,
  ChangeMark,
  ClosableTabs,
  ColorInput,
  Combobox,
  Composer,
  CopyButton,
  DataTable,
  DateInput,
  DateRangeInput,
  DescriptionList,
  EditableText,
  FileInput,
  FlowDiagram,
  IconButton,
  InlineEdit,
  Input,
  ListItem,
  ListToolbar,
  LoadState,
  type Locale,
  LocaleProvider,
  LogList,
  Markdown,
  MediaPicker,
  MessageList,
  Meter,
  NumberInput,
  Pager,
  RangeSlider,
  ReorderList,
  SaveBar,
  SearchInput,
  Select,
  SelectionBar,
  Spinner,
  Stat,
  Steps,
  SwitchCard,
  SuggestionList,
  Tabs,
  TagInput,
  TaskList,
  TextDiff,
  THEMES,
  themesIn,
  TimeInput,
  Timeline,
  TreeView,
} from "../src";
import { formatPeriod } from "../src/lib/date";
import { acceptLabel, sortFiles } from "../src/lib/file";
import { en } from "../src/locale/en";
import { ja } from "../src/locale/ja";
import { unitFor } from "../src/locale/unit";

const JAPANESE = /[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]/;
const none = () => {};

const render = (element: ReactElement, locale?: Locale) =>
  renderToStaticMarkup(locale ? <LocaleProvider locale={locale}>{element}</LocaleProvider> : element);
/** タグと、React が文字のつなぎ目に入れる印を外した、画面の文字 */
const textOf = (element: ReactElement, locale?: Locale) => render(element, locale).replace(/<[^>]*>/g, "");

/** 辞書の文をすべて並べる。関数は、書いてあるとおりの中身を見る */
function texts(node: unknown, path = ""): [string, string][] {
  if (typeof node === "string") return [[path, node]];
  if (typeof node === "function") return [[path, String(node)]];
  if (typeof node !== "object" || node === null) return [];
  return Object.entries(node).flatMap(([key, value]) => texts(value, path ? `${path}.${key}` : key));
}

describe("英語の辞書", () => {
  it("日本語が残っていない", () => {
    expect(texts(en).length).toBeGreaterThan(300);
    expect(texts(en).filter(([, text]) => JAPANESE.test(text))).toEqual([]);
  });
  it("件数に合わせて、単数と複数を分ける", () => {
    expect([1, 2].map(en.taskList.steps)).toEqual(["1 step", "2 steps"]);
    expect([1, 3].map(en.dateRangeInput.nights)).toEqual(["1 night", "3 nights"]);
    expect([0, 1, 2].map((count) => unitFor(en.unit, count))).toEqual(["items", "item", "items"]);
    expect(unitFor("件", 2)).toBe("件");
    expect(["view", "query", "search"].map(en.savedViews.saved)).toEqual([
      "Saved views",
      "Saved queries",
      "Saved searches",
    ]);
  });
});

const options = [{ value: "a", label: "Alpha" }];
/** 渡す文をすべて英語にしたコンポーネント。英語の画面に日本語が混ざらないことを確かめる */
const SCREENS: Record<string, ReactElement> = {
  AnnotatedText: createElement(AnnotatedText, {
    text: "Hello",
    categories: [{ id: "a", label: "Tone", tone: "pink" }],
    annotations: [{ category: "a", quote: "Hello" }],
  }),
  BadgeList: createElement(BadgeList, { items: ["a", "b", "c", "d"].map((label) => ({ label })), max: 2 }),
  BarList: createElement(BarList, {
    items: [1, 2, 3].map((value) => ({ id: `${value}`, label: `${value}`, value })),
    limit: 1,
    label: "Sales",
  }),
  BarListEmpty: createElement(BarList, { items: [], label: "Sales" }),
  Calendar: createElement(Calendar, { defaultValue: "2026-12-23", marks: { "2026-12-24": 1, "2026-12-25": true } }),
  ClosableTabs: createElement(ClosableTabs, {
    items: [{ id: "a", label: "A", content: "a", errors: 2 }],
    onClose: none,
    onAdd: none,
  }),
  ColorInput: createElement(ColorInput, { label: "Color", value: null, optional: true }),
  Combobox: createElement(Combobox, { label: "Pick", options, defaultValue: "a", optional: true }),
  Composer: createElement(Composer, { value: "", onValueChange: none, onSubmit: none }),
  CopyButton: createElement(CopyButton, { text: "a" }),
  DataTable: createElement(DataTable<{ id: string; name: string }>, {
    rows: [{ id: "a", name: "Alpha" }],
    columns: [{ key: "name", label: "Name", render: (row) => row.name }],
    rowKey: (row) => row.id,
    label: "Files",
    selected: [],
    onSelectedChange: none,
  }),
  DateInput: createElement(DateInput, { label: "Date", optional: true }),
  DateRangeInput: createElement(DateRangeInput, {
    label: "Dates",
    defaultValue: { start: "2026-12-23", end: "2026-12-25" },
    optional: true,
  }),
  DescriptionList: createElement(DescriptionList, { items: [{ label: "Owner", value: null, copy: "a" }] }),
  EditableText: createElement(EditableText, { label: "Memo", value: "", onSave: none }),
  FileInput: createElement(FileInput, {
    label: "Files",
    multiple: true,
    accept: "image/*",
    maxFiles: 3,
    maxSize: 1024,
    defaultValue: [{ id: "a", name: "a.png", size: 10, status: "waiting" }],
  }),
  FlowDiagram: createElement(FlowDiagram, { steps: [{ id: "a", title: "Build", status: "done" }] }),
  IconButton: createElement(IconButton, { label: "Inbox", icon: null, count: 2, busy: true }),
  InlineEdit: createElement(InlineEdit, { label: "Name", value: "", onSave: none }),
  Input: createElement(Input, { label: "Password", type: "password", optional: true }),
  ListItem: createElement(ListItem, { title: "Alpha", count: 2 }),
  ListToolbar: createElement(ListToolbar, {
    query: "a",
    onQueryChange: none,
    placeholder: "Search",
    count: 1,
    total: 9,
    sort: { options, value: "a", direction: "asc", onChange: none },
  }),
  LoadState: (
    <LoadState isEmpty={false} error="Offline" onRetry={none}>
      {null}
    </LoadState>
  ),
  LoadStateLoading: (
    <LoadState isEmpty loading>
      {null}
    </LoadState>
  ),
  LogList: (
    <LogList items={[]} label="Log" getId={String}>
      {String}
    </LogList>
  ),
  MediaPicker: createElement(MediaPicker, {
    items: [],
    value: ["a"],
    onValueChange: none,
    max: 3,
    label: "Photos",
  }),
  ActivityLog: createElement(
    ActivityFeed,
    null,
    createElement(ActivityLog, {
      entries: [{ id: 1, label: "Edit", target: "a.json", added: 2, removed: 1 }],
      summary: (entries) => `${entries.length} steps`,
      live: true,
    }),
  ),
  Markdown: createElement(Markdown, null, "- [x] Done\n- [ ] Next\n\n```sh\nls\n```"),
  MessageList: createElement(MessageList),
  Meter: createElement(Meter, { label: "Storage", value: 10, max: 10 }),
  NumberInput: createElement(NumberInput, { label: "Count", defaultValue: 1200 }),
  Pager: createElement(Pager, { page: 0, pageSize: 20, total: 1280, onChange: none }),
  RangeSlider: createElement(RangeSlider, { label: "Price", defaultValue: [1, 2] }),
  ReorderList: createElement(ReorderList, {
    label: "Order",
    items: ["a", "b"],
    keyOf: String,
    nameOf: String,
    onChange: none,
    onRemove: none,
  }),
  ChangeMark: (
    <ChangeMark changed onRevert={none} label="Note">
      Hello
    </ChangeMark>
  ),
  SwitchCard: createElement(SwitchCard, { title: "Backup", icon: "B", checked: true, count: 2, status: "Saved" }),
  SaveBar: createElement(SaveBar, { changes: 2, onSave: none, onReset: none }),
  SearchInput: createElement(SearchInput, { value: "a", onValueChange: none, placeholder: "Search" }),
  Select: createElement(Select, { label: "Pick", options }),
  SelectionBar: createElement(SelectionBar, {
    count: 3,
    hidden: 1,
    total: 9,
    onSelectAll: none,
    onClear: none,
  }),
  Spinner: createElement(Spinner),
  Stat: createElement(Stat, { label: "Errors", value: 12, previous: 14, better: "down", goal: 10 }),
  Steps: createElement(Steps, {
    label: "Setup",
    steps: [
      { id: "a", label: "A" },
      { id: "b", label: "B" },
    ],
    current: 1,
  }),
  SuggestionList: createElement(SuggestionList, { items: ["a"], onSelect: none, onRefresh: none }),
  Tabs: createElement(Tabs, { items: [{ value: "a", label: "A", content: "a", count: 2 }], label: "Views" }),
  TagInput: createElement(TagInput, { label: "Tags", defaultValue: ["a"], maxTags: 1, suggestions: ["b"] }),
  TaskList: createElement(TaskList, {
    tasks: [
      { id: "a", label: "Upload", status: "failed", steps: [{ id: "s", label: "Send", status: "failed" }] },
      { id: "b", label: "Resize", status: "running" },
    ],
    onCancel: none,
    onRetry: none,
  }),
  TaskListEmpty: createElement(TaskList, { tasks: [] }),
  TextDiff: createElement(TextDiff, {
    title: "Config",
    before: "a\nb\nc\nd\ne\nf\ng\nh",
    after: "a\nb\nc\nd\ne\nf\ng\nX",
  }),
  TimeInput: createElement(TimeInput, { label: "Time", optional: true }),
  Timeline: createElement(Timeline, { label: "History", items: [] }),
  TreeView: createElement(TreeView, { nodes: [], value: null, onValueChange: none }),
};

describe("LocaleProvider", () => {
  it.each(Object.entries(SCREENS))("%s は、英語にすると日本語を出さない", (_, element) => {
    expect(render(element, "en")).not.toMatch(JAPANESE);
  });
  it("包まないときと ja は、同じ日本語になる", () => {
    for (const [name, element] of Object.entries(SCREENS))
      // useId の値は、包む数で変わる
      expect(textOf(element, "ja"), name).toBe(textOf(element));
    expect(textOf(SCREENS.SelectionBar)).toBe("3 件を選択中うち 1 件は表示の外9 件すべてを選択選択を解除");
    expect(textOf(SCREENS.SaveBar)).toContain("保存していない変更が 2 件あります");
  });
  it("英語は、数と語の順と空白が正しい", () => {
    expect(textOf(SCREENS.SelectionBar, "en")).toBe("3 items selected1 not shownSelect all 9 itemsClear selection");
    expect(textOf(SCREENS.SaveBar, "en")).toContain("2 unsaved changes");
    expect(textOf(createElement(SaveBar, { changes: 1, onSave: none, onReset: none }), "en")).toContain(
      "1 unsaved changeDiscard",
    );
    expect(textOf(SCREENS.Stat, "en")).toContain("Goal 10 or less");
    expect(render(SCREENS.IconButton, "en")).toContain('aria-label="Inbox, 2 items, in progress"');
  });
  it("渡した文は、言語に関係なくそのまま出す", () => {
    const element = createElement(CopyButton, { text: "a", label: "URL をコピー", showLabel: true });
    expect(textOf(element, "en")).toBe("URL をコピーURL をコピーCopied");
  });
  it("日付と数は、言語の書き方にする", () => {
    const period = createElement(DateRangeInput, { defaultValue: { start: "2026-12-23", end: "2026-12-25" } });
    expect(textOf(period)).toContain("2026/12/23 〜 12/25（3 日間）");
    expect(textOf(period, "en")).toContain("12/23/2026 – 12/25/2026 (3 days)");
  });
});

describe("React の外の文", () => {
  it("文言を渡さないときは日本語、渡すとその言語にする", () => {
    const files = [{ name: "a.txt", size: 1 }];
    const reason = (words?: typeof ja) =>
      sortFiles(files, [], { accept: "image/*,.pdf" }, words).rejected.map((item) => item.reason);
    expect(reason()).toEqual(["この形式は使えません（使える形式: 画像、.pdf）"]);
    expect(reason(en)).toEqual(["This type isn’t supported (accepted: images, .pdf)"]);
    expect(acceptLabel("image/*", en)).toBe("images");
    expect(sortFiles(files, [], { maxFiles: 0 }, en).rejected[0].reason).toBe("You can add up to 0 files");
    expect(formatPeriod("2026-12-01", "2026-12-03", en.tag, en.range)).toBe("12/01/2026 – 12/03/2026");
  });
  it("カラーテーマの名前", () => {
    expect(themesIn("ja")).toEqual(THEMES);
    expect(themesIn("en").map((theme) => theme.label)).toEqual(["Night", "Navy", "Cherry", "Ink"]);
  });
});
