import { addDays, type StatusTone, type TableSort, type Tone, useSavedViews } from "@uumee/um-love-ui";
import { useState } from "react";
import { isOverdue, isPending, ME, STATUS_IDS, type Ticket, TODAY } from "./data";

/** 期限のまとまり。過ぎたものから順に並べる */
const DUES: { id: string; label: string; tone: Tone | StatusTone; has: (ticket: Ticket) => boolean }[] = [
  { id: "overdue", label: "期限が過ぎた", tone: "danger", has: isOverdue },
  { id: "today", label: "今日まで", tone: "warning", has: (ticket) => ticket.due === TODAY },
  { id: "week", label: "1 週間以内", tone: "primary", has: (ticket) => ticket.due <= addDays(TODAY, 7) },
  { id: "later", label: "それより先", tone: "info", has: () => true },
];
const DONE = { id: "done", label: "完了", tone: "success" } as const;
export const DUE_OPTIONS = DUES.map(({ id, label }) => ({ value: id, label }));
export const dueGroup = (ticket: Ticket) =>
  ticket.status === "done" ? DONE : (DUES.find((group) => group.has(ticket)) ?? DUES[0]);

const STATUS_FILTERS: Record<string, (ticket: Ticket) => boolean> = {
  open: (ticket) => ticket.status !== "done",
  pending: isPending,
};
const isDone = (ticket: Ticket) => Number(ticket.status === "done");
const COMPARE: Record<string, (a: Ticket, b: Ticket) => number> = {
  updated: (a, b) => a.updated.localeCompare(b.updated) || a.id.localeCompare(b.id),
  due: (a, b) => isDone(a) - isDone(b) || a.due.localeCompare(b.due) || a.id.localeCompare(b.id),
  status: (a, b) => STATUS_IDS.indexOf(a.status) - STATUS_IDS.indexOf(b.status),
};

interface ListState {
  query: string;
  status: string | null;
  assignee: string | null;
  due: string | null;
  sort: TableSort;
  /** 期限でまとめて、見出しを出すか */
  isGrouped: boolean;
}

const ALL: ListState = {
  query: "",
  status: null,
  assignee: null,
  due: null,
  sort: { key: "due", direction: "asc" },
  isGrouped: true,
};
const VIEWS: { id: string; name: string; state: ListState }[] = [
  { id: "open", name: "対応が必要", state: { ...ALL, status: "open" } },
  { id: "mine", name: "自分の担当", state: { ...ALL, status: "open", assignee: ME } },
  { id: "overdue", name: "期限超過", state: { ...ALL, due: "overdue" } },
  { id: "unassigned", name: "未割当", state: { ...ALL, status: "open", assignee: "none" } },
  { id: "pending", name: "承認を待っている", state: { ...ALL, status: "pending" } },
  { id: "all", name: "すべて", state: ALL },
];

/** 一覧の絞り込み・並び順・保存したビュー */
export function useTicketList(tickets: readonly Ticket[]) {
  const [state, setState] = useState<ListState>(VIEWS[0].state);
  const [selected, setSelected] = useState<string[]>([]);
  const views = useSavedViews<ListState>({
    key: "um-love-ui:sample-support:views",
    current: state,
    apply: (next) => setState(next),
    initial: VIEWS,
  });
  const { query, status, assignee, due, sort } = state;
  const shown = tickets
    .filter((ticket) => `${ticket.id} ${ticket.title} ${ticket.company}`.includes(query))
    .filter((ticket) => status === null || (STATUS_FILTERS[status]?.(ticket) ?? ticket.status === status))
    .filter((ticket) => assignee === null || (ticket.assignee ?? "none") === assignee)
    .filter((ticket) => due === null || dueGroup(ticket).id === due)
    .toSorted((a, b) => COMPARE[sort.key](a, b) * (sort.direction === "asc" ? 1 : -1));
  return {
    ...state,
    shown,
    views,
    selected,
    setSelected,
    isGrouped: state.isGrouped && sort.key === "due",
    set: (patch: Partial<ListState>) => setState((now) => ({ ...now, ...patch })),
    clear: () => setState((now) => ({ ...ALL, sort: now.sort, isGrouped: now.isGrouped })),
    applied: [status, assignee, due].filter((value) => value !== null).length + (query ? 1 : 0),
  };
}
