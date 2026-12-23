import { Badge, Button } from "@uumee/um-love-ui";
import { Armchair, Footprints, JapaneseYen } from "lucide-react";
import { useState } from "react";
import { nightScene } from "./art";
import { clock, closedText, isOpen, KINDS, NOW, type Place, type Seat, span, stayOf } from "./data";
import { SCENES } from "./scenes";
import styles from "./Night.module.css";

interface PlaceStageProps {
  place: Place;
  time: number;
  seat?: Seat;
  onTake: () => void;
  onRelease: (seat: Seat) => void;
}

/** 選んでいる 1 軒。決め手（雰囲気と、いられる時間）を、絵の上で読めるようにする */
export function PlaceStage({ place, time, seat, onTake, onRelease }: PlaceStageProps) {
  const isLit = isOpen(place, time);
  const src = nightScene(SCENES[place.id], isLit, true);
  // 前の絵を下に敷いたまま、新しい絵を重ねて出す。間に黒い面が見えない
  const [images, setImages] = useState([src]);
  if (images.at(-1) !== src) setImages([images.at(-1) ?? src, src]);
  const stay = stayOf(place, time);
  return (
    <section aria-label={place.name} data-on-image="" className={styles.stage}>
      {images.map((image, index) => (
        <img key={image} src={image} alt="" className={index > 0 ? styles.entering : undefined} />
      ))}
      <div className={styles.about}>
        <span className={styles.kind}>
          <Badge onImage>{KINDS[place.kind]}</Badge>
          {seat && (
            <Badge onImage tone="success">
              {clock(seat.time)} に {seat.people} 人で取りました
            </Badge>
          )}
        </span>
        <h2>{place.name}</h2>
        <p className={styles.note}>{place.note}</p>
        <p className={styles.stay} aria-live="polite">
          {isLit && place.seats === 0 ? (
            "今夜は満席です"
          ) : stay > 0 ? (
            <>
              {time === NOW ? "いまから行くと" : `${clock(time)} に入ると`}
              <b>{span(stay)}</b>
              いられます
              <small>{clock(place.close)} まで</small>
            </>
          ) : isLit ? (
            `${clock(place.close)} に閉まるので、もう入れません`
          ) : (
            closedText(place, time)
          )}
        </p>
        <ul className={styles.facts}>
          <li>
            <Footprints />
            歩いて {place.walk} 分
          </li>
          {isLit && place.seats !== 0 && (
            <li>
              <Armchair />
              {place.seats === null ? "予約なしで入れます" : `空席 ${place.seats}`}
            </li>
          )}
          <li>
            <JapaneseYen />
            {place.price}
          </li>
        </ul>
        {seat ? (
          <Button size="lg" variant="overlay" onClick={() => onRelease(seat)}>
            席を取り消す
          </Button>
        ) : (
          place.seats !== null && (
            <Button size="lg" variant="solid" disabled={place.seats === 0 || stay === 0} onClick={onTake}>
              席を取る
            </Button>
          )
        )}
      </div>
    </section>
  );
}
