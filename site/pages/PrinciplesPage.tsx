import {
  Checkbox,
  ChipGroup,
  DataTable,
  DetailPane,
  ImagePicker,
  Input,
  ListDetail,
  ListItem,
  Meter,
  NumberInput,
  Panel,
  Progress,
  Select,
  Stack,
  Switch,
  Text,
} from "@uumee/um-love-ui";
import { Compass } from "lucide-react";
import { useState } from "react";
import { PHOTOS } from "../art/photos";
import { Doc, DocSection } from "./Doc";

const KINDS = [
  { value: "photo", label: "写真" },
  { value: "video", label: "動画" },
  { value: "doc", label: "文書" },
];

function Lit() {
  const [open, setOpen] = useState("photo");
  return (
    <Panel>
      <Stack>
        <div>
          {KINDS.map((kind) => (
            <ListItem
              key={kind.value}
              title={kind.label}
              current={open === kind.value}
              onOpen={() => setOpen(kind.value)}
            />
          ))}
        </div>
        <ChipGroup aria-label="種類" defaultValue={["photo"]} options={KINDS} />
        <Switch label="自動で保存する" defaultChecked />
        <Progress label="書き出し中" value={32} max={50} note="32 / 50 枚" />
      </Stack>
    </Panel>
  );
}

const BOOKINGS = [
  { id: "a", title: "会議室 A", who: "営業部", time: "10:00" },
  { id: "b", title: "研修室", who: "総務部", time: "13:00" },
  { id: "c", title: "撮影スペース", who: "広報部", time: "15:30" },
];

function Layers() {
  const [openId, setOpenId] = useState<string | null>("b");
  const booking = BOOKINGS.find((item) => item.id === openId);
  return (
    <div style={{ height: "16rem" }}>
      <ListDetail
        detailOpen={booking !== undefined}
        onBack={() => setOpenId(null)}
        list={
          <DataTable
            label="今日の予約"
            columns={[
              { key: "title", label: "場所", render: (row) => row.title },
              { key: "time", label: "時刻", render: (row) => row.time },
            ]}
            rows={BOOKINGS}
            rowKey={(row) => row.id}
            current={openId ?? undefined}
            onOpen={(row) => setOpenId(row.id)}
          />
        }
      >
        {booking && (
          <DetailPane title={booking.title} context="今日の予約">
            <Text size="sm">
              {booking.who}が、{booking.time} から使います。
            </Text>
          </DetailPane>
        )}
      </ListDetail>
    </div>
  );
}

function Compare() {
  const [count, setCount] = useState(12);
  const [image, setImage] = useState<string | null>("ridge");
  return (
    <Panel>
      <Stack>
        <NumberInput
          label="書き出す枚数"
          value={count}
          min={0}
          max={30}
          unit="枚"
          onValueChange={(next) => setCount(next ?? 0)}
        />
        <Meter
          label="今月の書き出し"
          value={31}
          next={count === 0 ? undefined : 31 + count}
          max={50}
          warnAt={40}
          format={(value, max) => `${value} / ${max} 枚`}
        />
        <ImagePicker
          aspect="landscape"
          current={PHOTOS.coast}
          value={image}
          onValueChange={setImage}
          candidates={[
            { id: "ridge", src: PHOTOS.ridge, label: "夕方の候補" },
            { id: "snow", src: PHOTOS.snow, label: "雪の候補" },
          ]}
        />
      </Stack>
    </Panel>
  );
}

export function PrinciplesPage() {
  return (
    <Doc icon={<Compass />} tone="amber" title="デザイン原則" lead="色・光・奥行き・動きを、どこに使うかの決まりです。">
      <DocSection title="選んだものに、灯りがともる">
        <Text>
          手本は、夜の街の灯りです。いまいる所、選んでいるもの、オンのもの、進んでいるものだけを、色と光で示します。ほかの面の縁と区切りの線には、弱い光が当たるだけです。
        </Text>
        <Lit />
      </DocSection>
      <DocSection title="奥から手前へ、重ねる">
        <Text>
          画面の地、一覧、開いている 1 件、メニューの順に、明るい面を手前に重ねます。選んだ行と開いた 1
          件は、光の線でつながります。
        </Text>
        <Layers />
      </DocSection>
      <DocSection title="同じ役目は、同じ使い方">
        <Text>
          選ぶものは options と value、入力は label・description・error で書きます。1
          つ覚えると、ほかも同じように使えます。
        </Text>
        <Panel>
          <Stack>
            <Input label="名前" description="一覧に出ます。" defaultValue="冬の写真" />
            <Select label="種類" description="後から変えられます。" options={KINDS} defaultValue="photo" />
            <Checkbox label="共有する" description="メンバー全員が見られます。" />
          </Stack>
        </Panel>
      </DocSection>
      <DocSection title="決める前に、結果を見せる">
        <Text>数を変えると、決めた後の量が薄く重なります。画像の候補は、いまの画像と同じ場所で見比べられます。</Text>
        <Compare />
      </DocSection>
      <DocSection title="1 つの印は、1 つの役目だけ">
        <ul>
          <li>動きは、操作の結果に付けます。ともるときにまたたき、進むときに線を光が走ります。</li>
          <li>
            操作がなくても動き続けてよいのは、画面の奥の背景だけです。文章の邪魔にならない濃さにし、「動きを減らす」設定では止めます。
          </li>
          <li>一覧で選んだ行は、上下の線と塗り。離れて並ぶ選択肢は、縁と塗り。丸い灯りは、オンとオフです。</li>
          <li>件数は札に入れるか、線の先の右端に置きます。名前と同じ書き方で隣に並べません。</li>
          <li>塗りのボタンは、その画面でいちばん大事な操作 1 つだけに使います。</li>
          <li>状態は色だけで伝えず、文字かアイコンを添えます。</li>
        </ul>
      </DocSection>
      <DocSection title="数が増えても、横に送らせない">
        <ul>
          <li>タブが入りきらないときは、いまの名前のボタンにまとめ、一覧から選びます。</li>
          <li>表は、狭い場所では hideOrder の順に列を省きます。</li>
          <li>絞り込みが多い一覧では、左に縦に並べて、いつも見えるようにします。</li>
        </ul>
      </DocSection>
      <DocSection title="見ている所を動かさない">
        <ul>
          <li>画像は、読み込み中も失敗したときも、枠の大きさが変わりません。</li>
          <li>件数と「絞り込みを解除」は、いつも同じ場所に出ます。</li>
          <li>読み込み中のボタンは、幅が変わりません。</li>
        </ul>
      </DocSection>
    </Doc>
  );
}
