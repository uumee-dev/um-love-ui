import {
  Button,
  ContextMenu,
  CopyButton,
  IconButton,
  Menu,
  type MenuEntry,
  Panel,
  Popover,
  Pressable,
  Text,
  TextButton,
  Toggle,
  toast,
  useHotkey,
  Divider,
  TileButton,
  Toolbar,
} from "@uumee/um-love-ui";
import { Copy, Ellipsis, FileText, FolderInput, Heart, Image, Pencil, Share2, Trash2, Volume2 } from "lucide-react";
import { Bell, Download } from "lucide-react";
import { useState } from "react";
import { PHOTOS } from "../art/photos";
import { DemoRow } from "./Demo";
import type { DemoMap } from "./types";

function ButtonDemo() {
  const [isSaving, setIsSaving] = useState(false);
  const [saves, setSaves] = useState(0);
  useHotkey("mod+shift+s", () => setSaves((count) => count + 1));
  return (
    <>
      <DemoRow label="強さの 3 段" note="solid は、その画面でいちばん大事な操作 1 つだけに使います。">
        <Button variant="solid">注文を確定する</Button>
        <Button>下書きにする</Button>
        <Button variant="ghost">あとで</Button>
      </DemoRow>
      <DemoRow label="元に戻せない操作" note="danger は、どの強さにも付けられます。">
        <Button variant="solid" danger>
          削除する
        </Button>
        <Button danger icon={<Trash2 />}>
          予約を取り消す
        </Button>
        <Button variant="ghost" danger>
          外す
        </Button>
      </DemoRow>
      <DemoRow label="ショートカット" note="useHotkey で、画面のどこからでも効く操作を登録します。">
        <Button onClick={() => setSaves(saves + 1)}>記録を保存</Button>
        <p>保存した回数: {saves}</p>
      </DemoRow>
      <DemoRow label="文字だけと画像の上" note="link は文や見出しの横に、overlay は画像の上に置きます。">
        <Button variant="link">すべて選ぶ</Button>
        <Button variant="link" size="sm" icon={<Pencil />}>
          編集
        </Button>
        <div
          style={{
            display: "grid",
            placeItems: "center",
            width: "12rem",
            height: "7rem",
            background: "var(--primary)",
          }}
        >
          <Button size="sm" variant="overlay" icon={<Image />}>
            地図を開く
          </Button>
        </div>
      </DemoRow>
      <DemoRow label="サイズ">
        <Button size="xs">最小</Button>
        <Button size="sm">小</Button>
        <Button>標準</Button>
        <Button size="lg">大</Button>
      </DemoRow>
      <DemoRow
        label="寄せ方と折り返し"
        note="縦に並べる操作は start、続きのある操作は between にします。長い名前は wrap で折り返します。"
      >
        <div style={{ width: "14rem" }}>
          <Button block variant="ghost" size="sm" align="start" icon={<Pencil />}>
            予約を編集
          </Button>
          <Button block variant="ghost" size="sm" align="between" iconEnd={<Share2 />}>
            予約を共有
          </Button>
          <Button block size="sm" wrap>
            集合場所と時間を変えて、参加者の全員に知らせる
          </Button>
        </div>
      </DemoRow>
      <DemoRow label="処理中と無効" note="処理中は薄くせず、幅を変えずに読み込みの印を出します。">
        <Button variant="solid" loading>
          注文を確定する
        </Button>
        <Button loading>下書きにする</Button>
        <Button disabled>選べません</Button>
        <Button disabled render={<a href="?page=components&entry=icon-button" />}>
          移れないリンク
        </Button>
      </DemoRow>
      <DemoRow
        label="押せない理由"
        note="disabledReason を渡すと、押せない間も理由を読めます。ポインターを乗せるか、フォーカスすると出ます。"
      >
        <Button variant="solid" disabled disabledReason="招待する人を選んでください">
          招待を送る
        </Button>
        <Button disabled disabledReason="書き出しが終わると押せます" icon={<Download />}>
          まとめて保存
        </Button>
      </DemoRow>
      <DemoRow label="処理の間だけ" note="クリックした操作が終わるまで、loading を渡します。">
        <Button icon={<Pencil />} loading={isSaving} onClick={() => setIsSaving(true)}>
          予約を保存
        </Button>
        <Button variant="ghost" disabled={!isSaving} onClick={() => setIsSaving(false)}>
          処理を終える
        </Button>
      </DemoRow>
    </>
  );
}

function IconButtonDemo() {
  const [isFavorite, setIsFavorite] = useState(true);
  return (
    <>
      <DemoRow label="アイコンだけの操作" note="label は、読み上げとツールチップの両方に使います。">
        <IconButton label="共有" icon={<Share2 />} />
        <IconButton label="地図を開く" icon={<Image />} variant="outline" />
        <IconButton label="コピー" icon={<Copy />} size="sm" />
      </DemoRow>
      <DemoRow label="入れたままにする操作" note="pressed を渡すと、オンの間は灯ります。">
        <IconButton
          label={isFavorite ? "お気に入りから外す" : "お気に入りに追加"}
          icon={<Heart />}
          pressed={isFavorite}
          onClick={() => setIsFavorite(!isFavorite)}
        />
      </DemoRow>
    </>
  );
}

function CopyButtonDemo() {
  return (
    <DemoRow label="コピー" note="コピーできたことを、その場の印と名前で返します。">
      <CopyButton text="R-2026-1223-018" label="予約番号をコピー" />
      <CopyButton text="R-2026-1223-018" label="予約番号をコピー" showLabel />
    </DemoRow>
  );
}

function ToggleDemo() {
  return (
    <DemoRow label="オンとオフ" note="オンの間は、左の印が灯ります。">
      <Toggle defaultPressed icon={<Image />}>
        プレビュー
      </Toggle>
      <Toggle icon={<Volume2 />}>通知音</Toggle>
      <Toggle size="sm" hint="一度に見える件数が増えます">
        小さい表示
      </Toggle>
      <Toggle disabled>無効</Toggle>
    </DemoRow>
  );
}

function TileButtonDemo() {
  const [chosen, setChosen] = useState("10:00");
  const [names, setNames] = useState(["無地の伝票", "明細の多い伝票", "年度末の報告に使う、表と図の多いひな形"]);
  const [form, setForm] = useState("無地の伝票");
  return (
    <>
      <DemoRow label="枠で選ぶ" note="selected で選んでいる枠を示し、末尾の add で増やします。">
        {names.map((name) => (
          <TileButton key={name} selected={form === name} onClick={() => setForm(name)}>
            <FileText />
            {name}
          </TileButton>
        ))}
        <TileButton add onClick={() => setNames([...names, `ひな形 ${names.length + 1}`])}>
          追加
        </TileButton>
      </DemoRow>
      <DemoRow label="列の幅に合わせる" note="block を指定し、grid の列に並べます。" column>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "0.5rem" }}>
          {["10:00", "11:00", "13:00"].map((time) => (
            <TileButton key={time} block selected={chosen === time} onClick={() => setChosen(time)}>
              {time}
            </TileButton>
          ))}
        </div>
      </DemoRow>
    </>
  );
}

const PLACES = [
  { id: "coast", name: "冬の海", photo: PHOTOS.coast },
  { id: "forest", name: "朝の森", photo: PHOTOS.forest },
] as const;

function PressableDemo() {
  const [chosen, setChosen] = useState<string>("coast");
  return (
    <>
      <DemoRow label="選ぶ" note="pressed を渡すと、選んでいる間は縁が光ります。縁は画像の上に出ます。">
        {PLACES.map((place) => (
          <Pressable
            key={place.id}
            aria-label={place.name}
            pressed={chosen === place.id}
            onClick={() => setChosen(place.id)}
          >
            <img src={place.photo} alt="" width={160} height={100} style={{ display: "block", objectFit: "cover" }} />
          </Pressable>
        ))}
      </DemoRow>
      <DemoRow label="枠を付ける" note="frame の line は中身を 1 つにまとめる枠、dashed はまだ何もない所です。">
        <Pressable frame="line" tone="sky" onClick={() => toast.info("発送の手順を開きます")}>
          <span style={{ display: "grid", gap: "0.25rem", padding: "0.75rem", width: "14rem" }}>
            <Text as="span" bold>
              発送
            </Text>
            <Text as="span" size="sm" color="muted">
              箱に入れて、送り状を貼ります
            </Text>
          </span>
        </Pressable>
        <Pressable frame="dashed" onClick={() => toast.info("写真を選びます")}>
          <span style={{ padding: "1.5rem 2rem" }}>写真がありません</span>
        </Pressable>
      </DemoRow>
      <DemoRow label="補足を開く" note="Popover の trigger に渡せます。">
        <Popover
          title="冬の海"
          trigger={
            <Pressable aria-label="冬の海の情報">
              <img src={PHOTOS.coast} alt="" width={64} height={64} style={{ display: "block", objectFit: "cover" }} />
            </Pressable>
          }
        >
          12 月 20 日に撮影しました。
        </Popover>
      </DemoRow>
    </>
  );
}

function TextButtonDemo() {
  return (
    <>
      <DemoRow label="名前を開く" note="文字の大きさは、まわりから受け継ぎます。lines で行数を決めます。" column>
        <div style={{ maxWidth: "16rem" }}>
          <TextButton bold lines={1} onClick={() => toast.info("点検の記録を開きます")}>
            非常階段と避難経路の点検の記録
          </TextButton>
          <Text as="div" size="xs">
            <TextButton color="muted" lines={2} onClick={() => toast.info("全文を開きます")}>
              3 階の扉が重く、片手では開きません。金具の調整を頼み、終わるまでは開けたままにしています。
            </TextButton>
          </Text>
        </div>
      </DemoRow>
      <DemoRow label="文の途中" note="inline にすると、文と一緒に行をまたいで折り返します。" column>
        <Text>
          鍵は
          <TextButton inline color="primary" onClick={() => toast.info("鍵の一覧を開きます")}>
            事務室の入口にある保管箱
          </TextButton>
          から出し、使い終わったら戻します。
        </Text>
      </DemoRow>
    </>
  );
}

function ToolbarDemo() {
  const [isBold, setIsBold] = useState(false);
  return (
    <DemoRow label="操作をまとめる" note="Button・IconButton・Toggle を並べ、まとまりは縦の線で分けます。">
      <Toolbar label="文の操作">
        <Toggle size="sm" pressed={isBold} onPressedChange={setIsBold}>
          太字
        </Toggle>
        <IconButton size="sm" label="コピー" icon={<Copy />} />
        <IconButton size="sm" label="共有" icon={<Share2 />} />
        <Divider orientation="vertical" />
        <IconButton size="sm" label="削除" icon={<Trash2 />} danger />
      </Toolbar>
    </DemoRow>
  );
}

function useOrderMenu(): MenuEntry[] {
  const [isPinned, setIsPinned] = useState(true);
  const [sort, setSort] = useState("recent");
  return [
    { label: "内容を編集", icon: <Pencil />, onSelect: () => toast.info("注文を編集します") },
    { label: "請求書を開く", icon: <FileText />, href: "?page=components&entry=menu" },
    { label: "発送の記録", icon: <FolderInput />, href: "?page=components&entry=menu", disabled: true },
    {
      label: "担当を替える",
      icon: <FolderInput />,
      items: [
        { label: "受付の係", meta: "12 件", onSelect: () => toast.success("受付の係に替えました") },
        { label: "発送の係", meta: "4 件", onSelect: () => toast.success("発送の係に替えました") },
      ],
    },
    { label: "上に固定する", checked: isPinned, onCheckedChange: setIsPinned },
    "separator",
    {
      heading: "並び順",
      value: sort,
      onValueChange: setSort,
      options: [
        { value: "recent", label: "新しい順", description: "受け付けた日で並べる" },
        { value: "name", label: "名前順", meta: "五十音" },
      ],
    },
    "separator",
    { label: "取り消す", icon: <Trash2 />, danger: true, onSelect: () => toast.success("注文を取り消しました") },
  ];
}

const chosen = (label: string) => ({ label, onSelect: () => toast.info(`${label}を選びました`) });

function MenuDemo() {
  const items = useOrderMenu();
  const grouped: MenuEntry[] = [
    { heading: "この生徒", items: ["成績を開く", "出欠を開く"].map(chosen) },
    "separator",
    { heading: "この学級", items: ["全員を選ぶ", "名簿を書き出す"].map(chosen) },
  ];
  return (
    <>
      <DemoRow label="ボタンから開く" note="操作・オンとオフ・1 つを選ぶまとまりを、同じ配列に並べます。">
        <Menu trigger={<Button icon={<Ellipsis />}>操作</Button>} items={items} />
        <Menu trigger={<IconButton label="操作" icon={<Ellipsis />} />} items={items} />
      </DemoRow>
      <DemoRow label="見出しで分ける" note="heading と items で、操作のまとまりに名前を付けます。">
        <Menu trigger={<Button>対象ごとの操作</Button>} items={grouped} />
      </DemoRow>
      <DemoRow label="右クリックで開く" note="ContextMenu に、Menu と同じ配列を渡します。" column>
        <ContextMenu items={items}>
          <Panel>
            <Text bold>注文 1024 番</Text>
            <Text size="sm" color="muted">
              この面を右クリックします
            </Text>
          </Panel>
        </ContextMenu>
      </DemoRow>
    </>
  );
}

function IconButtonStateDemo() {
  const [count, setCount] = useState(3);
  const [isBusy, setIsBusy] = useState(true);
  return (
    <DemoRow label="件数と処理中の印" note="クリックすると件数が消え、処理中の点滅が切り替わります。">
      <IconButton label="通知" icon={<Bell />} count={count} onClick={() => setCount(count ? 0 : 3)} />
      <IconButton label="書き出し" icon={<Download />} busy={isBusy} onClick={() => setIsBusy(!isBusy)} />
      <IconButton label="送信待ち" icon={<Share2 />} count={2} busy variant="outline" />
      <IconButton label="コピー" icon={<Copy />} shortcut="Ctrl+C" variant="outline" />
      <IconButton
        label="削除"
        icon={<Trash2 />}
        variant="outline"
        disabled
        disabledReason="予約が入っているため、削除できません"
      />
    </DemoRow>
  );
}

function IconButtonPage() {
  return (
    <>
      <IconButtonDemo />
      <IconButtonStateDemo />
    </>
  );
}

export const demos: DemoMap = {
  button: ButtonDemo,
  "icon-button": IconButtonPage,
  "copy-button": CopyButtonDemo,
  "tile-button": TileButtonDemo,
  pressable: PressableDemo,
  "text-button": TextButtonDemo,
  toolbar: ToolbarDemo,
  toggle: ToggleDemo,
  menu: MenuDemo,
};
