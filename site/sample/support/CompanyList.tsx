import { Badge, DataTable, DetailPane, Empty, ListDetail, PageHeader, type TableColumn, Text } from "@uumee/um-love-ui";
import { Building2 } from "lucide-react";
import { isOverdue, shortDate, STATUS, type Ticket } from "./data";

interface CompanyListProps {
  tickets: readonly Ticket[];
  /** 開いている会社の名前 */
  company: string | null;
  onCompanyChange: (company: string | null) => void;
  onOpenTicket: (id: string) => void;
}

const isOpen = (ticket: Ticket) => ticket.status !== "done";

interface CompanyRow {
  name: string;
  open: number;
  overdue: number;
  total: number;
  /** 途中の中で、期限がいちばん近いもの */
  next?: Ticket;
}

const COLUMNS: TableColumn<CompanyRow>[] = [
  { key: "name", label: "会社", render: (row) => row.name },
  {
    key: "overdue",
    label: "期限超過",
    align: "end",
    render: (row) =>
      row.overdue > 0 ? (
        <Text as="span" size="sm" color="danger" bold>
          {row.overdue}
        </Text>
      ) : (
        0
      ),
  },
  { key: "open", label: "途中", align: "end", render: (row) => row.open },
  { key: "total", label: "これまで", align: "end", hideOrder: 1, render: (row) => row.total },
  { key: "due", label: "次の期限", hideOrder: 3, render: (row) => (row.next ? shortDate(row.next.due) : "なし") },
  { key: "next", label: "次に対応する件名", hideOrder: 2, render: (row) => row.next?.title },
];

const TICKET_COLUMNS: TableColumn<Ticket>[] = [
  { key: "title", label: "途中の問い合わせ", render: (ticket) => ticket.title },
  {
    key: "status",
    label: "状態",
    render: (ticket) => <Badge tone={STATUS[ticket.status].tone}>{STATUS[ticket.status].label}</Badge>,
  },
  {
    key: "due",
    label: "期限",
    align: "end",
    render: (ticket) => (
      <Text as="span" size="sm" color={isOverdue(ticket) ? "danger" : undefined} bold={isOverdue(ticket)}>
        {shortDate(ticket.due)}
      </Text>
    ),
  },
];

/** 会社ごとに、途中の問い合わせを見る */
export function CompanyList({ tickets, company, onCompanyChange, onOpenTicket }: CompanyListProps) {
  const of = (name: string) => tickets.filter((ticket) => ticket.company === name);
  const rows = [...new Set(tickets.map((ticket) => ticket.company))]
    .map((name) => {
      const open = of(name).filter(isOpen);
      return {
        name,
        open: open.length,
        overdue: open.filter(isOverdue).length,
        total: of(name).length,
        next: open.toSorted((a, b) => a.due.localeCompare(b.due))[0],
      };
    })
    .toSorted((a, b) => b.overdue - a.overdue || b.open - a.open);
  const own = company === null ? [] : of(company);
  const rest = own.filter(isOpen).toSorted((a, b) => a.due.localeCompare(b.due));
  return (
    <ListDetail
      listHeader={
        <PageHeader
          title="会社"
          icon={<Building2 />}
          tone="emerald"
          description="会社ごとの、途中と期限超過の件数です。"
        />
      }
      listWidth={30}
      detailOpen={own.length > 0}
      onBack={() => onCompanyChange(null)}
      list={
        rows.length === 0 ? (
          <Empty icon={<Building2 />} title="会社はまだありません" />
        ) : (
          <DataTable
            label="会社の一覧"
            columns={COLUMNS}
            rows={rows}
            rowKey={(row) => row.name}
            current={company ?? undefined}
            onOpen={(row) => onCompanyChange(row.name)}
          />
        )
      }
    >
      {company !== null && own.length > 0 && (
        <DetailPane
          title={company}
          facts={[
            { label: "担当者", value: own[0].contact },
            { label: "途中", value: `${rest.length} 件` },
            { label: "これまで", value: `${own.length} 件` },
          ]}
        >
          <DataTable
            label="途中の問い合わせ"
            columns={TICKET_COLUMNS}
            rows={rest}
            rowKey={(ticket) => ticket.id}
            onOpen={(ticket) => onOpenTicket(ticket.id)}
            empty={<Empty title="途中の問い合わせはありません" />}
          />
        </DetailPane>
      )}
    </ListDetail>
  );
}
