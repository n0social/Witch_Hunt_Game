import type { PublicSeat } from "@witch-hunt/shared";

export type SeatRingMode =
  | "view"
  | "circle_vote"
  | "hag_cast"
  | "night_target"
  | "witch_hunter";

type SeatRingProps = {
  seats: PublicSeat[];
  selfName: string | null;
  selfSeatIndex: number | null;
  seatsMax: number;
  mode?: SeatRingMode;
  legalTargets?: number[];
  chosenTarget?: number | null;
  onSelectSeat?: (seatIndex: number) => void;
};

export function SeatRing({
  seats,
  selfName,
  selfSeatIndex,
  seatsMax,
  mode = "view",
  legalTargets = [],
  chosenTarget = null,
  onSelectSeat,
}: SeatRingProps) {
  const byIndex = new Map(seats.map((s) => [s.seatIndex, s]));
  const tiles: PublicSeat[] = [];
  for (let i = 0; i < seatsMax; i++) {
    tiles.push(
      byIndex.get(i) ?? {
        seatIndex: i,
        playerId: null,
        displayName: null,
        teenId: null,
        alive: false,
        castOutBeyondThreshold: false,
        revealedRoleId: null,
        ready: false,
      }
    );
  }

  const interactive = mode !== "view" && Boolean(onSelectSeat);
  const legal = new Set(legalTargets);

  return (
    <section className="devvit-seat-ring" aria-label="Circle seats">
      <div className="vote-seat-grid">
        {tiles.map((seat) => {
          const filled = Boolean(seat.displayName);
          const isSelf =
            selfSeatIndex !== null
              ? seat.seatIndex === selfSeatIndex
              : Boolean(filled && selfName && seat.displayName === selfName);
          const classes = ["vote-tile", "pixel-text"];
          if (!filled || !seat.alive) classes.push("vote-tile--empty");
          if (isSelf) classes.push("vote-tile--self");
          if (interactive && !legal.has(seat.seatIndex)) {
            classes.push("vote-tile--greyed");
          }
          if (chosenTarget === seat.seatIndex) classes.push("vote-tile--chosen");
          const label = filled ? seat.displayName!.slice(0, 3).toUpperCase() : "—";
          const canClick =
            interactive && legal.has(seat.seatIndex) && onSelectSeat && seat.alive;
          return (
            <button
              key={seat.seatIndex}
              type="button"
              className={classes.join(" ")}
              disabled={!canClick}
              title={filled ? seat.displayName! : "Empty seat"}
              onClick={() => canClick && onSelectSeat(seat.seatIndex)}
            >
              <span className="devvit-seat-initial">{label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}