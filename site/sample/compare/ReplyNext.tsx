import { Badge, Button, Empty, Message, Progress, Stack, Text, Textarea } from "@uumee/um-love-ui";
import { ArrowRight, Clock } from "lucide-react";
import { useState } from "react";
import { shortDate, type Ticket, TICKETS, TODAY } from "../support/data";
import styles from "./Compare.module.css";

const DAY = 86_400_000;
/** 今日のうちに返すもの。急ぐ順 */
const QUEUE = TICKETS.filter((ticket) => ticket.status !== "done" && ticket.status !== "waiting")
  .sort((a, b) => a.due.localeCompare(b.due))
  .slice(0, 12);
const lateDays = (ticket: Ticket) => Math.round((Date.parse(TODAY) - Date.parse(ticket.due)) / DAY);

/** 順に返事をする人の画面。一覧は出さず、次の 1 件を画面が出す */
export function ReplyNext() {
  const [queue, setQueue] = useState(QUEUE);
  const [text, setText] = useState("");
  const [ticket, next] = queue;
  const sent = QUEUE.length - queue.length;
  if (!ticket)
    return (
      <Empty
        title="今日の分は、すべて返しました"
        action={<Button onClick={() => setQueue(QUEUE)}>もう一度試す</Button>}
      />
    );
  const late = lateDays(ticket);
  return (
    <div className={styles.reply}>
      <Progress label="今日返す分" value={sent} max={QUEUE.length} note={`残り ${queue.length} 件`} />
      <div className={styles.letter}>
        <Stack direction="row" gap="sm" align="center" wrap>
          <Badge tone={late > 0 ? "danger" : "warning"} icon={<Clock />}>
            {late > 0 ? `期限から ${late} 日` : late === 0 ? "今日まで" : `${shortDate(ticket.due)} まで`}
          </Badge>
          <Text size="sm" color="muted">
            {ticket.company}
          </Text>
        </Stack>
        <h3 className={styles.title}>{ticket.title}</h3>
        <Message variant="plain" author={ticket.entries[0].author} time={ticket.entries[0].at}>
          {ticket.entries[0].text}
        </Message>
      </div>
      <Textarea label="返事" rows={4} value={text} onValueChange={setText} />
      <Stack direction="row" gap="sm" align="center" wrap>
        <Button
          variant="solid"
          disabled={text.trim() === ""}
          onClick={() => {
            setQueue(queue.slice(1));
            setText("");
          }}
        >
          送って次へ
        </Button>
        {next && <Button onClick={() => setQueue([...queue.slice(1), ticket])}>後に回す</Button>}
        {next && (
          <span className={styles.next}>
            <ArrowRight aria-hidden />
            次は「{next.title}」
          </span>
        )}
      </Stack>
    </div>
  );
}
