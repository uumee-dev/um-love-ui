import { AppFrame, NavGroup, NavItem, SceneBackground, toast } from "@uumee/um-love-ui";
import { Armchair, LogOut, MoonStar } from "lucide-react";
import { useState } from "react";
import { clock, PLACES, type Place, type Seat } from "./data";
import { SeatsView } from "./SeatsView";
import { TonightView } from "./TonightView";

type ViewId = "tonight" | "seats";

/** サンプル。夜の街で、これから入る 1 軒を決めるアプリ */
export function NightSample({ onExit }: { onExit: () => void }) {
  const [view, setView] = useState<ViewId>("tonight");
  const [placeId, setPlaceId] = useState<Place["id"]>("blue");
  const [seats, setSeats] = useState<Seat[]>([]);
  const nameOf = (id: Place["id"]) => PLACES.find((place) => place.id === id)?.name ?? "";
  const take = (seat: Seat) => {
    setSeats((now) => [...now.filter((item) => item.place !== seat.place), seat].toSorted((a, b) => a.time - b.time));
    toast.success(`${nameOf(seat.place)} の席を取りました`, {
      description: `${clock(seat.time)}、${seat.people} 人`,
      action: view === "tonight" ? { label: "取った席を見る", onClick: () => setView("seats") } : undefined,
    });
  };
  const release = (seat: Seat) => {
    setSeats((now) => now.filter((item) => item.place !== seat.place));
    toast.success(`${nameOf(seat.place)} の席を取り消しました`, {
      action: {
        label: "元に戻す",
        onClick: () => setSeats((now) => [...now, seat].toSorted((a, b) => a.time - b.time)),
      },
    });
  };
  const item = (id: ViewId, label: string, icon: React.ReactNode, tone: "pink" | "amber", count?: number) => (
    <NavItem label={label} icon={icon} tone={tone} count={count} current={view === id} onClick={() => setView(id)} />
  );
  return (
    <AppFrame
      brand="夜の街"
      onHome={() => setView("tonight")}
      page={view}
      storageKey="um-love-ui:sample-night"
      background={<SceneBackground strength={0.4} />}
      nav={
        <>
          <NavGroup>
            {item("tonight", "今夜の店", <MoonStar />, "pink")}
            {item("seats", "取った席", <Armchair />, "amber", seats.length || undefined)}
          </NavGroup>
          <NavGroup end>
            <NavItem
              label="サンプルを終える"
              icon={<LogOut />}
              href="?page=sample"
              onClick={(event) => {
                event.preventDefault();
                onExit();
              }}
            />
          </NavGroup>
        </>
      }
    >
      {view === "tonight" ? (
        <TonightView placeId={placeId} onPlaceChange={setPlaceId} seats={seats} onTake={take} onRelease={release} />
      ) : (
        <SeatsView
          seats={seats}
          onRelease={release}
          onFind={() => setView("tonight")}
          onOpen={(id) => {
            setPlaceId(id);
            setView("tonight");
          }}
        />
      )}
    </AppFrame>
  );
}
