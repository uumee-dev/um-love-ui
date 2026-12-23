import { addDays, type TreeNode, formatBytes, type TimelineItem, type Tone } from "@uumee/um-love-ui";
import { PEOPLE, type PersonId } from "../../art/people";
import { type PhotoId, photoShot } from "../../art/photos";

export interface Photo {
  id: string;
  title: string;
  src: string;
  folder: string;
  tags: string[];
  owner: PersonId;
  /** 追加した日（"2026-12-22" の形） */
  date: string;
  /** 撮影日 */
  taken: string;
  /** バイト */
  size: number;
  note: string;
  place: string;
  camera: string;
}

interface Shoot {
  art: PhotoId;
  folder: string;
  tags: string[];
  owner: PersonId;
  place: string;
  /** まとめて追加した日 */
  date: string;
  titles: string[];
}

/** 出かけた先ごとの写真。同じ題材の絵を、稜線や空の色を替えて作る */
const SHOOTS: Shoot[] = [
  {
    art: "coast",
    folder: "izu",
    tags: ["海"],
    owner: "suzuki",
    place: "伊豆の城ヶ崎",
    date: "2026-12-22",
    titles: ["冬の海", "防波堤の朝", "灯台への道", "波打ち際", "港の昼", "引き潮", "沖の船影"],
  },
  {
    art: "ridge",
    folder: "yatsu",
    tags: ["山", "夕景"],
    owner: "suzuki",
    place: "八ヶ岳の赤岳の北の尾根",
    date: "2026-12-21",
    titles: ["夕方の稜線", "尾根の夕焼け", "雲の上の尾根", "下山道から", "西の山並み", "日の入り前"],
  },
  {
    art: "forest",
    folder: "yatsu",
    tags: ["森"],
    owner: "tanaka",
    place: "八ヶ岳の麓の遊歩道",
    date: "2026-11-07",
    titles: ["朝の森", "霧の杉林", "沢沿いの道", "木漏れ日", "森の奥", "雨上がりの林"],
  },
  {
    art: "lake",
    folder: "town",
    tags: ["水辺"],
    owner: "tanaka",
    place: "諏訪湖",
    date: "2026-11-14",
    titles: ["湖の朝", "静かな湖面", "桟橋の先", "雨の日の湖"],
  },
  {
    art: "night",
    folder: "yatsu",
    tags: ["夜景", "山"],
    owner: "takahashi",
    place: "八ヶ岳の山小屋",
    date: "2026-12-18",
    titles: ["星空", "天の川", "月の出", "合宿 2 日目の夜に山小屋の裏から見上げた冬の大三角と観測台"],
  },
  {
    art: "field",
    folder: "town",
    tags: ["野原"],
    owner: "sato",
    place: "川沿いの畑",
    date: "2026-11-21",
    titles: ["丘の畑", "刈り入れ前", "夕方の畑"],
  },
  {
    art: "dune",
    folder: "izu",
    tags: ["砂浜"],
    owner: "suzuki",
    place: "伊豆の弓ヶ浜",
    date: "2026-12-15",
    titles: ["砂丘", "風紋", "砂の斜面", "夕日の砂丘", "足あと"],
  },
  {
    art: "snow",
    folder: "yatsu",
    tags: ["山", "雪"],
    owner: "takahashi",
    place: "八ヶ岳の高原",
    date: "2026-11-28",
    titles: ["雪原", "新雪の斜面", "凍った朝", "山小屋の手前", "白い丘"],
  },
];

const CAMERAS: Record<PersonId, string> = {
  suzuki: "ミラーレス、24 mm",
  tanaka: "ミラーレス、35 mm",
  takahashi: "一眼レフ、14 mm",
  sato: "コンパクト、28 mm",
};

const NOTES: Record<string, string> = {
  冬の海: "防波堤の先から、北に向けて撮影。表紙の候補。",
  夕方の稜線: "日が沈む 10 分前。",
  朝の森: "霧が晴れる前に撮影。",
  湖の朝: "風が出る前に撮影。",
  星空: "30 秒の露光を 12 枚重ねたもの。",
  砂丘: "風の跡が残っている朝。",
};

const MB = 1024 * 1024;

export const PHOTO_LIST: Photo[] = SHOOTS.flatMap((shoot, group) =>
  shoot.titles.map((title, n) => ({
    id: `${shoot.art}-${n}`,
    title,
    src: photoShot(shoot.art, n),
    folder: shoot.folder,
    tags: shoot.tags,
    owner: shoot.owner,
    date: shoot.date,
    taken: addDays(shoot.date, -1),
    size: Math.round((30 + ((group * 7 + n * 13) % 55) * 0.45) * MB),
    note: NOTES[title] ?? "",
    place: shoot.place,
    camera: CAMERAS[shoot.owner],
  })),
);

export const TAGS = ["海", "砂浜", "山", "森", "雪", "夕景", "夜景", "水辺", "野原"];
export const TAG_TONES: Record<string, Tone> = {
  海: "sky",
  砂浜: "orange",
  山: "violet",
  森: "emerald",
  雪: "sky",
  夕景: "pink",
  夜景: "pink",
  水辺: "sky",
  野原: "amber",
};

/** フォルダは、撮りに出かけた機会ごと。内容はタグで分ける */
export const FOLDER_NAMES: Record<string, string> = {
  all: "すべての写真",
  trip: "旅行",
  izu: "伊豆",
  yatsu: "八ヶ岳",
  town: "日帰り",
};
export const isIn = (photo: Photo, folder: string) =>
  folder === "all" || photo.folder === folder || (folder === "trip" && photo.folder !== "town");

export function folderNodes(photos: readonly Photo[]): TreeNode[] {
  const count = (id: string) => photos.filter((item) => isIn(item, id)).length;
  const node = (id: string, children?: TreeNode[]): TreeNode => ({
    id,
    name: FOLDER_NAMES[id],
    count: count(id),
    children,
  });
  return [node("all"), node("trip", [node("izu"), node("yatsu")]), node("town")];
}

/** 容量は、どの画面でも同じ書き方にする（1024 MB からは GB。小数 1 桁） */
export const size = (bytes: number) => formatBytes(bytes, true);
export const totalSize = (photos: readonly Photo[]) => photos.reduce((sum, photo) => sum + photo.size, 0);
/** 使える容量（バイト） */
export const CAPACITY = 2 * 1024 * MB;
/** サンプルの中の「今日」 */
export const TODAY = "2026-12-23";
/** 画面を操作している人 */
export const ME: PersonId = "suzuki";

/** "12 月 22 日" */
export const shortDate = (date: string) => `${dateOf(date).month} 月 ${dateOf(date).day} 日`;
const dateOf = (date: string) => {
  const [, month, day] = date.split("-").map(Number);
  return { month, day };
};

/** その月（"2026-12" の形）に追加した写真 */
export const addedIn = (photos: readonly Photo[], month: string) =>
  photos.filter((photo) => photo.date.startsWith(month));

/** 今月の増え方が続くと、容量がいっぱいになるまでの日数。今月の追加がなければ null */
export function daysUntilFull(photos: readonly Photo[]): number | null {
  const perDay = totalSize(addedIn(photos, TODAY.slice(0, 7))) / dateOf(TODAY).day;
  return perDay > 0 ? Math.max(0, Math.floor((CAPACITY - totalSize(photos)) / perDay)) : null;
}

/** この画面で行った変更 */
export interface Change {
  id: string;
  /** 同じ相手への同じ種類の変更が続くときは、1 件にまとめる */
  key: string;
  photoIds: readonly string[];
  /** 対象の名前。写真をまとめた履歴で出す（1 枚の写真の履歴では出さない） */
  target?: string;
  time: string;
  title: string;
  detail?: string;
}

/** 写真 1 枚の履歴。新しい順 */
export function historyOf(photo: Photo, changes: readonly Change[]): TimelineItem[] {
  return [
    ...changes.filter((change) => change.photoIds.includes(photo.id)).map((change) => toItem(change, false)),
    { id: `added-${photo.id}`, date: shortDate(photo.date), actor: actorOf(photo.owner), title: "写真を追加" },
  ];
}

/** 全体の履歴。追加は、同じ日に同じ人が足した分をまとめる */
export function activityOf(photos: readonly Photo[], changes: readonly Change[]): TimelineItem[] {
  const added = new Map<string, Photo[]>();
  for (const photo of photos.toSorted((a, b) => b.date.localeCompare(a.date))) {
    const key = `${photo.date}-${photo.owner}-${photo.folder}`;
    added.set(key, [...(added.get(key) ?? []), photo]);
  }
  return [
    ...changes.map((change) => toItem(change, true)),
    ...[...added].map(([id, items]) => ({
      id,
      date: shortDate(items[0].date),
      actor: actorOf(items[0].owner),
      title: `「${FOLDER_NAMES[items[0].folder]}」に ${items.length} 枚を追加`,
    })),
  ];
}

const actorOf = (id: PersonId) => ({ name: PEOPLE[id].name, tone: PEOPLE[id].tone });
const toItem = ({ id, time, title, target, detail }: Change, withTarget: boolean): TimelineItem => ({
  id,
  date: shortDate(TODAY),
  time,
  actor: actorOf(ME),
  title,
  detail: [withTarget && target, detail].filter(Boolean).join(" ") || undefined,
});
