import { BarList, Button, ListItem, Menu, Text, toast } from "@uumee/um-love-ui";
import { UserRoundPen } from "lucide-react";
import { useState } from "react";
import { PEOPLE, type PersonId } from "../../art/people";
import { isOverdue, nameOf, PERSON_IDS, shortDate, TICKETS } from "../support/data";
import styles from "./Compare.module.css";

const OPEN = TICKETS.filter((ticket) => ticket.status !== "done");
const UNASSIGNED = "none";
const idOf = (assignee: PersonId | null) => assignee ?? UNASSIGNED;

/** 遅れと偏りを直す人の画面。人ごとの量を比べ、多い所から少ない所へ移す */
export function Workload() {
  const [tickets, setTickets] = useState(OPEN);
  const of = (id: string) => tickets.filter((ticket) => idOf(ticket.assignee) === id);
  const lateOf = (id: string) => of(id).filter(isOverdue);
  const people = [...PERSON_IDS, UNASSIGNED];
  const [current, setCurrent] = useState(() => people.toSorted((a, b) => lateOf(b).length - lateOf(a).length)[0]);
  const name = current === UNASSIGNED ? nameOf(null) : nameOf(current as PersonId);
  const late = lateOf(current).toSorted((a, b) => a.due.localeCompare(b.due));
  return (
    <div className={styles.load}>
      <BarList
        label="担当ごとの、終わっていない問い合わせ"
        items={people.map((id) => ({
          id,
          label: id === UNASSIGNED ? nameOf(null) : nameOf(id as PersonId),
          value: of(id).length,
          note: `期限切れ ${lateOf(id).length} 件`,
          tone: id === UNASSIGNED ? "neutral" : PEOPLE[id as PersonId].tone,
        }))}
        unit="人"
        format={(value) => `${value} 件`}
        current={current}
        onOpen={setCurrent}
      />
      <div>
        <h3 className={styles.sub}>
          {name}の期限切れ<span>{late.length} 件</span>
        </h3>
        {late.length === 0 && (
          <Text size="sm" color="muted">
            遅れているものはありません。
          </Text>
        )}
        {late.slice(0, 4).map((ticket) => (
          <ListItem
            key={ticket.id}
            title={ticket.title}
            description={`${shortDate(ticket.due)} まで ${ticket.company}`}
            action={
              <Menu
                align="end"
                trigger={
                  <Button size="sm" icon={<UserRoundPen />}>
                    担当を替える
                  </Button>
                }
                items={PERSON_IDS.filter((id) => id !== current)
                  .toSorted((a, b) => of(a).length - of(b).length)
                  .map((id) => ({
                    // 決める前に、移した後の量が分かるようにする
                    label: `${nameOf(id)}（${of(id).length} 件が ${of(id).length + 1} 件になる）`,
                    onSelect: () => {
                      const before = tickets;
                      setTickets(tickets.map((item) => (item.id === ticket.id ? { ...item, assignee: id } : item)));
                      toast.success(`${nameOf(id)}に移しました`, {
                        action: { label: "元に戻す", onClick: () => setTickets(before) },
                      });
                    },
                  }))}
              />
            }
          />
        ))}
        {late.length > 4 && (
          <Text size="sm" color="muted">
            期限の古い 4 件です。ほかに {late.length - 4} 件あります。
          </Text>
        )}
      </div>
    </div>
  );
}
