import type { MatchPrivateResponse } from "../../shared/api.js";
import { findLobbySeatForUser } from "./lobby-store.js";
import { loadMatchEngine } from "./engine-store.js";
import { buildPrivateStateForUser, toMatchPrivateResponse } from "./match-authority.js";

const EMPTY_LOBBY_PRIVATE: Omit<MatchPrivateResponse, "postId" | "seatIndex"> = {
  type: "match_private",
  alive: true,
  roleId: null,
  faction: null,
  teenId: null,
  day: {
    voteLocked: false,
    myVoteTarget: null,
    voteSilenced: false,
    voteBound: false,
  },
  night: {
    stepId: null,
    legalTargets: [],
    canPass: false,
    covenAllySeatIndices: [],
    seerResult: null,
    ministerNote: null,
    covenKillVoteLocked: false,
    myCovenKillTarget: null,
  },
  witchHunter: { canTakeShot: false, shotUsed: false },
  villageHag: {
    canCastOut: false,
    castLocked: false,
    castConsumed: false,
    legalTargets: [],
    myCastTarget: null,
  },
  voteAbility: null,
  playerJournal: [],
  confessor: { hintResult: null, revealedConfessor: null },
};

/** Private snapshot for a seated player before the match engine exists. */
export async function buildLobbyOrEnginePrivateResponse(
  postId: string,
  userId: string
): Promise<MatchPrivateResponse | null> {
  const engine = await loadMatchEngine(postId);
  if (engine) {
    return toMatchPrivateResponse(postId, buildPrivateStateForUser(engine, userId));
  }

  const seat = await findLobbySeatForUser(postId, userId);
  if (!seat) return null;

  return {
    ...EMPTY_LOBBY_PRIVATE,
    postId,
    seatIndex: seat.seatIndex,
  };
}