import {
  Avatar,
  Badge,
  Button,
  ConfirmDialog,
  DataTable,
  Empty,
  ListDetail,
  ListToolbar,
  Menu,
  PageHeader,
  SavedViews,
  SidePanel,
  Switch,
  type TableColumn,
  Text,
} from "@uumee/um-love-ui";
import { Inbox, ListFilter, Plus, SearchX, UserRound } from "lucide-react";
import { type ReactNode, useState } from "react";
import { PEOPLE } from "../../art/people";
import {
  isOverdue,
  isPending,
  nameOf,
  PERSON_IDS,
  shortDate,
  STATUS,
  STATUS_IDS,
  type Status,
  type Ticket,
} from "./data";
import { DUE_OPTIONS, dueGroup, type useTicketList } from "./useTicketList";
import styles from "./SupportSample.module.css";

/** まとめて変える内容 */
type Bulk = { ids: readonly string[] } & ({ status: Status } | { assignee: (typeof PERSON_IDS)[number] });

interface TicketListProps {
  tickets: readonly Ticket[];
  list: ReturnType<typeof useTicketList>;
  /** 開いている 1 件の id と、その中身 */
  openId: string | null;
  detail: ReactNode;
  onOpen: (id: string | null) => void;
  onBulk: (ids: readonly string[], change: Partial<Ticket>, label: string) => void;
  onAdd: () => void;
}

const COLUMNS: TableColumn<Ticket>[] = [
  {
    key: "title",
    label: "件名",
    render: (ticket) => (
      <span className={styles.subject}>
        <span>{ticket.title}</span>
        <small>{ticket.company}</small>
      </span>
    ),
  },
  {
    key: "status",
    label: "状態",
    canSort: true,
    render: (ticket) =>
      isPending(ticket) ? (
        <Badge tone="violet">承認待ち</Badge>
      ) : (
        <Badge tone={STATUS[ticket.status].tone}>{STATUS[ticket.status].label}</Badge>
      ),
  },
  {
    key: "assignee",
    label: "担当",
    hideOrder: 3,
    render: (ticket) =>
      ticket.assignee ? (
        <Avatar size="sm" name={nameOf(ticket.assignee)} tone={PEOPLE[ticket.assignee].tone} />
      ) : (
        <Text as="span" size="xs" color="muted">
          未割当
        </Text>
      ),
  },
  {
    key: "due",
    label: "期限",
    align: "end",
    canSort: true,
    render: (ticket) => (
      <Text as="span" size="sm" color={isOverdue(ticket) ? "danger" : undefined} bold={isOverdue(ticket)}>
        {shortDate(ticket.due)}
      </Text>
    ),
  },
  { key: "id", label: "番号", hideOrder: 1, render: (ticket) => ticket.id },
  { key: "updated", label: "更新", canSort: true, hideOrder: 2, render: (ticket) => shortDate(ticket.updated) },
];

/** 選んだ案件の、いまの値ごとの件数（「佐藤 3 件、未割当 2 件」） */
function breakdown(tickets: readonly Ticket[], valueOf: (ticket: Ticket) => string) {
  const counts = new Map<string, number>();
  for (const ticket of tickets) counts.set(valueOf(ticket), (counts.get(valueOf(ticket)) ?? 0) + 1);
  return [...counts].map(([value, count]) => `${value} ${count} 件`).join("、");
}

export function TicketList({ tickets, list, openId, detail, onOpen, onBulk, onAdd }: TicketListProps) {
  const [bulk, setBulk] = useState<{ change: Bulk; isOpen: boolean } | null>(null);
  const header = (
    <PageHeader
      title="問い合わせ"
      icon={<Inbox />}
      description="お客様からの質問と、社内の承認です。"
      actions={
        <Button variant="solid" icon={<Plus />} onClick={onAdd}>
          登録
        </Button>
      }
    />
  );
  if (tickets.length === 0)
    return (
      <>
        {header}
        <Empty
          icon={<Inbox />}
          title="問い合わせはまだありません"
          description="受け付けた内容を登録すると、ここに並びます。"
        />
      </>
    );
  const targets = bulk ? tickets.filter((ticket) => bulk.change.ids.includes(ticket.id)) : [];
  const next = bulk && ("status" in bulk.change ? STATUS[bulk.change.status].label : nameOf(bulk.change.assignee));
  const field = bulk && "status" in bulk.change ? "状態" : "担当";
  const ask = (change: Bulk) => setBulk({ change, isOpen: true });
  return (
    <SidePanel
      fill
      label="絞り込み"
      buttonIcon={<ListFilter />}
      badge={list.applied}
      buttonHidden={openId !== null}
      storageKey="um-love-ui:sample-support:filter"
      panel={
        <ListToolbar
          query={list.query}
          onQueryChange={(query) => list.set({ query })}
          placeholder="件名と会社名"
          filters={[
            {
              id: "due",
              label: "期限",
              value: list.due,
              onValueChange: (due) => list.set({ due }),
              options: DUE_OPTIONS,
            },
            {
              id: "status",
              label: "状態",
              value: list.status,
              onValueChange: (status) => list.set({ status }),
              options: [
                { value: "open", label: "完了以外" },
                ...STATUS_IDS.map((id) => ({ value: id as string, label: STATUS[id].label })),
                { value: "pending", label: "承認待ち" },
              ],
            },
            {
              id: "assignee",
              label: "担当",
              value: list.assignee,
              onValueChange: (assignee) => list.set({ assignee }),
              options: [
                { value: "none", label: "未割当" },
                ...PERSON_IDS.map((id) => ({ value: id as string, label: nameOf(id) })),
              ],
            },
          ]}
          sort={{
            options: [
              { value: "due", label: "期限" },
              { value: "updated", label: "更新", firstDirection: "desc" },
              { value: "status", label: "状態" },
            ],
            value: list.sort.key,
            direction: list.sort.direction,
            onChange: (key, direction) => list.set({ sort: { key, direction } }),
          }}
          display={
            <Switch
              label="期限でまとめる"
              checked={list.isGrouped}
              disabled={list.sort.key !== "due"}
              onCheckedChange={(isGrouped) => list.set({ isGrouped })}
            />
          }
          count={list.shown.length}
          total={tickets.length}
          actions={<SavedViews {...list.views} />}
        />
      }
    >
      <ListDetail
        listHeader={header}
        listWidth={34}
        detailOpen={openId !== null}
        onBack={() => onOpen(null)}
        storageKey="um-love-ui:sample-support:list"
        list={
          <DataTable
            label="問い合わせの一覧"
            columns={COLUMNS}
            rows={list.shown}
            rowKey={(ticket) => ticket.id}
            rowLabel={(ticket) => `${ticket.id} ${ticket.title}`}
            groupBy={list.isGrouped ? dueGroup : undefined}
            sort={list.sort}
            onSortChange={(sort) => list.set({ sort })}
            onOpen={(ticket) => onOpen(ticket.id)}
            current={openId ?? undefined}
            selected={list.selected}
            onSelectedChange={list.setSelected}
            bulkActions={(selected) => (
              <>
                <Menu
                  trigger={
                    <Button size="sm" icon={<UserRound />}>
                      担当を変える
                    </Button>
                  }
                  items={PERSON_IDS.map((id) => ({
                    label: nameOf(id),
                    onSelect: () => ask({ ids: selected, assignee: id }),
                  }))}
                />
                <Menu
                  trigger={<Button size="sm">状態を変える</Button>}
                  items={STATUS_IDS.map((id) => ({
                    label: STATUS[id].label,
                    onSelect: () => ask({ ids: selected, status: id }),
                  }))}
                />
              </>
            )}
            empty={
              <Empty
                icon={<SearchX />}
                title="当てはまる問い合わせはありません"
                action={
                  <Button size="sm" onClick={list.clear}>
                    絞り込みを解除
                  </Button>
                }
              />
            }
          />
        }
      >
        {detail}
      </ListDetail>
      <ConfirmDialog
        open={bulk?.isOpen ?? false}
        onOpenChange={(isOpen) => setBulk((now) => now && { ...now, isOpen })}
        title={`${targets.length} 件の${field}を「${next}」に変えますか？`}
        description={
          <Text size="sm" as="span">
            いまの{field}は、
            {breakdown(targets, (ticket) => (field === "状態" ? STATUS[ticket.status].label : nameOf(ticket.assignee)))}
            です。
          </Text>
        }
        targets={targets.map((ticket) => `${ticket.id} ${ticket.title}`)}
        confirmLabel="変更する"
        onConfirm={() => {
          if (!bulk) return;
          const { ids, ...change } = bulk.change;
          onBulk(ids, change, `${ids.length} 件の${field}を「${next}」に変えました`);
          list.setSelected([]);
        }}
      />
    </SidePanel>
  );
}
