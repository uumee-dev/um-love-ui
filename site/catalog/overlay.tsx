import {
  type ApprovalAction,
  ApprovalCard,
  Badge,
  type ApprovalDecision,
  Button,
  ConfirmDialog,
  Dialog,
  IconButton,
  Input,
  ListItem,
  Popover,
  ScrollArea,
  SearchInput,
  Sheet,
  Stack,
  Text,
  TextDiff,
  toast,
  Tooltip,
  DescriptionList,
  DataTable,
  Textarea,
} from "@uumee/um-love-ui";
import { ConfirmProvider, useConfirm } from "@uumee/um-love-ui";
import { FolderPlus, Info, Pencil, Pin, PinOff, Trash2, X } from "lucide-react";
import { useState } from "react";
import { DemoRow } from "./Demo";
import type { DemoMap } from "./types";
import styles from "./overlay.module.css";

function DialogDemo() {
  const [name, setName] = useState("冬の講座");
  const [draft, setDraft] = useState(name);
  return (
    <DemoRow label="名前を変える" note="actions を関数で渡すと、閉じる操作を受け取れます。">
      <Dialog
        trigger={<Button>名前を変更</Button>}
        size="sm"
        title="講座の名前"
        description="一覧に出る名前です。"
        onOpenChange={() => setDraft(name)}
        actions={(close) => (
          <>
            <Button onClick={close}>キャンセル</Button>
            <Button
              variant="solid"
              disabled={draft === "" || draft === name}
              onClick={() => {
                setName(draft);
                close();
              }}
            >
              変更する
            </Button>
          </>
        )}
      >
        <Input label="名前" value={draft} onValueChange={setDraft} />
      </Dialog>
      <Text>いまの名前: {name}</Text>
    </DemoRow>
  );
}

const TARGETS = Array.from({ length: 24 }, (_, index) => `予約 ${String(index + 1).padStart(3, "0")}`);

function LongDialogDemo() {
  return (
    <DemoRow label="長い中身" note="見出しと操作の段は残り、中身だけがスクロールします。">
      <Dialog
        trigger={<Button>会議室の設定</Button>}
        title="会議室の設定"
        actions={(close) => (
          <>
            <Button onClick={close}>キャンセル</Button>
            <Button variant="solid" onClick={close}>
              保存する
            </Button>
          </>
        )}
      >
        <Stack>
          {["名前", "説明", "場所", "持ち主", "公開する範囲", "通知の宛先", "保存先", "メモ"].map((label) => (
            <Input key={label} label={label} />
          ))}
        </Stack>
      </Dialog>
    </DemoRow>
  );
}

function DialogPage() {
  return (
    <>
      <DialogDemo />
      <LongDialogDemo />
      <SequenceDemo />
      <LayoutDemo />
      <AsideDemo />
    </>
  );
}

const ROOMS = Array.from({ length: 30 }, (_, index) => `会議室 ${index + 1}`);

function LayoutDemo() {
  const [query, setQuery] = useState("");
  const [room, setRoom] = useState("会議室 1");
  return (
    <DemoRow
      label="中身に任せるスクロール"
      note="layout の fill は、検索の欄を残して一覧だけをスクロールするときに使います。"
    >
      <Dialog
        trigger={<Button>会議室を選ぶ</Button>}
        size="lg"
        tall
        layout="fill"
        icon={<FolderPlus />}
        title="会議室を選ぶ"
        tools={<Badge>{room}</Badge>}
      >
        {(close) => (
          <div className={styles.picker}>
            <SearchInput placeholder="会議室を探す" value={query} onValueChange={setQuery} />
            <ScrollArea>
              {ROOMS.filter((name) => name.includes(query)).map((name) => (
                <ListItem
                  key={name}
                  title={name}
                  current={name === room}
                  onOpen={() => {
                    setRoom(name);
                    close();
                  }}
                />
              ))}
            </ScrollArea>
          </div>
        )}
      </Dialog>
      <Dialog
        trigger={<Button>案内を読む</Button>}
        title="利用の案内"
        dismissible
        actions={
          <Button icon={<Pencil />} onClick={() => toast.info("編集の画面を開きます")}>
            編集する
          </Button>
        }
      >
        使い終わったら、机と椅子を元の位置に戻してください。
      </Dialog>
    </DemoRow>
  );
}

function AsideDemo() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <DemoRow label="右に欄を並べる" note="aside は、広い画面では右に並び、狭い画面では全体を覆います。">
      <Dialog
        trigger={<Button>案内を直す</Button>}
        title="案内の文"
        tools={<IconButton label="直し方を見る" icon={<Info />} pressed={isOpen} onClick={() => setIsOpen(!isOpen)} />}
        aside={
          isOpen && (
            <div className={styles.aside}>
              <Text>1 文を 60 字までにすると、読みやすくなります。</Text>
              <Button onClick={() => setIsOpen(false)}>閉じる</Button>
            </div>
          )
        }
      >
        <Textarea label="本文" defaultValue="会議室は、開始の 5 分前から使えます。" />
      </Dialog>
    </DemoRow>
  );
}

function ConfirmManyDemo() {
  return (
    <DemoRow label="対象と失敗の理由" note="onConfirm が失敗すると、理由を出して開いたままにします。">
      <ConfirmDialog
        trigger={<Button danger>24 件を削除</Button>}
        title="24 件の予約を削除しますか？"
        description="共有している人からも見えなくなります。"
        targets={TARGETS}
        confirmLabel="削除する"
        danger
        onConfirm={() =>
          new Promise((_resolve, reject) => {
            setTimeout(() => reject(new Error("サーバーにつながりません。予約は消えていません。")), 1200);
          })
        }
      />
    </DemoRow>
  );
}

function ConfirmDialogDemo() {
  return (
    <DemoRow label="削除の前に確かめる" note="決めるボタンは「はい」ではなく、する事を書きます。">
      <ConfirmDialog
        trigger={
          <Button danger icon={<Trash2 />}>
            講座を削除
          </Button>
        }
        title="「冬の講座」を削除しますか？"
        description="受け付けた申し込み 48 件も消えます。元に戻せません。"
        confirmLabel="削除する"
        danger
        onConfirm={() => {
          toast.success("講座を削除しました");
        }}
      />
    </DemoRow>
  );
}

function ConfirmPage() {
  return (
    <>
      <ConfirmDialogDemo />
      <ConfirmManyDemo />
      <UseConfirmDemo />
    </>
  );
}

const LINES = [
  { id: "1", item: "保守契約（年額）", count: "1 式", unit: "240,000 円", price: "240,000 円", due: "1 月 31 日" },
  { id: "2", item: "追加の利用者", count: "12 人", unit: "6,000 円", price: "72,000 円", due: "1 月 31 日" },
  { id: "3", item: "初期の設定作業", count: "3 日", unit: "80,000 円", price: "240,000 円", due: "2 月 28 日" },
];

function SideSheetDemo() {
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState("");
  return (
    <DemoRow label="後ろに書きながら使う" note="modal を false にすると、開いたまま後ろを操作できます。">
      <Input label="件名" value={text} onValueChange={setText} />
      <Sheet
        trigger={<Button>書き方の例を見る</Button>}
        modal={false}
        width="20rem"
        title="件名の例"
        open={isOpen}
        onOpenChange={setIsOpen}
        tools={<IconButton label="閉じる" icon={<X />} onClick={() => setIsOpen(false)} />}
      >
        「12 月の請求について」のように、時期と用件を入れます。
      </Sheet>
    </DemoRow>
  );
}

function SheetDemo() {
  const [reply, setReply] = useState("");
  return (
    <>
      <DemoRow
        label="端から出す"
        note="side で出す側、size で幅を決めます。見るだけの中身のときに限り、外側を押すと閉じます。"
      >
        <Sheet trigger={<Button>明細を見る</Button>} size="lg" title="請求の明細" description="12 月分">
          <DataTable
            label="請求の明細"
            rows={LINES}
            rowKey={(row) => row.id}
            columns={[
              { key: "item", label: "品目", render: (row) => row.item },
              { key: "count", label: "数量", render: (row) => row.count },
              { key: "unit", label: "単価", render: (row) => row.unit },
              { key: "price", label: "金額", render: (row) => row.price },
              { key: "due", label: "支払期限", render: (row) => row.due },
            ]}
          />
        </Sheet>
        <Sheet trigger={<Button>下から</Button>} side="bottom" title="書き出しの形式">
          CSV、Excel、PDF から選べます。
        </Sheet>
      </DemoRow>
      <SideSheetDemo />
      <DemoRow
        label="元の画面を読みながら書く"
        note="seeThrough は後ろをぼかしません。後ろは読むだけで、操作はできません。"
      >
        <Text>問い合わせ: 納品日を 1 週間早められますか。数量は 40 台のままです。</Text>
        <Sheet
          trigger={<Button>回答を書く</Button>}
          side="bottom"
          seeThrough
          title="回答の下書き"
          actions={(close) => (
            <Button variant="solid" onClick={close}>
              下書きを残す
            </Button>
          )}
        >
          <Textarea label="回答" value={reply} onValueChange={setReply} />
        </Sheet>
      </DemoRow>
    </>
  );
}

function PopoverDemo() {
  return (
    <>
      <PopoverNoteDemo />
      <PopoverListDemo />
    </>
  );
}

const PLACES = ["本社", "東の別館", "西の別館"];

function PopoverListDemo() {
  const [place, setPlace] = useState("本社");
  const [isPinned, setIsPinned] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  return (
    <DemoRow
      label="一覧と、開いたままの欄"
      note="size の trigger はボタンと同じ幅、flush は余白なし、keepFocus は開いても入力の場所を動かしません。"
    >
      <Popover trigger={<Button>場所: {place}</Button>} size="trigger" align="start" flush>
        {(close) =>
          PLACES.map((name) => (
            <ListItem
              key={name}
              title={name}
              current={name === place}
              onOpen={() => {
                setPlace(name);
                close();
              }}
            />
          ))
        }
      </Popover>
      <Popover
        trigger={<Button>今日の予定</Button>}
        title="今日の予定"
        open={isOpen || isPinned}
        onOpenChange={setIsOpen}
        keepFocus={isPinned}
        tools={
          <IconButton
            label={isPinned ? "固定を外す" : "開いたままにする"}
            size="sm"
            icon={isPinned ? <PinOff /> : <Pin />}
            pressed={isPinned}
            onClick={() => {
              setIsPinned(!isPinned);
              setIsOpen(false);
            }}
          />
        }
      >
        <Text size="sm">10 時に打ち合わせ、15 時に見学があります。</Text>
      </Popover>
      <Popover trigger={<Button>乗せて開く</Button>} openOnHover size="sm">
        <Text size="sm">クリックでも開くので、タッチの端末でも読めます。</Text>
      </Popover>
    </DemoRow>
  );
}

function PopoverNoteDemo() {
  return (
    <DemoRow label="その場で補足する" note="読む必要のある補足には、Tooltip ではなくこちらを使います。">
      <Popover trigger={<IconButton label="料金の内訳" icon={<Info />} variant="outline" />} title="今月は約 420 円">
        <Text size="sm" color="muted">
          保存 320 円、転送 100 円。請求は月末に確定します。
        </Text>
      </Popover>
    </DemoRow>
  );
}

function TooltipDemo() {
  return (
    <DemoRow label="短い補足" note="タッチでは出ません。読まないと困ることは書きません。">
      <Tooltip text="最後に保存した状態から読み直します">
        <Button>読み直す</Button>
      </Tooltip>
    </DemoRow>
  );
}

function ToastDemo() {
  const [loadingId, setLoadingId] = useState<string>();
  return (
    <>
      <DemoRow label="種類" note="アプリの根元に ToastProvider を置き、どこからでも toast を呼びます。">
        <Button onClick={() => toast.success("保存しました")}>完了</Button>
        <Button
          onClick={() => toast.error("請求書を送れませんでした", { description: "宛先のメールアドレスがありません" })}
        >
          失敗
        </Button>
        <Button
          onClick={() =>
            toast.info("請求書を保管しました", {
              action: { label: "元に戻す", onClick: () => toast.success("元に戻しました") },
            })
          }
        >
          元に戻せる操作
        </Button>
      </DemoRow>
      <DemoRow label="長い文と続く通知" note="失敗は閉じるまで残り、同じ通知は回数で数えます。">
        <Button
          onClick={() =>
            toast.error("「本社ビルの空調設備の入れ替え工事にかかった費用の請求書」を送信できませんでした", {
              description: "容量が足りません。古いファイルを減らすか、保存先を変えてから、もう一度試してください。",
              action: { label: "もう一度試す", onClick: () => toast.info("もう一度送ります") },
            })
          }
        >
          長い失敗
        </Button>
        <Button onClick={() => toast.success("保存しました")}>続けて通知</Button>
      </DemoRow>
      <DemoRow label="処理が終わったら替える" note="loading の戻り値を id に渡すと、同じ通知が置き換わります。">
        <Button onClick={() => setLoadingId(toast.loading("書き出しています"))}>処理を始める</Button>
        <Button
          disabled={loadingId === undefined}
          onClick={() => {
            toast.success("書き出しが終わりました", { id: loadingId });
            setLoadingId(undefined);
          }}
        >
          処理を終える
        </Button>
      </DemoRow>
    </>
  );
}

const ORDERS = [
  { id: "A-1042", name: "青木 実", item: "参考書（A4）", price: "3,200 円", note: "" },
  {
    id: "A-1043",
    name: "井上 恵",
    item: "ノート 20 冊",
    price: "1,800 円",
    note: "贈り物の包装を希望。12 月 24 日までに届くようにしてください。",
  },
  { id: "A-1044", name: "上田 翔", item: "黒板（大）", price: "9,800 円", note: "" },
];

function SequenceDemo() {
  const [index, setIndex] = useState<number | null>(null);
  const order = ORDERS[index ?? 0];
  return (
    <DemoRow label="前後に送る" note="sequence を渡すと、開いたまま前後の 1 件へ送れます。高さは変わりません。">
      {ORDERS.map((item, at) => (
        <Button key={item.id} onClick={() => setIndex(at)}>
          {item.id}
        </Button>
      ))}
      <Dialog
        open={index !== null}
        onOpenChange={(open) => !open && setIndex(null)}
        title={`注文 ${order?.id}`}
        sequence={{ index: index ?? 0, total: ORDERS.length, onIndexChange: setIndex, label: "注文" }}
      >
        <DescriptionList
          items={[
            { label: "お名前", value: order?.name, copy: order?.name },
            { label: "品物", value: order?.item },
            { label: "金額", value: order?.price },
            { label: "連絡事項", value: order?.note },
          ]}
        />
      </Dialog>
    </DemoRow>
  );
}

const REQUEST_ACTIONS: ApprovalAction[] = [
  {
    value: "reject",
    label: "却下する",
    doneLabel: "却下しました",
    tone: "danger",
    comment: "required",
    commentLabel: "却下の理由",
  },
  {
    value: "back",
    label: "差し戻す",
    doneLabel: "差し戻しました",
    tone: "warning",
    comment: "required",
    commentLabel: "直してほしい点",
  },
  { value: "approve", label: "承認する", doneLabel: "承認しました", tone: "success", primary: true },
];

function RequestApprovalDemo() {
  const [decision, setDecision] = useState<ApprovalDecision | null>(null);
  return (
    <DemoRow label="申請を決める" note="理由が必要な操作は、書く欄を開いてから決めます。" column>
      <ApprovalCard
        title="返金の申請 12,800 円"
        meta="佐藤が 12 月 23 日に申請"
        actions={REQUEST_ACTIONS}
        decision={decision}
        onDecide={(value, comment) => setDecision({ value, comment, by: "鈴木", at: "12 月 23 日 14:02" })}
      >
        <DescriptionList
          items={[
            { label: "お客様", value: "山本商事" },
            { label: "理由", value: "二重に請求していたため" },
          ]}
        />
      </ApprovalCard>
      <div>
        <Button variant="ghost" size="sm" disabled={decision === null} onClick={() => setDecision(null)}>
          決める前に戻す
        </Button>
      </div>
    </DemoRow>
  );
}

function PublishApprovalDemo() {
  const [decision, setDecision] = useState<ApprovalDecision | null>(null);
  return (
    <DemoRow label="公開する前に違いを読む" note="条件付きの操作には comment を付けます。" column>
      <ApprovalCard
        title="料金の案内を公開する"
        pendingLabel="公開前"
        actions={[
          { value: "back", label: "差し戻す", doneLabel: "差し戻しました", tone: "warning", comment: "optional" },
          {
            value: "if",
            label: "条件を付けて公開",
            doneLabel: "条件付きで公開",
            tone: "info",
            comment: "required",
            commentLabel: "公開の条件",
          },
          { value: "publish", label: "公開する", doneLabel: "公開しました", tone: "success", primary: true },
        ]}
        decision={decision}
        onDecide={(value, comment) => setDecision({ value, comment })}
      >
        <TextDiff title="料金の案内" before="月額 1,000 円（税込）です。" after="月額 1,200 円（税込）です。" />
      </ApprovalCard>
    </DemoRow>
  );
}

function BulkApprovalDemo() {
  const [decision, setDecision] = useState<ApprovalDecision | null>(null);
  return (
    <DemoRow label="まとめての変更" note="選べない操作は、disabledReason に理由を書きます。" column>
      <ApprovalCard
        title="24 件の担当を鈴木さんに変える"
        description="期限が今週の案件が対象です。"
        actions={[
          { value: "cancel", label: "取り下げる", doneLabel: "取り下げました" },
          {
            value: "delete",
            label: "完了にして閉じる",
            doneLabel: "閉じました",
            danger: true,
            disabledReason: "未返信の案件が 3 件あります",
          },
          { value: "apply", label: "変更する", doneLabel: "変更しました", tone: "success", primary: true },
        ]}
        decision={decision}
        onDecide={(value) => setDecision({ value })}
      >
        <DescriptionList
          items={[
            { label: "いまの担当", value: "佐藤 18 件、高橋 6 件" },
            { label: "変えた後", value: "鈴木 24 件" },
          ]}
        />
      </ApprovalCard>
    </DemoRow>
  );
}

function ApprovalPage() {
  return (
    <>
      <RequestApprovalDemo />
      <PublishApprovalDemo />
      <BulkApprovalDemo />
    </>
  );
}

const ASKS = [
  { button: "公開を止める", title: "公開を止めますか？", confirmLabel: "公開を止める", done: "公開を止めました" },
  {
    button: "注文を取り消す",
    title: "注文を取り消しますか？",
    confirmLabel: "取り消す",
    cancelLabel: "戻る",
    done: "取り消しました",
  },
  { button: "担当を外す", title: "担当から外しますか？", confirmLabel: "外す", done: "担当から外しました" },
];

function ConfirmInFlow() {
  const confirm = useConfirm();
  const [result, setResult] = useState("まだ実行していません");
  return (
    <>
      {ASKS.map(({ button, done, ...ask }) => (
        <Button key={button} onClick={async () => setResult((await confirm(ask)) ? done : "そのままにしました")}>
          {button}
        </Button>
      ))}
      <Text color="muted">{result}</Text>
    </>
  );
}

function UseConfirmDemo() {
  return (
    <DemoRow label="処理の途中で確認" note="useConfirm は、答えを await で受け取ります。">
      <ConfirmProvider>
        <ConfirmInFlow />
      </ConfirmProvider>
    </DemoRow>
  );
}

export const demos: DemoMap = {
  dialog: DialogPage,
  "confirm-dialog": ConfirmPage,
  sheet: SheetDemo,
  popover: PopoverDemo,
  tooltip: TooltipDemo,
  toast: ToastDemo,
  "approval-card": ApprovalPage,
};
