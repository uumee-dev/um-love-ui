import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { AppFrame, NavGroup, NavItem, NavSection, NavSubItem } from "../src/components/ui/app-frame";
import { Composer } from "../src/components/ui/composer";
import { ListItem } from "../src/components/ui/list-item";

const nav = (
  <NavGroup>
    <NavItem label="Files" icon={null} href="/files" />
    <NavSection label="Places" icon={null} defaultOpen>
      <NavSubItem label="Roof" href="/roof" end="2 left" />
      <NavSubItem label="Annex" href="/annex" />
    </NavSection>
  </NavGroup>
);

test("header を false にすると、ヘッダーを出さず、移動は残す", () => {
  const html = renderToStaticMarkup(
    <AppFrame header={false} nav={nav} storageKey={null}>
      body
    </AppFrame>,
  );
  expect(html).not.toContain("<header");
  expect(html).toContain('href="/files"');
  expect(html).toContain("body");
});

test("header を省くと、これまでどおりアプリの名前を出す", () => {
  const html = renderToStaticMarkup(
    <AppFrame brand="Library" nav={nav} storageKey={null}>
      body
    </AppFrame>,
  );
  expect(html).toMatch(/<header[^>]*>.*Library/s);
});

test("NavSubItem の end は、名前の後ろに、リンクの中に出す", () => {
  const html = renderToStaticMarkup(
    <>
      <NavSubItem label="Roof" href="/roof" end="2 left" />
      <NavSubItem label="Annex" href="/annex" />
    </>,
  );
  expect(html).toMatch(/<a[^>]*href="\/roof"[^>]*>.*Roof.*2 left.*?<\/a>/s);
  // 印のない項目は、これまでと同じく名前だけ
  expect(html).toMatch(/<a[^>]*href="\/annex"[^>]*>Annex<\/a>/);
});

test("ListItem の footer は、行の中の、タイトルと同じ列に出す", () => {
  const html = renderToStaticMarkup(<ListItem title="Import" tags="tag" footer={<i>bar</i>} onOpen={() => {}} />);
  expect(html.indexOf("Import")).toBeLessThan(html.indexOf("<i>bar</i>"));
  expect(html.indexOf("tag")).toBeLessThan(html.indexOf("<i>bar</i>"));
  expect(html).toMatch(/<button[^>]*>.*<i>bar<\/i>.*<\/button>/s);
});

test("RadioGroup と CheckboxGroup のカードは、cardMin を省くと 13rem、渡すとその幅で並べる", async () => {
  const { RadioGroup } = await import("../src/components/ui/radio-group");
  const { CheckboxGroup } = await import("../src/components/ui/checkbox");
  const options = [
    { value: "a", label: "A" },
    { value: "b", label: "B" },
  ];
  for (const Group of [RadioGroup, CheckboxGroup]) {
    expect(renderToStaticMarkup(<Group cards options={options} aria-label="x" />)).toContain("min(100%, 13rem)");
    expect(renderToStaticMarkup(<Group cards cardMin={20} options={options} aria-label="x" />)).toContain(
      "min(100%, 20rem)",
    );
    expect(renderToStaticMarkup(<Group options={options} aria-label="x" />)).not.toContain("grid-template-columns");
  }
});

test("読むだけの Badge は枠を付けず、押せる Badge と操作の付いた Badge は枠を残す", async () => {
  const { Badge } = await import("../src/components/ui/badge");
  expect(renderToStaticMarkup(<Badge>Draft</Badge>)).not.toContain("tone-tile");
  expect(renderToStaticMarkup(<Badge onClick={() => {}}>Draft</Badge>)).toContain("tone-tile");
  expect(
    renderToStaticMarkup(<Badge actions={[{ label: "Remove", icon: null, onClick: () => {} }]}>Draft</Badge>),
  ).toContain("tone-tile");
});

test("ListItem の framed は、押せる行に押せる印の縁を、読むだけの行に薄い縁を付ける", () => {
  const open = renderToStaticMarkup(<ListItem framed title="A" onOpen={() => {}} />);
  expect(open).toContain("data-framed");
  expect(open).toContain("var(--control-line)");
  expect(open).not.toContain("row-glow");
  const read = renderToStaticMarkup(<ListItem framed title="A" />);
  expect(read).toContain("var(--border)");
  expect(read).not.toContain("var(--control-line)");
  expect(renderToStaticMarkup(<ListItem framed current title="A" onOpen={() => {}} />)).toContain("tone-picked");
  // 省いたときは、これまでどおり
  const plain = renderToStaticMarkup(<ListItem title="A" onOpen={() => {}} />);
  expect(plain).toContain("row-glow");
  expect(plain).not.toContain("data-framed");
});

test("ListItem の framed と unavailable を一緒に使うと、縁は点線だけになる", () => {
  const html = renderToStaticMarkup(<ListItem framed title="A" unavailable="B" onOpen={() => {}} />);
  expect(html).toContain("border-dashed");
  expect(html).not.toContain("inset_0_0_0_1px");
});

test("Composer の送信のボタンは、送れない間も枠と地を残す", () => {
  const html = renderToStaticMarkup(<Composer value="" onValueChange={() => {}} onSubmit={() => {}} />);
  const submit = html.slice(html.lastIndexOf("<button"));
  expect(submit).toContain("disabled");
  expect(submit).toContain("bg-field");
  expect(submit).toContain("var(--control-line)");
});
