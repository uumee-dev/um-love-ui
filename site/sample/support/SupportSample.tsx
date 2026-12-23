import {
  addDays,
  AppFrame,
  Button,
  Dialog,
  IconButton,
  Input,
  Menu,
  NavGroup,
  NavItem,
  Stack,
  Textarea,
  toast,
  type Tone,
  useLeaveGuard,
  useUnsavedChanges,
} from "@uumee/um-love-ui";
import { Building2, Database, Inbox, LogOut } from "lucide-react";
import { useState } from "react";
import { CompanyList } from "./CompanyList";
import { TICKETS, type Ticket, TODAY } from "./data";
import { RESULT_TOAST } from "./download";
import { type ReplyDraft, TicketDetail } from "./TicketDetail";
import { TicketList } from "./TicketList";
import { useTicketList } from "./useTicketList";

type View = "tickets" | "companies";

function AddDialog({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (title: string, company: string, body: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [body, setBody] = useState("");
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="問い合わせを登録"
      actions={(close) => (
        <>
          <Button onClick={close}>キャンセル</Button>
          <Button
            variant="solid"
            disabled={title.trim() === "" || company.trim() === ""}
            onClick={() => {
              onAdd(title.trim(), company.trim(), body.trim());
              setTitle("");
              setCompany("");
              setBody("");
              close();
            }}
          >
            登録する
          </Button>
        </>
      )}
    >
      <Stack>
        <Input label="件名" value={title} onValueChange={setTitle} />
        <Input label="会社名" value={company} onValueChange={setCompany} />
        <Textarea label="内容" optional value={body} onValueChange={setBody} />
      </Stack>
    </Dialog>
  );
}

/** サンプル。問い合わせと案件を受け付けて、返し、変更を承認するアプリ */
export function SupportSample({ onExit }: { onExit: () => void }) {
  const [tickets, setTickets] = useState<readonly Ticket[]>(TICKETS);
  const [view, setView] = useState<View>("tickets");
  const [openId, setOpenId] = useState<string | null>(null);
  const [company, setCompany] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [drafts, setDrafts] = useState<Readonly<Record<string, ReplyDraft>>>({});
  const list = useTicketList(tickets);
  // 送っていない返信があるまま閉じるときは確かめる
  const guard = useLeaveGuard();
  useUnsavedChanges({
    dirty: Object.values(drafts).some((draft) => draft.text.trim() !== "" || draft.files.length > 0),
    label: "送っていない返信",
    onDiscard: () => setDrafts({}),
  });
  const opened = tickets.find((ticket) => ticket.id === openId);

  const item = (id: View, label: string, icon: React.ReactNode, tone: Tone) => (
    <NavItem
      label={label}
      icon={icon}
      tone={tone}
      current={view === id}
      href={`#${id}`}
      onClick={(event) => {
        event.preventDefault();
        setView(id);
      }}
    />
  );
  const bulk = (ids: readonly string[], change: Partial<Ticket>, label: string) => {
    const before = tickets;
    setTickets(tickets.map((ticket) => (ids.includes(ticket.id) ? { ...ticket, ...change, updated: TODAY } : ticket)));
    toast.success(label, { id: RESULT_TOAST, action: { label: "元に戻す", onClick: () => setTickets(before) } });
  };
  const add = (title: string, company: string, body: string) => {
    const id = `T-${1151 + tickets.filter((ticket) => Number(ticket.id.slice(2)) > 1150).length}`;
    setTickets([
      {
        id,
        title,
        company,
        contact: "ご担当者様",
        email: "contact@example.com",
        status: "new",
        urgent: false,
        assignee: null,
        due: addDays(TODAY, 3),
        updated: TODAY,
        entries: [{ id: "1", kind: "customer", author: company, at: "12/23", text: body || title }],
        files: [],
        related: [],
        change: null,
      },
      ...tickets,
    ]);
    toast.close(RESULT_TOAST);
    list.clear();
    setView("tickets");
    setOpenId(id);
  };
  const reset = (next: readonly Ticket[]) => {
    // 前のデータへの「元に戻す」を残さない
    toast.close(RESULT_TOAST);
    setTickets(next);
    list.clear();
    list.setSelected([]);
    setDrafts({});
    setView("tickets");
    setOpenId(null);
  };
  return (
    <AppFrame
      brand="問い合わせと案件"
      onHome={() => {
        setView("tickets");
        setOpenId(null);
      }}
      storageKey="um-love-ui:sample-support"
      fill="padded"
      headerActions={
        <>
          <Menu
            align="end"
            trigger={<IconButton label="サンプルのデータ" icon={<Database />} tooltipSide="bottom" />}
            items={[
              { label: "150 件にする", onSelect: () => reset(TICKETS) },
              { label: "0 件にする", onSelect: () => reset([]) },
            ]}
          />
        </>
      }
      nav={
        <>
          <NavGroup>
            {item("tickets", "問い合わせ", <Inbox />, "primary")}
            {item("companies", "会社", <Building2 />, "emerald")}
          </NavGroup>
          <NavGroup end>
            <NavItem
              label="サンプルを終える"
              icon={<LogOut />}
              href="?page=sample"
              onClick={(event) => {
                event.preventDefault();
                guard(() => {
                  toast.close(RESULT_TOAST);
                  onExit();
                });
              }}
            />
          </NavGroup>
        </>
      }
    >
      {view === "tickets" ? (
        <TicketList
          tickets={tickets}
          list={list}
          openId={opened?.id ?? null}
          onOpen={setOpenId}
          onBulk={bulk}
          onAdd={() => setIsAdding(true)}
          detail={
            opened && (
              <TicketDetail
                key={opened.id}
                ticket={opened}
                tickets={tickets}
                onOpen={setOpenId}
                draft={drafts[opened.id]}
                onDraftChange={(draft) => setDrafts((now) => ({ ...now, [opened.id]: draft }))}
                onChange={(next) => {
                  // 前の操作の「元に戻す」は、後の変更まで消すので閉じる
                  toast.close(RESULT_TOAST);
                  setTickets((now) => now.map((ticket) => (ticket.id === next.id ? next : ticket)));
                }}
              />
            )
          }
        />
      ) : (
        <CompanyList
          tickets={tickets}
          company={company}
          onCompanyChange={setCompany}
          onOpenTicket={(id) => {
            setView("tickets");
            setOpenId(id);
          }}
        />
      )}
      <AddDialog open={isAdding} onOpenChange={setIsAdding} onAdd={add} />
    </AppFrame>
  );
}
