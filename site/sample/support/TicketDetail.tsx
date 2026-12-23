import {
  ApprovalCard,
  Avatar,
  Badge,
  Button,
  Composer,
  DateInput,
  DescriptionList,
  DetailPane,
  Dialog,
  FileInput,
  type FileItem,
  formatBytes,
  IconButton,
  ListItem,
  Menu,
  Message,
  MessageList,
  Panel,
  Sheet,
  Stack,
  Switch,
  Text,
  TextDiff,
  Textarea,
  toast,
} from "@uumee/um-love-ui";
import { CalendarDays, Download, EllipsisVertical, FileText, Info, Paperclip } from "lucide-react";
import { useState } from "react";
import { PEOPLE, type PersonId } from "../../art/people";
import {
  type Attachment,
  type ChangeRequest,
  type Entry,
  isOverdue,
  isPending,
  ME,
  nameOf,
  PERSON_IDS,
  shortDate,
  STATUS,
  STATUS_IDS,
  TODAY,
  type Status,
  type Ticket,
} from "./data";
import { download, RESULT_TOAST } from "./download";

/** 1 件ごとの書きかけ。前後の 1 件へ送っても、一覧へ戻っても残す */
export interface ReplyDraft {
  text: string;
  to: string;
  files: FileItem[];
  isAttaching: boolean;
}

const EMPTY_DRAFT: ReplyDraft = { text: "", to: "reply", files: [], isAttaching: false };

interface TicketDetailProps {
  draft?: ReplyDraft;
  onDraftChange: (draft: ReplyDraft) => void;
  ticket: Ticket;
  tickets: readonly Ticket[];
  onOpen: (id: string | null) => void;
  onChange: (ticket: Ticket) => void;
}

function DownloadButton({ file }: { file: Attachment }) {
  return (
    <IconButton label={`${file.name}をダウンロード`} icon={<Download />} size="sm" onClick={() => download(file)} />
  );
}

/** 期限までの日数の書き方 */
function dueText(due: string) {
  const days = Math.round((Date.parse(due) - Date.parse(TODAY)) / 86_400_000);
  return days < 0 ? `${-days} 日過ぎた` : days === 0 ? "今日まで" : `あと ${days} 日`;
}

/** 本文の下の 1 件に直す */
function EntryMessage({ entry, files }: { entry: Entry; files: readonly Attachment[] }) {
  if (entry.kind === "event")
    return (
      <Message variant="event" author={entry.author} time={entry.at}>
        {entry.text}
      </Message>
    );
  const person = PERSON_IDS.find((id) => PEOPLE[id].name === entry.author);
  return (
    <Message
      variant="card"
      align={entry.kind === "customer" ? "start" : "end"}
      tone={entry.kind === "memo" ? "warning" : entry.kind === "reply" ? "primary" : undefined}
      badge={entry.kind === "memo" ? <Badge tone="warning">社内メモ</Badge> : undefined}
      author={entry.author}
      time={entry.at}
      avatar={<Avatar name={entry.author} tone={person && PEOPLE[person].tone} />}
      attachments={entry.files?.map((name) => {
        const file = files.find((item) => item.name === name);
        return (
          <ListItem key={name} title={name} icon={<Paperclip />} action={file && <DownloadButton file={file} />} />
        );
      })}
    >
      {entry.text}
    </Message>
  );
}

const now = () =>
  `${shortDate("2026-12-23")} ${new Date().toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" })}`;

/** 差し戻された申請を、直して出し直す */
function Resubmit({ change, onSubmit }: { change: ChangeRequest; onSubmit: (after: string) => void }) {
  const [after, setAfter] = useState(change.after);
  return (
    <Dialog
      trigger={<Button>内容を直して再申請</Button>}
      title={change.title}
      onOpenChange={() => setAfter(change.after)}
      actions={(close) => (
        <>
          <Button onClick={close}>キャンセル</Button>
          <Button
            variant="solid"
            disabled={after === change.after || after.trim() === ""}
            onClick={() => {
              onSubmit(after);
              close();
            }}
          >
            再申請する
          </Button>
        </>
      )}
    >
      <Stack>
        <TextDiff title="変わる内容" before={change.before} after={after} />
        <Textarea label="変更後の内容" value={after} onValueChange={setAfter} />
      </Stack>
    </Dialog>
  );
}

export function TicketDetail({
  ticket,
  tickets,
  onOpen,
  onChange,
  draft = EMPTY_DRAFT,
  onDraftChange,
}: TicketDetailProps) {
  const { text: reply, to, files, isAttaching } = draft;
  const edit = (next: Partial<ReplyDraft>) => onDraftChange({ ...draft, ...next });
  const [isDueOpen, setIsDueOpen] = useState(false);
  const [due, setDue] = useState<string | null>(ticket.due);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const isMemo = to === "memo";

  const record = (next: Partial<Ticket>, ...added: Omit<Entry, "id" | "at">[]) =>
    onChange({
      ...ticket,
      ...next,
      updated: "2026-12-23",
      entries: [
        ...ticket.entries,
        ...added.map((entry, index) => ({ ...entry, id: `${ticket.entries.length + index + 1}`, at: now() })),
      ],
    });
  const event = (text: string) => ({ kind: "event" as const, author: nameOf(ME), text });
  const send = (text: string) => {
    // 同じ名前があるときは番号を付けて、どちらも取り出せるようにする
    const added = files.reduce<Attachment[]>((done, item) => {
      if (!item.file) return done;
      const taken = [...ticket.files, ...done].map((other) => other.name);
      let name = item.name;
      for (let n = 2; taken.includes(name); n += 1) name = item.name.replace(/(\.[^.]*)?$/, ` (${n})$1`);
      return [...done, { name, blob: item.file }];
    }, []);
    const names = added.map((item) => item.name);
    const status: Status = ticket.status === "new" ? "doing" : ticket.status;
    record(
      {
        status: isMemo ? ticket.status : status,
        files: [...ticket.files, ...added],
      },
      { kind: isMemo ? "memo" : "reply", author: nameOf(ME), text, files: names },
      ...(!isMemo && status !== ticket.status ? [event(`状態を「${STATUS[status].label}」に変えました`)] : []),
    );
    // 送り先（返信かメモか）は、続けて使うことが多いので残す
    onDraftChange({ ...EMPTY_DRAFT, to });
  };
  const { change } = ticket;
  const setStatus = (status: Status) => record({ status }, event(`状態を「${STATUS[status].label}」に変えました`));
  const setAssignee = (assignee: PersonId | null) =>
    record({ assignee }, event(`担当を「${nameOf(assignee)}」に変えました`));
  return (
    <DetailPane
      fill
      title={ticket.title}
      context={ticket.company}
      code={ticket.id}
      actions={
        <Menu
          align="end"
          trigger={<IconButton label="この問い合わせの操作" icon={<EllipsisVertical />} size="sm" />}
          items={[
            {
              label: "状態を変える",
              items: [
                {
                  options: STATUS_IDS.map((id) => ({ value: id as string, label: STATUS[id].label })),
                  value: ticket.status,
                  onValueChange: (status) => setStatus(status as Status),
                },
              ],
            },
            {
              label: "期限を変える",
              icon: <CalendarDays />,
              onSelect: () => {
                setDue(ticket.due);
                setIsDueOpen(true);
              },
            },
            { label: "お客様・添付・関連", icon: <Info />, onSelect: () => setIsInfoOpen(true) },
          ]}
        />
      }
      facts={[
        {
          label: "状態",
          value: (
            <>
              <Badge tone={STATUS[ticket.status].tone}>{STATUS[ticket.status].label}</Badge>
              {isPending(ticket) && <Badge tone="violet">承認待ち</Badge>}
              {ticket.urgent && <Badge tone="danger">急ぎ</Badge>}
            </>
          ),
        },
        {
          label: "担当",
          value: ticket.assignee ? (
            <>
              <Avatar size="sm" name={nameOf(ticket.assignee)} tone={PEOPLE[ticket.assignee].tone} />
              {nameOf(ticket.assignee)}
            </>
          ) : (
            "未割当"
          ),
        },
        {
          label: "期限",
          value: (
            <Text as="span" size="sm" bold color={isOverdue(ticket) ? "danger" : undefined}>
              {shortDate(ticket.due)}
              {ticket.status !== "done" && `（${dueText(ticket.due)}）`}
            </Text>
          ),
        },
      ]}
      footer={
        <Stack gap="sm">
          <Composer
            value={reply}
            onValueChange={(text) => edit({ text })}
            onSubmit={send}
            tone={isMemo ? "warning" : undefined}
            allowEmpty={files.length > 0}
            submitLabel={isMemo ? "メモを残す" : "返信する"}
            placeholder={isMemo ? "担当者だけが読むメモ" : `${ticket.contact}への返信を書く`}
            attachments={
              isAttaching && (
                <FileInput aria-label="添付するファイル" value={files} onValueChange={(files) => edit({ files })} />
              )
            }
            tools={
              <>
                <IconButton
                  label="ファイルを添付"
                  icon={<Paperclip />}
                  size="sm"
                  aria-expanded={isAttaching}
                  onClick={() => edit({ isAttaching: !isAttaching })}
                />
                <Switch
                  label="社内メモ"
                  checked={isMemo}
                  onCheckedChange={(isOn) => edit({ to: isOn ? "memo" : "reply" })}
                />
              </>
            }
          />
          <Stack direction="row" gap="sm" wrap>
            <Menu
              trigger={<Button size="sm">担当を替える</Button>}
              items={[
                {
                  options: [
                    { value: "none", label: "未割当" },
                    ...PERSON_IDS.map((id) => ({ value: id as string, label: nameOf(id) })),
                  ],
                  value: ticket.assignee ?? "none",
                  onValueChange: (value) => setAssignee(value === "none" ? null : (value as PersonId)),
                },
              ]}
            />
            <Button size="sm" onClick={() => setStatus(ticket.status === "done" ? "doing" : "done")}>
              {ticket.status === "done" ? "対応中に戻す" : "完了にする"}
            </Button>
          </Stack>
        </Stack>
      }
    >
      <MessageList label="やり取りと記録">
        {ticket.entries.map((entry) => (
          <EntryMessage key={entry.id} entry={entry} files={ticket.files} />
        ))}
        {/* 決めるのを待っているものは、開いてすぐ見える終わりに置く */}
        {change && (
          <ApprovalCard
            title={change.title}
            description={change.reason}
            meta={`${nameOf(change.by)}が申請`}
            actions={[
              { value: "back", label: "差し戻す", doneLabel: "差し戻しました", tone: "warning", comment: "required" },
              { value: "approve", label: "承認する", doneLabel: "承認しました", tone: "success", primary: true },
            ]}
            decision={change.decision}
            onDecide={(value, comment) => {
              const label = value === "approve" ? "承認しました" : "差し戻しました";
              record(
                { change: { ...change, decision: { value, comment, by: nameOf(ME), at: now() } } },
                event(`「${change.title}」を${label}${comment && `（${comment}）`}`),
              );
              toast.success(label, {
                id: RESULT_TOAST,
                action: { label: "元に戻す", onClick: () => onChange(ticket) },
              });
            }}
          >
            <TextDiff title="変わる内容" before={change.before} after={change.after} />
          </ApprovalCard>
        )}
        {change?.decision?.value === "back" && (
          <Resubmit
            change={change}
            onSubmit={(after) =>
              record({ change: { ...change, after, decision: null } }, event(`「${change.title}」を再申請しました`))
            }
          />
        )}
      </MessageList>
      <Dialog
        size="sm"
        title="期限を変える"
        open={isDueOpen}
        onOpenChange={setIsDueOpen}
        actions={(close) => (
          <>
            <Button onClick={close}>キャンセル</Button>
            <Button
              variant="solid"
              disabled={!due || due === ticket.due}
              onClick={() => {
                if (due) record({ due }, event(`期限を ${shortDate(due)} に変えました`));
                close();
              }}
            >
              変更する
            </Button>
          </>
        )}
      >
        <DateInput label="期限" value={due} onValueChange={setDue} />
      </Dialog>
      <Sheet title="お客様・添付・関連" open={isInfoOpen} onOpenChange={setIsInfoOpen}>
        <Stack gap="lg">
          <DescriptionList
            items={[
              { label: "会社", value: ticket.company },
              { label: "担当者", value: ticket.contact },
              { label: "メール", value: ticket.email, copy: ticket.email },
            ]}
          />
          <Panel title="添付">
            {ticket.files.length === 0 && <Text color="muted">添付はありません</Text>}
            {ticket.files.map((file) => (
              <ListItem
                key={file.name}
                title={file.name}
                description={formatBytes(file.blob.size)}
                icon={<FileText />}
                action={<DownloadButton file={file} />}
              />
            ))}
          </Panel>
          <Panel title="関連する問い合わせ">
            {ticket.related.map((id) => {
              const item = tickets.find((other) => other.id === id);
              return item ? (
                <ListItem
                  key={id}
                  title={item.title}
                  description={item.company}
                  meta={STATUS[item.status].label}
                  onOpen={() => {
                    setIsInfoOpen(false);
                    onOpen(id);
                  }}
                />
              ) : (
                <ListItem key={id} title={id} unavailable="削除されました" />
              );
            })}
          </Panel>
        </Stack>
      </Sheet>
    </DetailPane>
  );
}
