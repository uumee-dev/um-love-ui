import type { SCENES } from "./scenes";

/** 時刻は、その日の 0:00 からの分。日付をまたいだ後も足し続ける（翌 2:00 は 26 × 60） */
const at = (hour: number, minute = 0) => hour * 60 + minute;

/** サンプルの中の「いま」 */
export const NOW = at(22, 30);
/** 選べるいちばん遅い時刻 */
export const DAWN = at(29);
/** 閉まる何分前まで入れるか */
const LAST_ENTRY = 30;
/** 着くのが遅れても、席を空けておく時間 */
export const HOLD = 15;

export const clock = (time: number) => `${Math.floor(time / 60) % 24}:${String(time % 60).padStart(2, "0")}`;

/** 「3 時間 30 分」 */
export function span(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours > 0 && `${hours} 時間`, (rest > 0 || hours === 0) && `${rest} 分`].filter(Boolean).join(" ");
}

export type Kind = "drink" | "eat" | "watch" | "rest";
export const KINDS: Record<Kind, string> = { drink: "飲む", eat: "食べる", watch: "観る", rest: "休む" };

export interface Place {
  id: keyof typeof SCENES;
  name: string;
  kind: Kind;
  note: string;
  open: number;
  close: number;
  /** いまいる所から歩く時間（分） */
  walk: number;
  price: string;
  /** 取れる席の数。席を取らずに入る店は null */
  seats: number | null;
}

export const PLACES: Place[] = [
  {
    id: "blue",
    name: "BAR 青灯",
    kind: "drink",
    note: "カウンターだけの 8 席。迷ったら、今日の気分を話すと 1 杯目を決めてくれます。",
    open: at(19),
    close: at(26),
    walk: 4,
    price: "1,500〜3,000 円",
    seats: 3,
  },
  {
    id: "stall",
    name: "屋台 まる",
    kind: "eat",
    note: "雨の日も同じ角に出ています。中華そばと、ゆで卵だけ。",
    open: at(20),
    close: at(27),
    walk: 3,
    price: "800〜1,200 円",
    seats: 2,
  },
  {
    id: "basement",
    name: "LIVE 地下一階",
    kind: "watch",
    note: "今夜は 2 組。2 組目は 23:30 からで、途中からでも入れます。",
    open: at(18),
    close: at(25),
    walk: 6,
    price: "2,500 円と飲み物",
    seats: 12,
  },
  {
    id: "monday",
    name: "喫茶 月曜日",
    kind: "rest",
    note: "始発を待つ人のための店。深煎りと、厚いトースト。",
    open: at(21),
    close: at(29),
    walk: 8,
    price: "600〜1,400 円",
    seats: 5,
  },
  {
    id: "cinema",
    name: "名画座 みなと",
    kind: "watch",
    note: "最後の回は 0:10 から。終わると 2 時を過ぎます。",
    open: at(10),
    close: at(26, 30),
    walk: 9,
    price: "1,400 円",
    seats: 40,
  },
  {
    id: "disc",
    name: "針溝",
    kind: "drink",
    note: "かかるのはレコードだけ。聴きたい 1 枚を持って行くと、かけてくれます。",
    open: at(20),
    close: at(27),
    walk: 7,
    price: "1,200〜2,800 円",
    seats: 4,
  },
  {
    id: "roof",
    name: "屋上 BAR",
    kind: "drink",
    note: "線路の向こうまで見えます。膝掛けを貸してくれます。",
    open: at(17),
    close: at(24),
    walk: 5,
    price: "1,000〜2,500 円",
    seats: 6,
  },
  {
    id: "oden",
    name: "おでん 横丁",
    kind: "eat",
    note: "提灯の並ぶ路地の 3 軒目。大根は、日付が変わる頃がいちばん染みています。",
    open: at(18),
    close: at(28),
    walk: 6,
    price: "1,000〜2,000 円",
    seats: 1,
  },
  {
    id: "bath",
    name: "松湯",
    kind: "rest",
    note: "手ぶらで入れる銭湯。上がった後は、2 階で横になれます。",
    open: at(15),
    close: at(25),
    walk: 11,
    price: "550 円",
    seats: null,
  },
  {
    id: "kitchen",
    name: "洋食食堂",
    kind: "eat",
    note: "オムライスと、煮込みハンバーグ。遅い時間の夕飯に。",
    open: at(17),
    close: at(24, 30),
    walk: 5,
    price: "1,100〜1,900 円",
    seats: 0,
  },
  {
    id: "books",
    name: "夜の古書店",
    kind: "rest",
    note: "日付が変わるまで開いています。奥に、座って読める椅子が 2 つ。",
    open: at(14),
    close: at(24),
    walk: 7,
    price: "300 円から",
    seats: null,
  },
  {
    id: "bread",
    name: "朝のパン",
    kind: "eat",
    note: "始発の前に、最初の釜が開きます。クリームパンは 10 分でなくなります。",
    open: at(28),
    close: at(34),
    walk: 10,
    price: "180〜420 円",
    seats: null,
  },
];

export const isOpen = (place: Place, time: number) => place.open <= time && time < place.close;

/** その時刻に出る（いまなら、いま歩き出す）として、店に着く時刻 */
const arrivalOf = (place: Place, time: number) => (time === NOW ? NOW + place.walk : time);

/** 店にいられる時間（分）。着く頃には入れないときは 0 */
export function stayOf(place: Place, time: number) {
  const arrival = arrivalOf(place, time);
  if (!isOpen(place, arrival) || arrival > place.close - LAST_ENTRY) return 0;
  return place.close - arrival;
}

/** 席を取れる時刻。歩いて間に合う最初の区切りから、最後に入れる時刻まで、30 分ごと */
export function arrivalTimes(place: Place) {
  const first = Math.ceil(Math.max(NOW + place.walk, place.open) / 30) * 30;
  const count = Math.floor((place.close - LAST_ENTRY - first) / 30) + 1;
  return Array.from({ length: Math.max(0, count) }, (_, index) => first + index * 30);
}

/** 閉まっている間に出す文 */
export const closedText = (place: Place, time: number) =>
  time < place.open ? `${clock(place.open)} から開きます` : `${clock(place.close)} に閉まりました`;

export interface Seat {
  place: Place["id"];
  time: number;
  people: number;
}
