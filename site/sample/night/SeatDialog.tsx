import { Button, DescriptionList, Dialog, Divider, NumberInput, Select, Stack } from "@uumee/um-love-ui";
import { useState } from "react";
import { arrivalTimes, clock, HOLD, type Place, type Seat, span } from "./data";

interface SeatDialogProps {
  place: Place;
  time: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTake: (seat: Seat) => void;
}

/** 着く時刻と人数を決める。決める前に、いつ出ればよいかと、いつまで待ってもらえるかを見せる */
export function SeatDialog({ place, time, open, onOpenChange, onTake }: SeatDialogProps) {
  const times = arrivalTimes(place);
  const [arrival, setArrival] = useState(times.find((item) => item >= time) ?? times[0] ?? place.close);
  const [people, setPeople] = useState<number | null>(1);
  const max = Math.min(place.seats ?? 1, 6);
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      title={`${place.name} の席を取る`}
      actions={(close) => (
        <>
          <Button onClick={close}>キャンセル</Button>
          <Button
            variant="solid"
            disabled={people === null}
            onClick={() => {
              onTake({ place: place.id, time: arrival, people: people ?? 1 });
              close();
            }}
          >
            席を取る
          </Button>
        </>
      )}
    >
      <Stack>
        <Select
          label="着く時刻"
          value={String(arrival)}
          onValueChange={(value) => setArrival(Number(value))}
          options={times.map((item) => ({ value: String(item), label: clock(item) }))}
        />
        <NumberInput
          label="人数"
          description={max === 1 ? "空いているのは 1 席です。" : `${max} 人まで取れます。`}
          unit="人"
          min={1}
          max={max}
          value={people}
          onValueChange={setPeople}
        />
        <Divider />
        <DescriptionList
          items={[
            { label: "出る時刻", value: `${clock(arrival - place.walk)}（歩いて ${place.walk} 分）` },
            { label: "席を空けて待つのは", value: `${clock(arrival + HOLD)} まで` },
            { label: "いられる時間", value: `${span(place.close - arrival)}（${clock(place.close)} まで）` },
          ]}
        />
      </Stack>
    </Dialog>
  );
}
