import { Button, Text } from "@uumee/um-love-ui";
import { BookOpenCheck } from "lucide-react";
import { useState } from "react";
import { TICKETS } from "../support/data";
import styles from "./Compare.module.css";

/** 同じ件名の問い合わせを、多い順に数える */
const QUESTIONS = [...new Set(TICKETS.map((ticket) => ticket.title))]
  .map((title) => {
    const list = TICKETS.filter((ticket) => ticket.title === title);
    return {
      title,
      count: list.length,
      text: list[0].entries[0].text,
      companies: new Set(list.map((ticket) => ticket.company)).size,
    };
  })
  .filter((question) => question.count > 1)
  .toSorted((a, b) => b.count - a.count);

/** 同じ質問を減らす人の画面。質問の文そのものを読み、案内に載せるものを決める */
export function Repeated() {
  const [added, setAdded] = useState<readonly string[]>([]);
  const covered = QUESTIONS.filter((question) => added.includes(question.title)).reduce(
    (sum, item) => sum + item.count,
    0,
  );
  return (
    <div className={styles.repeat}>
      <p className={styles.answer}>
        {added.length === 0 ? (
          <>150 件のうち、同じ質問が {QUESTIONS.length} 種類あります。</>
        ) : (
          <>
            {added.length} 種類を案内に載せると、150 件のうち <b>{covered} 件</b>は、読めば分かるようになります。
          </>
        )}
      </p>
      <ol className={styles.questions}>
        {QUESTIONS.map((question) => {
          const isAdded = added.includes(question.title);
          return (
            <li key={question.title} data-added={isAdded || undefined}>
              <span className={styles.count}>
                <b>{question.count}</b>件
              </span>
              <span className={styles.quote}>
                <q>{question.text}</q>
                <Text as="span" size="xs" color="muted">
                  {question.companies} 社から
                </Text>
              </span>
              <Button
                size="sm"
                variant={isAdded ? "ghost" : "outline"}
                icon={<BookOpenCheck />}
                onClick={() =>
                  setAdded(isAdded ? added.filter((title) => title !== question.title) : [...added, question.title])
                }
              >
                {isAdded ? "載せるのをやめる" : "案内に載せる"}
              </Button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
