import { addDays, type ApprovalDecision, type StatusTone } from "@uumee/um-love-ui";
import { PEOPLE, type PersonId } from "../../art/people";

export const TODAY = "2026-12-23";
/** 画面を操作している人 */
export const ME: PersonId = "suzuki";

export type Status = "new" | "doing" | "waiting" | "done";
export const STATUS: Record<Status, { label: string; tone: StatusTone | "neutral" }> = {
  new: { label: "未対応", tone: "danger" },
  doing: { label: "対応中", tone: "info" },
  waiting: { label: "返答待ち", tone: "warning" },
  done: { label: "完了", tone: "success" },
};
export const STATUS_IDS = Object.keys(STATUS) as Status[];
export const PERSON_IDS = Object.keys(PEOPLE) as PersonId[];
export const nameOf = (id: PersonId | null) => (id === null ? "未割当" : PEOPLE[id].name);

export interface Entry {
  id: string;
  /** お客様からの連絡・返信・社内メモ・変更の記録 */
  kind: "customer" | "reply" | "memo" | "event";
  author: string;
  at: string;
  text: string;
  files?: string[];
}

export interface ChangeRequest {
  title: string;
  reason: string;
  by: PersonId;
  before: string;
  after: string;
  decision: ApprovalDecision | null;
}

export interface Attachment {
  name: string;
  /** 中身。ダウンロードで、そのままファイルになります */
  blob: Blob;
}

export interface Ticket {
  id: string;
  title: string;
  company: string;
  contact: string;
  email: string;
  status: Status;
  urgent: boolean;
  assignee: PersonId | null;
  due: string;
  updated: string;
  entries: Entry[];
  files: Attachment[];
  related: string[];
  change: ChangeRequest | null;
}

export const isOverdue = (ticket: Ticket) => ticket.status !== "done" && ticket.due < TODAY;
export const isPending = (ticket: Ticket) => ticket.change !== null && ticket.change.decision === null;
/** "2026-12-22" → "12/22" */
export const shortDate = (date: string) => date.slice(5).replace("-", "/");

const COMPANIES = ["山本商事", "みなと物流", "北川製作所", "あおば保育園", "丸山デザイン", "港南クリニック"];
const CONTACTS = ["中村", "小林", "加藤", "吉田", "山口", "松本", "井上"];
const TOPICS = [
  {
    title: "請求書の金額が注文書と合わない",
    body: "今月分の請求書の金額が、注文書と合っていないようです。ご確認をお願いします。",
    file: "請求書.csv",
    change: {
      title: "請求金額を訂正する",
      reason: "注文書の第 2 版が正しいため",
      before: "品名: 保守の年間契約\n数量: 1\n金額: 132,000 円\n支払期限: 1 月 31 日",
      after: "品名: 保守の年間契約\n数量: 1\n金額: 128,000 円\n支払期限: 1 月 31 日",
    },
  },
  {
    title: "ログインできない利用者がいる",
    body: "今朝から、3 人がログインできません。表示は「権限がありません」です。",
    file: "エラーの記録.txt",
    change: {
      title: "利用者の権限を変える",
      reason: "異動した利用者の権限が、前の部署のままのため",
      before: "部署: 営業一課\n権限: 閲覧のみ\n対象: 3 人",
      after: "部署: 営業二課\n権限: 閲覧と編集\n対象: 3 人",
    },
  },
  {
    title: "納品日を早められるか相談したい",
    body: "1 月の納品を、1 週間早めることはできますか。展示会に間に合わせたいです。",
    file: "注文書.csv",
    change: {
      title: "納品日を変更する",
      reason: "在庫が確保でき、配送も手配できるため",
      before: "納品日: 1 月 20 日\n配送: 通常便",
      after: "納品日: 1 月 13 日\n配送: 通常便\n追加の料金: なし",
    },
  },
  {
    title: "見積もりの内訳を知りたい",
    body: "先日の見積もりについて、作業ごとの内訳をいただけますか。",
    file: "見積書.csv",
  },
  {
    title: "解約の手続きについて",
    body: "来年度から利用をやめる予定です。手続きと期限を教えてください。",
    file: "契約書.txt",
  },
];
/** 用件と担当の偏り。実際の問い合わせのように、多いものと少ないものを作る */
const TOPIC_ORDER = [0, 1, 0, 3, 1, 0, 2, 1, 0, 4];
const PERSON_ORDER = [0, 1, 0, 2, 1, 0, 3];
const LONG_TITLE =
  "年末年始の休業期間中に自動で送られる通知メールの宛先に退職した担当者が残っていて、新しい担当者に届かないので宛先をまとめて直したい";

/** サンプルの添付の中身。名前の拡張子に合う、小さな文字のファイルを作る */
function sampleFile(name: string, number: number, title: string): Attachment {
  const isCsv = name.endsWith(".csv");
  const rows = [
    ["番号", `T-${number}`],
    ["件名", title],
    ["作成", "サンプルのデータ"],
  ];
  const text = rows.map((row) => row.join(isCsv ? "," : ": ")).join("\r\n");
  // 表計算が日本語を読めるように、CSV には BOM を付ける
  return { name, blob: new Blob([isCsv ? `\uFEFF${text}` : text], { type: isCsv ? "text/csv" : "text/plain" }) };
}

function make(index: number): Ticket {
  const number = 1150 - index;
  const topic = TOPICS[TOPIC_ORDER[index % TOPIC_ORDER.length]];
  // 古いものほど片付いている。最近の 40 件は、ほとんどが途中
  const isClosed = index >= 40 ? index % 9 !== 4 : index % 7 === 6;
  const status: Status = isClosed ? "done" : STATUS_IDS[(index * 5) % 3];
  const assignee = status === "new" && index % 2 === 0 ? null : PERSON_IDS[PERSON_ORDER[index % PERSON_ORDER.length]];
  const opened = addDays(TODAY, -Math.floor(index / 5));
  const contact = CONTACTS[index % CONTACTS.length];
  const entries: Entry[] = [
    { id: "1", kind: "customer", author: `${contact}様`, at: `${shortDate(opened)} 9:12`, text: topic.body },
  ];
  if (assignee) {
    entries.push({
      id: "2",
      kind: "event",
      author: PEOPLE[assignee].name,
      at: `${shortDate(opened)} 9:30`,
      text: "担当になりました",
    });
    entries.push({
      id: "3",
      kind: "reply",
      author: PEOPLE[assignee].name,
      at: `${shortDate(opened)} 9:45`,
      text: "ご連絡ありがとうございます。確認して、本日中にお返事します。",
    });
    if (index % 3 === 0)
      entries.push({
        id: "4",
        kind: "memo",
        author: PEOPLE[assignee].name,
        at: `${shortDate(opened)} 10:05`,
        text: "前にも同じ相談がありました。関連の案件を見てから返します。",
      });
  }
  const hasChange = "change" in topic && assignee !== null && status !== "done" && index % 4 === 1;
  return {
    id: `T-${number}`,
    title: index === 3 ? LONG_TITLE : topic.title,
    company:
      index === 3 ? "一般社団法人みなと地域こども食堂ネットワーク推進協議会" : COMPANIES[index % COMPANIES.length],
    contact: `${contact}様`,
    email: `contact${number}@example.com`,
    status,
    urgent: index % 9 === 1,
    assignee,
    due: addDays(opened, 3 + (index % 5)),
    updated: opened,
    entries,
    files: index % 4 === 2 ? [] : [sampleFile(topic.file, number, topic.title)],
    related: [`T-${number - TOPIC_ORDER.length}`, `T-${number - TOPIC_ORDER.length * 2}`],
    change: hasChange && topic.change ? { ...topic.change, by: assignee, decision: null } : null,
  };
}

export const TICKETS: Ticket[] = Array.from({ length: 150 }, (_, index) => make(index));
