import {
  type ActivityEntry,
  ActivityFeed,
  ActivityItem,
  ActivityLog,
  Avatar,
  Badge,
  Button,
  Composer,
  Divider,
  Empty,
  IconButton,
  ListItem,
  Message,
  MessageList,
  type Option,
  SearchInput,
  ToggleGroup,
  Stack,
  SuggestionList,
  Text,
} from "@uumee/um-love-ui";
import { ArrowRightLeft, CircleCheck, FilePen, Lightbulb, Paperclip, Search, UserRound, Wrench } from "lucide-react";
import { useState } from "react";
import { PEOPLE, type PersonId } from "../art/people";
import { DemoRow } from "./Demo";
import type { DemoMap } from "./types";

const face = (id: PersonId) => <Avatar name={PEOPLE[id].name} tone={PEOPLE[id].tone} />;

function InquiryDemo() {
  return (
    <DemoRow label="問い合わせ" note="添付と操作は、本文の下に置きます。" column>
      <Message
        variant="card"
        author="山本商事 中村様"
        time="12 月 23 日 9:12"
        avatar={<Avatar name="中村" />}
        attachments={<ListItem title="請求書_12月.pdf" description="240 KB" icon={<Paperclip />} />}
      >
        12 月分の請求書の金額が、注文書と合っていないようです。ご確認をお願いします。
      </Message>
      <Message
        variant="card"
        author="佐藤"
        time="12 月 23 日 9:40"
        avatar={face("sato")}
        actions={
          <Button variant="ghost" size="sm">
            返信を引用
          </Button>
        }
      >
        確認します。本日中にご連絡します。
      </Message>
    </DemoRow>
  );
}

function RecordDemo() {
  return (
    <DemoRow label="コメントと変更の記録" onPanel note="event は、変わった事を 1 行で挟みます。" column>
      <Message variant="event" icon={<ArrowRightLeft />} author="佐藤" time="9:41">
        状態を「未対応」から「対応中」に変えました
      </Message>
      <Message author="鈴木" time="10:05" avatar={face("suzuki")}>
        注文書は第 2 版が正しいです。金額は 128,000 円です。
      </Message>
      <Message variant="card" tone="warning" badge={<Badge tone="warning">社内メモ</Badge>} author="鈴木" continued>
        請求の元データが第 1 版のままになっています。経理にも共有してください。
      </Message>
      <Message variant="event" icon={<UserRound />} author="鈴木" time="10:08">
        担当に高橋さんを追加しました
      </Message>
    </DemoRow>
  );
}

function BubbleDemo() {
  return (
    <DemoRow label="吹き出しで左右に分ける" onPanel note="自分が書いたものは align を end にします。" column>
      <Message variant="bubble" author="高橋" time="10:12" avatar={face("takahashi")}>
        差額は 4,000 円です。再発行しますか。
      </Message>
      <Message variant="bubble" align="end" tone="primary">
        お願いします。
      </Message>
    </DemoRow>
  );
}

function LongMessageDemo() {
  return (
    <DemoRow
      label="長い本文を切る"
      onPanel
      note="maxLines を超えた分は、開いて読みます。size の lg は字が大きくなります。"
      column
    >
      <Message author="中村様" time="11:30" size="lg" maxLines={3}>
        {
          "請求書の件で、社内で確かめたことをお知らせします。\n1. 注文書は第 2 版を使っています。\n2. 第 1 版は 12 月 10 日に取り消しました。\n3. 差額は 4,000 円です。\n4. 再発行は月末までにお願いします。"
        }
      </Message>
    </DemoRow>
  );
}

function MessagePage() {
  return (
    <>
      <InquiryDemo />
      <RecordDemo />
      <BubbleDemo />
      <LongMessageDemo />
    </>
  );
}

function ThreadDemo() {
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState<string[]>([]);
  return (
    <DemoRow label="中でスクロール" onPanel note="高さの決まった場所に置き、下に入力欄を付けます。" column>
      <div style={{ height: "28rem" }}>
        <MessageList
          label="問い合わせのやり取り"
          footer={
            <Composer
              value={draft}
              onValueChange={setDraft}
              onSubmit={(value) => {
                setSent((now) => [...now, value]);
                setDraft("");
              }}
            />
          }
        >
          <Divider>12 月 23 日</Divider>
          <Message author="中村様" time="9:12" avatar={<Avatar name="中村" />}>
            12 月分の請求書の金額が、注文書と合っていないようです。
          </Message>
          <Message variant="event" author="佐藤" time="9:41">
            状態を「対応中」に変えました
          </Message>
          <Message author="佐藤" time="9:45" avatar={face("sato")}>
            確認します。本日中にご連絡します。
          </Message>
          {sent.map((text, index) => (
            // oxlint-disable-next-line react/no-array-index-key -- 末尾に足すだけで、並びが変わらない
            <Message key={index} author="自分" avatar={<Avatar name="自分" />}>
              {text}
            </Message>
          ))}
        </MessageList>
      </div>
    </DemoRow>
  );
}

function CommentsDemo() {
  return (
    <DemoRow label="ページの流れに置く" onPanel note='height="auto" で、申請や注文の詳細の下に置けます。' column>
      <MessageList height="auto" label="申請へのコメント">
        <Message author="田中" time="昨日" avatar={face("tanaka")}>
          見積もりを添付しました。
        </Message>
        <Message author="高橋" time="今日" avatar={face("takahashi")}>
          予算の範囲内です。
        </Message>
      </MessageList>
      <MessageList height="auto" label="作業メモ" empty={<Empty title="メモはまだありません" />} />
    </DemoRow>
  );
}

function MessageListPage() {
  return (
    <>
      <ThreadDemo />
      <CommentsDemo />
    </>
  );
}

function ReplyDemo() {
  const [text, setText] = useState("");
  const [to, setTo] = useState("reply");
  const [done, setDone] = useState("");
  const isMemo = to === "memo";
  return (
    <DemoRow label="返信と社内メモ" note="header に公開範囲の切り替えを置き、tone で取り違えを防ぎます。" column>
      <Composer
        value={text}
        onValueChange={setText}
        tone={isMemo ? "warning" : undefined}
        submitLabel={isMemo ? "メモを残す" : "お客様に返信"}
        placeholder={isMemo ? "担当者だけが読むメモ" : "お客様に届く返信"}
        header={
          <ToggleGroup
            aria-label="送り先"
            value={to}
            onValueChange={setTo}
            options={[
              { value: "reply", label: "返信" },
              { value: "memo", label: "社内メモ" },
            ]}
          />
        }
        tools={<IconButton label="ファイルを添付" icon={<Paperclip />} />}
        onSubmit={(value) => {
          setDone(value);
          setText("");
        }}
      />
      {done && <Text color="muted">送った内容: {done}</Text>}
    </DemoRow>
  );
}

function CommentDemo() {
  const [text, setText] = useState("");
  return (
    <DemoRow label="短いコメント" note='submitKey="enter" は、短い文を続けて送る欄に使います。' column>
      <Composer
        value={text}
        onValueChange={setText}
        submitKey="enter"
        submitLabel="コメント"
        onSubmit={() => setText("")}
      />
    </DemoRow>
  );
}

function InlineDemo() {
  const [text, setText] = useState("");
  return (
    <DemoRow label="1 行から書く" note="画面の下に置いたままにする欄に使います。" column>
      <Composer
        layout="inline"
        value={text}
        onValueChange={setText}
        tools={<IconButton label="ファイルを添付" icon={<Paperclip />} size="sm" />}
        onSubmit={() => setText("")}
      />
    </DemoRow>
  );
}

const MENTIONS: Option[] = [
  { value: "佐藤", label: "佐藤", description: "営業" },
  { value: "鈴木", label: "鈴木", description: "総務" },
  { value: "中村", label: "中村", description: "経理" },
];

function MentionDemo() {
  const [text, setText] = useState("@佐藤 請求書を確かめてください。\n@");
  const [isClosed, setIsClosed] = useState(false);
  const query = /@([^\s@]*)$/.exec(text)?.[1];
  const names = new Set(MENTIONS.map((person) => person.value));
  return (
    <DemoRow
      label="宛名の候補と印"
      note="menu は、書いている途中に開く候補です。marks は、文の中の範囲に印を付けます。"
      column
    >
      <Composer
        value={text}
        rows={1}
        maxRows={4}
        onValueChange={(next) => {
          setText(next);
          setIsClosed(false);
        }}
        marks={[...text.matchAll(/@(\S+)/g)]
          .filter((match) => names.has(match[1]))
          .map((match) => ({ start: match.index, end: match.index + match[0].length }))}
        menu={
          query === undefined || names.has(query) || isClosed
            ? undefined
            : {
                label: "宛名",
                options: MENTIONS.filter((person) => person.label.startsWith(query)),
                empty: "当てはまる人がいません",
                onSelect: (name) => setText(`${text.slice(0, text.length - query.length)}${name} `),
                onClose: () => setIsClosed(true),
              }
        }
        onSubmit={() => setText("")}
      />
    </DemoRow>
  );
}

function InstructionDemo() {
  const [text, setText] = useState("部署 = 営業、期間 = 今月");
  const [isRunning, setIsRunning] = useState(false);
  return (
    <>
      <DemoRow label="実行して中止する" note="処理中は、送るボタンが中止の操作になります。" column>
        <Composer
          value={text}
          onValueChange={setText}
          submitLabel="実行"
          pending={isRunning}
          onStop={() => setIsRunning(false)}
          onSubmit={() => setIsRunning(true)}
        />
      </DemoRow>
      <DemoRow label="送れないとき" note="disabledReason に理由を書きます。" column>
        <Composer
          value="再発行しました。"
          onValueChange={() => {}}
          onSubmit={() => {}}
          disabledReason="完了した案件です。再開すると送れます"
        />
      </DemoRow>
    </>
  );
}

function ComposerPage() {
  return (
    <>
      <ReplyDemo />
      <CommentDemo />
      <InlineDemo />
      <MentionDemo />
      <InstructionDemo />
    </>
  );
}

function SuggestionListDemo() {
  const [reply, setReply] = useState("");
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  return (
    <>
      <DemoRow label="定型文を入れる" note="選んでもすぐには送りません。直してから使えます。" column>
        <SuggestionList
          items={["確認します。本日中にご連絡します。", "再発行した請求書を添付します。"]}
          onSelect={setReply}
        />
        <Composer value={reply} onValueChange={setReply} onSubmit={() => setReply("")} />
      </DemoRow>
      <DemoRow label="よく使う検索と条件" note="名前と入る文が違うときは、value を渡します。" column>
        <SearchInput value={query} onValueChange={setQuery} placeholder="案件を検索" />
        <SuggestionList
          heading="条件"
          items={[
            { label: "自分の担当", value: "担当:佐藤", icon: <UserRound /> },
            { label: "期限切れ", value: "期限:超過" },
            "請求",
          ]}
          onSelect={setQuery}
        />
      </DemoRow>
      <DemoRow label="用意している間" note="高さは変わりません。" column>
        <Stack>
          <SuggestionList
            items={["在庫を確認して折り返します。", "担当者から改めてご連絡します。"]}
            loading={isLoading}
            onSelect={setReply}
            onRefresh={() => setIsLoading(true)}
          />
          <div>
            <Button size="sm" disabled={!isLoading} onClick={() => setIsLoading(false)}>
              候補を届ける
            </Button>
          </div>
        </Stack>
      </DemoRow>
    </>
  );
}

const CHECKS: ActivityEntry[] = [
  { id: 1, icon: <Search />, label: "検索", target: "書き出し 上限" },
  { id: 2, text: "上限の値が 2 か所にあります。" },
  { id: 3, icon: <FilePen />, label: "編集", target: "config/settings.json", added: 4, removed: 2 },
  { id: 4, icon: <FilePen />, label: "編集", target: "docs/export.md", note: "新規作成", added: 18 },
];

function ActivityDemo() {
  return (
    <DemoRow label="した事と判断" note="細かい作業は 1 行にたたみ、読んでほしい段だけを目立たせます。" onPanel column>
      <ActivityFeed label="書き出しの修正">
        <ActivityLog icon={<Wrench />} entries={CHECKS} summary={(entries) => `作業 ${entries.length} 件`} />
        <ActivityItem
          icon={<Lightbulb />}
          tone="info"
          emphasis
          category="判断"
          title="上限は 500 にする"
          time="14:15"
          actions={<Button size="sm">変更を依頼</Button>}
        >
          <Text size="sm">いちばん多い利用者で 428 枚のため</Text>
        </ActivityItem>
        <ActivityItem
          icon={<CircleCheck />}
          tone="success"
          emphasis
          category="途中経過"
          title="設定を 1 か所にまとめた"
          time="14:18"
        />
        <ActivityItem icon={<UserRound />} title="鈴木さんに確認を依頼" time="14:19" />
      </ActivityFeed>
    </DemoRow>
  );
}

function LiveActivityDemo() {
  return (
    <DemoRow label="動いている間" note="live を渡すと、最後の 3 件がいつも見えます。" onPanel column>
      <ActivityFeed label="実行中の作業">
        <ActivityLog live icon={<Wrench />} entries={CHECKS} summary={(entries) => `作業 ${entries.length} 件`} />
        <ActivityItem running tone="primary" title="実行中…" />
      </ActivityFeed>
    </DemoRow>
  );
}

function ActivityPage() {
  return (
    <>
      <ActivityDemo />
      <LiveActivityDemo />
    </>
  );
}

export const demos: DemoMap = {
  message: MessagePage,
  "message-list": MessageListPage,
  composer: ComposerPage,
  "activity-feed": ActivityPage,
  "suggestion-list": SuggestionListDemo,
};
