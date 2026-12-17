import { ROLE_DISPLAY } from "@witch-hunt/shared";
import { SeatRing } from "../src/client/SeatRing.js";
import { LAB_LOBBY_PUBLIC, LAB_PRIVATE_DISCUSSION, LADDER_CTA_URL } from "./ui-lab-fixtures.js";

type Props = {
  displayName: string;
};

/** Ladder direction: tease the circle, hand off to the full web game (not a full match shell). */
export function LadderTeaserScreen({ displayName }: Props) {
  const roleLabel = LAB_PRIVATE_DISCUSSION.roleId
    ? ROLE_DISPLAY[LAB_PRIVATE_DISCUSSION.roleId]
    : "Traveler";

  return (
    <section className="devvit-screen devvit-screen--ladder" aria-label="Witch Hunt teaser">
      <p className="devvit-ui-lab-badge">UI lab — ladder (draft)</p>
      <p className="devvit-screen-kicker">This Reddit post</p>
      <h2 className="devvit-screen-title">One circle. Full game on the web.</h2>
      <p className="muted devvit-screen-lead">
        Playing as <strong>{displayName}</strong>. Sample card: <strong>{roleLabel}</strong>. The ladder ships a
        short hook here, then sends pilgrims to Witch Hunt Online.
      </p>

      <SeatRing
        seats={LAB_LOBBY_PUBLIC.seats}
        seatsMax={8}
        selfName={displayName}
        selfSeatIndex={LAB_PRIVATE_DISCUSSION.seatIndex}
        publicState={LAB_LOBBY_PUBLIC}
        privateState={LAB_PRIVATE_DISCUSSION}
        abilityArmed={false}
      />

      <div className="devvit-ladder-cta">
        <a className="kit-btn kit-btn--gold devvit-screen-primary" href={LADDER_CTA_URL} target="_blank" rel="noopener noreferrer">
          Play Witch Hunt Online
        </a>
        <p className="muted devvit-ladder-cta-hint">Opens witchhunt.duckdns.org — full stage, lobbies, and match.</p>
      </div>
    </section>
  );
}