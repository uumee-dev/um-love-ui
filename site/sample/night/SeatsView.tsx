import { Button, Empty, PageHeader } from "@uumee/um-love-ui";
import { Armchair, Footprints } from "lucide-react";
import { nightScene } from "./art";
import { clock, HOLD, NOW, type Place, PLACES, type Seat, span } from "./data";
import { SCENES } from "./scenes";
import styles from "./Night.module.css";

interface SeatsViewProps {
  seats: readonly Seat[];
  onRelease: (seat: Seat) => void;
  onFind: () => void;
  onOpen: (id: Place["id"]) => void;
}

/** 取った席。知りたいのは「何時に出ればよいか」なので、店の名前より先に、出る時刻を置く */
export function SeatsView({ seats, onRelease, onFind, onOpen }: SeatsViewProps) {
  return (
    <>
      <PageHeader icon={<Armchair />} tone="amber" title="取った席" description="早い順に並びます。" />
      {seats.length === 0 ? (
        <Empty
          icon={<Armchair />}
          title="取った席はありません"
          description="今夜の店で席を取ると、出る時刻がここに出ます。"
          action={<Button onClick={onFind}>今夜の店を見る</Button>}
        />
      ) : (
        <ul className={styles.seats}>
          {seats.map((seat) => {
            const place = PLACES.find((item) => item.id === seat.place);
            if (!place) return null;
            const leave = seat.time - place.walk;
            return (
              <li key={seat.place}>
                <img src={nightScene(SCENES[place.id], true)} alt="" />
                <div className={styles.leave}>
                  <span>
                    <Footprints />
                    出る時刻
                  </span>
                  <b>{clock(leave)}</b>
                  <small>あと {span(leave - NOW)}</small>
                </div>
                <div className={styles.seat}>
                  <h2>{place.name}</h2>
                  <p>
                    {clock(seat.time)} に {seat.people} 人。{clock(seat.time + HOLD)} まで席を空けて待っています。
                  </p>
                  <div className={styles.actions}>
                    <Button size="sm" onClick={() => onOpen(place.id)}>
                      店を見る
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => onRelease(seat)}>
                      席を取り消す
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
