import { Badge, CardGrid, MediaCard, PageHeader, Slider, Text, ToggleGroup } from "@uumee/um-love-ui";
import { MoonStar } from "lucide-react";
import { useRef, useState } from "react";
import { nightScene } from "./art";
import { clock, closedText, DAWN, isOpen, type Kind, KINDS, NOW, type Place, PLACES, type Seat } from "./data";
import { PlaceStage } from "./PlaceStage";
import { SCENES } from "./scenes";
import { SeatDialog } from "./SeatDialog";
import styles from "./Night.module.css";

interface TonightViewProps {
  placeId: Place["id"];
  onPlaceChange: (id: Place["id"]) => void;
  seats: readonly Seat[];
  onTake: (seat: Seat) => void;
  onRelease: (seat: Seat) => void;
}

/** 上に、選んでいる 1 軒を大きな絵で。下に、同じ時刻に開いている店 */
export function TonightView({ placeId, onPlaceChange, seats, onTake, onRelease }: TonightViewProps) {
  const [time, setTime] = useState(NOW);
  const [kind, setKind] = useState<Kind | "all">("all");
  const [isTaking, setIsTaking] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const place = PLACES.find((item) => item.id === placeId) ?? PLACES[0];
  const shown = PLACES.filter((item) => kind === "all" || item.kind === kind);
  const openCount = shown.filter((item) => isOpen(item, time)).length;
  return (
    <>
      <PageHeader
        icon={<MoonStar />}
        tone="pink"
        title="今夜の店"
        description={`いま ${clock(NOW)}。中央通りから歩いて行ける ${PLACES.length} 軒です。`}
      />
      <div className={styles.page}>
        <div ref={stage} className={styles.anchor}>
          <PlaceStage
            place={place}
            time={time}
            seat={seats.find((seat) => seat.place === place.id)}
            onTake={() => setIsTaking(true)}
            onRelease={onRelease}
          />
        </div>
        <div className={styles.controls}>
          {/* 動かすと、その時刻に閉まっている店の灯りが消える */}
          <Slider
            label="入る時刻"
            min={NOW}
            max={DAWN}
            step={30}
            value={time}
            onValueChange={setTime}
            format={(value) => (value === NOW ? `いま（${clock(NOW)}）` : clock(value))}
          />
          <ToggleGroup
            label="したいこと"
            value={kind}
            onValueChange={setKind}
            options={[
              { value: "all", label: "すべて" },
              ...(Object.keys(KINDS) as Kind[]).map((id) => ({ value: id, label: KINDS[id] })),
            ]}
          />
        </div>
        <div className={styles.count} aria-live="polite">
          <Text bold>
            {time === NOW ? "いま" : `${clock(time)} に`}開いているのは {openCount} 軒
          </Text>
        </div>
        <CardGrid min={9.5}>
          {shown.map((item) => {
            const isLit = isOpen(item, time);
            const seat = seats.find(({ place: id }) => id === item.id);
            return (
              <MediaCard
                key={item.id}
                title={item.name}
                src={nightScene(SCENES[item.id], isLit)}
                aspect={16 / 10}
                tone="pink"
                current={item.id === place.id}
                onOpen={() => {
                  onPlaceChange(item.id);
                  // 大きな絵が画面の外にあるときだけ、見える所まで戻す
                  stage.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
                }}
                tags={
                  seat ? (
                    <Badge onImage size="sm" tone="success">
                      {clock(seat.time)} の席
                    </Badge>
                  ) : isLit && item.seats === 0 ? (
                    <Badge onImage size="sm" tone="warning">
                      満席
                    </Badge>
                  ) : undefined
                }
                meta={
                  isLit ? (
                    <>
                      <span>{clock(item.close)} まで</span>
                      <span>歩いて {item.walk} 分</span>
                    </>
                  ) : (
                    <span>{closedText(item, time)}</span>
                  )
                }
              />
            );
          })}
        </CardGrid>
      </div>
      <SeatDialog
        key={`${place.id}:${time}`}
        place={place}
        time={time}
        open={isTaking}
        onOpenChange={setIsTaking}
        onTake={onTake}
      />
    </>
  );
}
