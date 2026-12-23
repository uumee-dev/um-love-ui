import {
  Avatar,
  Badge,
  BadgeList,
  Button,
  CardGrid,
  type ImageCandidate,
  ImagePicker,
  ImageView,
  ImageViewer,
  MediaCard,
  MediaPicker,
  type ViewerImage,
  CroppedImage,
  type Crop,
  Dialog,
  FileInput,
  type FileItem,
  ImageCropper,
  SearchInput,
  Stack,
  Tabs,
  Text,
  useFullScreen,
  toast,
} from "@uumee/um-love-ui";
import { Download, Trash2, DoorOpen, FileText, GraduationCap } from "lucide-react";
import { useState } from "react";
import { PHOTOS } from "../art/photos";
import { DemoRow } from "./Demo";
import type { DemoMap } from "./types";
import styles from "./Demo.module.css";

function MediaCardDemo() {
  const [picked, setPicked] = useState<string[]>(["forest"]);
  const [opened, setOpened] = useState("snow");
  const [chosen, setChosen] = useState<string[]>(["coast", "snow"]);
  const [exported, setExported] = useState<string[]>(["ridge"]);
  return (
    <>
      <DemoRow label="横長の画像" note="説明・補足・操作は、画像の下に並びます。" column>
        <CardGrid min={14}>
          <MediaCard
            title="冬の海"
            src={PHOTOS.coast}
            tone="sky"
            tags={<Badge onImage>風景</Badge>}
            description="曇りの日の海。防波堤の先から撮影"
            meta={
              <>
                <span>鈴木</span>
                <span>12 月 20 日</span>
              </>
            }
            onOpen={() => toast.info("冬の海を開きます")}
          />
          <MediaCard
            title="夕方の稜線"
            src={PHOTOS.ridge}
            tone="orange"
            description="日が沈む 10 分前"
            action={<Button onClick={() => toast.success("表紙にしました")}>表紙にする</Button>}
            onOpen={() => toast.info("夕方の稜線を開きます")}
          />
          <MediaCard
            title="名前だけの項目"
            tone="emerald"
            description="画像がないときは、タイトルの 1 文字目を出します"
          />
          <MediaCard
            title="写真部の部室"
            aspect="landscape"
            cover={
              <span style={{ display: "grid", placeItems: "center", height: "100%" }}>
                <Avatar name="佐藤" tone="violet" size="xl" />
              </span>
            }
            onOpen={() => toast.info("写真部の部室を開きます")}
          >
            <BadgeList
              max="fit"
              items={["風景", "夜景", "合宿", "文化祭", "機材"].map((label) => ({
                label,
                onClick: () => toast.info(`「${label}」で絞り込みます`),
              }))}
            />
          </MediaCard>
        </CardGrid>
      </DemoRow>
      <DemoRow
        label="選択と開いている 1 件"
        note="checked で複数を選び、current で横に詳細を出している 1 件を示します。onOpen がないカードは反応しません。"
        column
      >
        <CardGrid min={11}>
          {(["snow", "forest", "coast"] as const).map((id) => (
            <MediaCard
              key={id}
              title={{ snow: "雪原", forest: "朝の森", coast: "合宿 2 日目の朝に防波堤の先から見た冬の海" }[id]}
              src={PHOTOS[id]}
              tags={<Badge onImage>風景</Badge>}
              checked={picked.includes(id)}
              onCheckedChange={(isOn) => setPicked((now) => (isOn ? [...now, id] : now.filter((item) => item !== id)))}
              current={opened === id}
              onOpen={() => setOpened(id)}
            />
          ))}
        </CardGrid>
      </DemoRow>
      <DemoRow label="縦長と画像なし" note="書類や冊子にも使えます。説明は下に重なります。" column>
        <CardGrid min={10}>
          {[
            { title: "利用ガイド", tone: "violet" as const, note: "12 ページ" },
            { title: "料金表", tone: "sky" as const, note: "2 ページ" },
            { title: "申込書", tone: "amber" as const, note: "記入例つき" },
          ].map((item) => (
            <MediaCard
              key={item.title}
              aspect="portrait"
              title={item.title}
              tone={item.tone}
              description={item.note}
              onOpen={() => toast.info(`${item.title}を開きます`)}
            />
          ))}
        </CardGrid>
      </DemoRow>
      <DemoRow label="画像を見て選ぶ" note="選んだ順に番号が付きます。上限に達すると、ほかは選べません。" column>
        <MediaPicker
          label="表紙に並べる写真"
          unit="枚"
          max={3}
          value={chosen}
          onValueChange={setChosen}
          items={[
            { id: "coast", title: "冬の海", src: PHOTOS.coast },
            { id: "ridge", title: "夕方の稜線", src: PHOTOS.ridge },
            { id: "forest", title: "朝の森", src: PHOTOS.forest },
            { id: "dune", title: "砂丘", src: PHOTOS.dune },
            { id: "snow", title: "雪原", src: PHOTOS.snow },
          ]}
        />
      </DemoRow>
      <DemoRow label="順番のない選択" note="ordered を false にすると、番号の代わりにチェックが付きます。" column>
        <MediaPicker
          label="書き出す写真"
          unit="枚"
          ordered={false}
          value={exported}
          onValueChange={setExported}
          items={[
            { id: "coast", title: "冬の海", src: PHOTOS.coast },
            { id: "ridge", title: "夕方の稜線", src: PHOTOS.ridge, badge: <Badge onImage>修正版</Badge> },
            { id: "forest", title: "朝の森", src: PHOTOS.forest },
          ]}
        />
      </DemoRow>
    </>
  );
}

const CANDIDATES: ImageCandidate[] = [
  { id: "ridge", src: PHOTOS.ridge, label: "夕方の候補" },
  { id: "snow", src: PHOTOS.snow, label: "雪の候補" },
  { id: "making", status: "pending", progress: 64, preview: PHOTOS.dune },
  { id: "queued", status: "pending" },
  { id: "failed", status: "failed", reason: "容量が足りません" },
];

function ImageStateDemo() {
  const [state, setState] = useState<"loading" | "failed" | "done" | "removed">("loading");
  return (
    <DemoRow label="処理中と失敗" note="途中の絵と進み具合を重ねます。中止と失敗の後は、やり直しと削除を出します。">
      <div className={styles.picture}>
        <ImageView
          aspect="landscape"
          src={state === "done" ? PHOTOS.ridge : null}
          alt="書き出した画像"
          loading={state === "loading"}
          progress={64}
          preview={PHOTOS.ridge}
          onCancel={() => setState("failed")}
          error={state === "failed" ? "書き出しを中止しました" : undefined}
          onRetry={() => setState("loading")}
          onRemove={() => setState("removed")}
          empty="削除しました"
        />
      </div>
      <Button onClick={() => setState("done")}>処理を終える</Button>
      <Button onClick={() => setState("loading")}>もう一度処理する</Button>
    </DemoRow>
  );
}

function FullScreenDemo() {
  const full = useFullScreen();
  return (
    <DemoRow label="画面いっぱい" note="useFullScreen の ref を広げる要素に付け、toggle をボタンから呼びます。" column>
      <div ref={full.ref} className={styles.stage}>
        <img src={PHOTOS.dune} alt="砂丘" />
        <Button onClick={full.toggle}>{full.isFullScreen ? "元の大きさに戻す" : "画面いっぱいに見る"}</Button>
      </div>
    </DemoRow>
  );
}

/** 切り抜くと読めなくなる画像の例（縦に長い領収書と、横に長い看板） */
const svg = (width: number, height: number, body: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" font-family="sans-serif">${body}</svg>`)}`;
const RECEIPT = svg(
  300,
  720,
  `<rect width="300" height="720" fill="#fbfaf6"/><g fill="#222" font-size="22"><text x="90" y="50">領収書</text>${["用紙 A4　1,200", "封筒　480", "インク　3,960", "付箋　320", "電池　880"].map((line, i) => `<text x="30" y="${130 + i * 90}">${line}</text>`).join("")}<text x="30" y="680" font-size="28">合計　6,840 円</text></g>`,
);
const SIGN = svg(
  960,
  240,
  `<rect width="960" height="240" fill="#14532d"/><text x="480" y="150" fill="#fff" font-size="84" text-anchor="middle">北口 第二駐車場 →</text>`,
);

function ImageFitDemo() {
  return (
    <DemoRow
      label="切り抜かずに出す"
      note='fit="contain" は全体を出します。aspect には、幅 ÷ 高さの数も渡せます。'
      column
    >
      <CardGrid min={11}>
        <ImageView src={RECEIPT} alt="領収書" aspect={3 / 4} fit="contain" />
        <MediaCard title="事務用品の領収書" src={RECEIPT} aspect={3 / 4} fit="contain" meta={<span>6,840 円</span>} />
        <MediaCard title="駐車場の看板" src={SIGN} aspect={4} fit="contain" meta={<span>北口</span>} />
      </CardGrid>
    </DemoRow>
  );
}

const PAST = [
  { id: "coast", title: "冬の海", src: PHOTOS.coast },
  { id: "forest", title: "朝の森", src: PHOTOS.forest },
  { id: "dune", title: "砂丘", src: PHOTOS.dune },
  { id: "snow", title: "雪原", src: PHOTOS.snow },
];

/** 前に使った画像とアップロードから 1 枚を選ぶダイアログ。専用の部品はなく、ある部品を組み合わせる */
function ReplaceImageDemo() {
  const [image, setImage] = useState(PHOTOS.ridge);
  const [picked, setPicked] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [files, setFiles] = useState<FileItem[]>([]);
  const [url, setUrl] = useState<string | null>(null);
  const [crop, setCrop] = useState<Crop | null>(null);
  const [tab, setTab] = useState("history");
  const past = PAST.filter((item) => item.title.includes(query));
  const chosen = tab === "upload" ? url : (PAST.find((item) => item.id === picked)?.src ?? null);
  return (
    <DemoRow
      label="画像を差し替える"
      note="Dialog・Tabs・SearchInput・ImagePicker・FileInput・ImageCropper を組み合わせます。"
    >
      <div className={styles.picture}>
        <CroppedImage src={image} alt="表紙" aspect="landscape" crop={image === url ? crop : null} />
      </div>
      <Dialog
        trigger={<Button>表紙を差し替える</Button>}
        size="lg"
        title="表紙の画像"
        actions={(close) => (
          <>
            <Button onClick={close}>キャンセル</Button>
            <Button
              variant="solid"
              disabled={chosen === null}
              onClick={() => {
                if (chosen) setImage(chosen);
                close();
              }}
            >
              この画像にする
            </Button>
          </>
        )}
      >
        <Tabs
          label="画像の選び方"
          value={tab}
          onValueChange={setTab}
          items={[
            {
              value: "history",
              label: "前に使った画像",
              content: (
                <Stack>
                  <SearchInput placeholder="名前で検索" value={query} onValueChange={setQuery} />
                  {past.length > 0 ? (
                    <ImagePicker
                      aspect="landscape"
                      current={image}
                      value={picked}
                      onValueChange={setPicked}
                      candidates={past.map((item) => ({
                        id: item.id,
                        label: item.title,
                        src: item.src,
                      }))}
                    />
                  ) : (
                    <Text color="muted">当てはまる画像がありません</Text>
                  )}
                </Stack>
              ),
            },
            {
              value: "upload",
              label: "アップロード",
              content: (
                <Stack>
                  <FileInput
                    accept="image/*"
                    value={files}
                    onValueChange={(next) => {
                      setFiles(next);
                      const file = next[0]?.file;
                      setUrl(file ? URL.createObjectURL(file) : null);
                      setCrop(null);
                    }}
                  />
                  {url && (
                    <ImageCropper src={url} alt="選んだ画像" aspect="landscape" value={crop} onValueChange={setCrop} />
                  )}
                </Stack>
              ),
            },
          ]}
        />
      </Dialog>
    </DemoRow>
  );
}

function ImagePickerDemo() {
  const [value, setValue] = useState<string | null>("ridge");
  const [candidates, setCandidates] = useState(CANDIDATES);
  const drop = (id: string) => setCandidates((now) => now.filter((item) => item.id !== id));
  const retry = (id: string) =>
    setCandidates((now) => now.map((item) => (item.id === id ? { id, status: "pending" as const } : item)));
  return (
    <DemoRow label="候補から選ぶ" note="「いまの画像と比べる」で、同じ場所に前の画像を出して見比べます。" column>
      <ImagePicker
        aspect="landscape"
        candidates={candidates}
        value={value}
        onValueChange={setValue}
        current={PHOTOS.coast}
        onRetry={retry}
        onCancel={drop}
        onRemove={drop}
        footer={
          <Button variant="solid" disabled={value === null}>
            この画像にする
          </Button>
        }
      />
    </DemoRow>
  );
}

const SHOTS: ViewerImage[] = [
  { src: PHOTOS.coast, alt: "冬の海", caption: "12 月 20 日、4032 × 3024" },
  { src: PHOTOS.forest, alt: "朝の森", caption: "12 月 21 日、4032 × 3024" },
  { src: PHOTOS.dune, alt: "砂丘", caption: "12 月 22 日、4032 × 3024" },
];

function ImageViewDemo() {
  const [index, setIndex] = useState<number | null>(null);
  return (
    <>
      <DemoRow label="クリックで拡大" note="開いたまま、前後の画像に送れます。" column>
        <CardGrid min={11}>
          {SHOTS.map((shot, at) => (
            <ImageView key={shot.src} aspect="landscape" src={shot.src} alt={shot.alt} onOpen={() => setIndex(at)} />
          ))}
        </CardGrid>
        <ImageViewer
          images={SHOTS}
          index={index}
          onIndexChange={setIndex}
          actions={() => (
            <Button variant="solid" onClick={() => setIndex(null)}>
              この画像にする
            </Button>
          )}
        />
      </DemoRow>
      <DemoRow label="ない・途中・失敗" note="どの状態でも、枠の大きさは変わりません。" column>
        <CardGrid min={9}>
          <ImageView src={null} alt="表紙" aspect="square" empty="まだ画像がありません" />
          <ImageView src={PHOTOS.snow} alt="雪原" aspect="square" loading />
          <ImageView src={null} alt="表紙" aspect="square" loading badge={<Badge onImage>1 枚目</Badge>} />
          <ImageView src="/not-found.png" alt="消えた画像" aspect="square" />
        </CardGrid>
      </DemoRow>
    </>
  );
}

function ImageCropperDemo() {
  const [crop, setCrop] = useState<Crop | null>(null);
  const [draft, setDraft] = useState<Crop | null>(null);
  return (
    <>
      <DemoRow label="範囲を決める" note="引きずって運び、つまむかホイールかつまみで拡大します。" column>
        <ImageCropper src={PHOTOS.coast} alt="冬の海" aspect="landscape" onValueChange={setDraft} />
        <Stack>
          <Text color="muted">
            {draft
              ? `左 ${Math.round(draft.x * 100)}%、上 ${Math.round(draft.y * 100)}%、幅 ${Math.round(draft.width * 100)}%、高さ ${Math.round(draft.height * 100)}%`
              : "中央"}
          </Text>
        </Stack>
      </DemoRow>
      <DemoRow label="前の範囲から直す" note="defaultValue に前の値を渡します。結果は CroppedImage で出します。">
        <Dialog
          trigger={<Button>アイコンの範囲を直す</Button>}
          size="sm"
          title="アイコンの範囲"
          onOpenChange={() => setDraft(crop)}
          actions={(close) => (
            <>
              <Button onClick={close}>キャンセル</Button>
              <Button
                variant="solid"
                onClick={() => {
                  setCrop(draft);
                  close();
                }}
              >
                この範囲にする
              </Button>
            </>
          )}
        >
          <ImageCropper src={PHOTOS.ridge} alt="稜線" round defaultValue={crop} onValueChange={setDraft} />
        </Dialog>
        <div className={styles.round}>
          <CroppedImage src={PHOTOS.ridge} alt="いまのアイコン" crop={crop} round />
        </div>
      </DemoRow>
    </>
  );
}

const VERSIONS: ImageCandidate[] = [
  { id: "v2", src: PHOTOS.forest, label: "第 2 版", caption: "12 月 21 日に撮り直した写真" },
  { id: "v3", src: PHOTOS.dune, label: "第 3 版", caption: "明るさを直し、左の電線を消した写真" },
];

function VersionCompareDemo() {
  const [value, setValue] = useState<string | null>("v3");
  const [published, setPublished] = useState(PHOTOS.coast);
  const chosen = VERSIONS.find((item) => item.id === value);
  return (
    <DemoRow label="版を見比べて採る" note="呼び方は currentLabel と chosenLabel で変えます。" column>
      <ImagePicker
        candidates={VERSIONS}
        value={value}
        onValueChange={setValue}
        current={published}
        currentLabel="公開中の版"
        chosenLabel="差し替える版"
        compareLabel="公開中の版と比べる"
        label="版の一覧"
        footer={
          <Button
            variant="solid"
            disabled={chosen === undefined || !("src" in chosen) || chosen.src === published}
            onClick={() => chosen && "src" in chosen && setPublished(chosen.src)}
          >
            この版を公開する
          </Button>
        }
      />
    </DemoRow>
  );
}

function ImagePickerPage() {
  return (
    <>
      <VersionCompareDemo />
      <ImagePickerDemo />
      <ReplaceImageDemo />
    </>
  );
}

function ImageViewPage() {
  return (
    <>
      <ImageViewDemo />
      <ImageFitDemo />
      <ImageStateDemo />
      <FullScreenDemo />
    </>
  );
}

function CardMenuDemo() {
  const [picked, setPicked] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const remove = () => {
    setIsDeleted(true);
    toast.success("「冬の海」を削除しました", { action: { label: "元に戻す", onClick: () => setIsDeleted(false) } });
  };
  if (isDeleted)
    return (
      <DemoRow label="右上の操作" note="削除は、通知から取り消せます。" column>
        <Button onClick={() => setIsDeleted(false)}>削除した写真を戻す</Button>
      </DemoRow>
    );
  return (
    <DemoRow label="右上の操作" note="「…」から、この 1 枚の操作を選びます。チェックボックスと並びます。" column>
      <CardGrid min={14}>
        <MediaCard
          title="冬の海"
          src={PHOTOS.coast}
          tags={<Badge onImage>風景</Badge>}
          checked={picked}
          onCheckedChange={setPicked}
          onOpen={() => toast.info("冬の海を開きます")}
          menu={[
            { label: "書き出す", icon: <Download />, onSelect: () => toast.success("「冬の海」を書き出しました") },
            "separator",
            { label: "削除", icon: <Trash2 />, danger: true, onSelect: remove },
          ]}
        />
      </CardGrid>
    </DemoRow>
  );
}

function IconCardDemo() {
  return (
    <DemoRow label="画像のないもの" note="icon で形を渡します。書類・設備・講座などに使えます。" column>
      <CardGrid min={11}>
        <MediaCard
          title="就業規則.pdf"
          icon={<FileText />}
          meta={<span>2.1 MB</span>}
          onOpen={() => toast.info("就業規則.pdf を開きます")}
        />
        <MediaCard
          title="会議室 A"
          icon={<DoorOpen />}
          tone="sky"
          meta={<span>定員 8 人</span>}
          onOpen={() => toast.info("会議室 A を開きます")}
        />
        <MediaCard
          title="情報の扱いの研修"
          icon={<GraduationCap />}
          tone="violet"
          meta={<span>45 分</span>}
          onOpen={() => toast.info("研修を開きます")}
        />
      </CardGrid>
    </DemoRow>
  );
}

function MediaCardPage() {
  return (
    <>
      <IconCardDemo />
      <MediaCardDemo />
      <CardMenuDemo />
    </>
  );
}

export const demos: DemoMap = {
  "media-card": MediaCardPage,
  "image-picker": ImagePickerPage,
  "image-view": ImageViewPage,
  "image-cropper": ImageCropperDemo,
};
