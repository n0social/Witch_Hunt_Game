import type { SeatPublic } from "../shared/api.js";

type SeatRingProps = {
  seats: SeatPublic[];
  selfName: string | null;
  seatsMax: number;
};

export function SeatRing({ seats, selfName, seatsMax }: SeatRingProps) {
  const byIndex = new Map(seats.map((s) => [s.seatIndex, s]));
  const tiles: SeatPublic[] = [];
  for (let i = 0; i < seatsMax; i++) {
    tiles.push(byIndex.get(i) ?? { seatIndex: i, displayName: null });
  }

  return (
    <section className="devvit-seat-ring" aria-label="Circle seats">
      <div className="vote-seat-grid">
        {tiles.map((seat) => {
          const filled = Boolean(seat.displayName);
          const isSelf = filled && selfName && seat.displayName === selfName;
          const classes = ["vote-tile", "pixel-text"];
          if (!filled) classes.push("vote-tile--empty");
          if (isSelf) classes.push("vote-tile--self");
          const label = filled ? seat.displayName!.slice(0, 3).toUpperCase() : "—";
          return (
            <button
              key={seat.seatIndex}
              type="button"
              className={classes.join(" ")}
              disabled
              title={filled ? seat.displayName! : "Empty seat"}
            >
              <span className="devvit-seat-initial">{label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}