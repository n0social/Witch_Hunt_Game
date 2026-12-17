import {
  CLIENT_VERSION,
  devvitPrivateToEnvelope,
  devvitStateToPublicEnvelope,
  type DevvitMatchPrivateSnapshot,
  type DevvitMatchStateSnapshot,
  type PublicSeat,
} from "@witch-hunt/shared";
import type { InitResponse } from "../src/shared/api.js";

export const LAB_INIT: InitResponse = {
  type: "init",
  postId: "t3_ui_lab",
  subredditName: "witch_hunt_playtest",
  userId: "lab_user",
  displayName: "Sky",
  lobbyStatus: "open",
  seatsFilled: 5,
  seatsMax: 8,
};

function seat(
  seatIndex: number,
  displayName: string,
  ready: boolean,
  teenId: PublicSeat["teenId"]
): PublicSeat {
  return {
    seatIndex,
    playerId: `lab_${seatIndex}`,
    displayName,
    teenId,
    alive: true,
    castOutBeyondThreshold: false,
    revealedRoleId: null,
    ready,
  };
}

const LOBBY_SEATS: PublicSeat[] = [
  seat(0, "Sky", true, "T03"),
  seat(1, "Ada", true, "T01"),
  seat(2, "Bryn", false, "T05"),
  seat(3, "Cole", true, "T07"),
  seat(4, "Dana", false, null),
  seat(5, "Empty", false, null),
  seat(6, "Empty", false, null),
  seat(7, "Empty", false, null),
];

const lobbySnap: DevvitMatchStateSnapshot = {
  type: "match_state",
  postId: "t3_ui_lab",
  matchId: null,
  phase: "lobby",
  seatsFilled: 5,
  seatsMax: 8,
  seats: LOBBY_SEATS,
};

const daySnap: DevvitMatchStateSnapshot = {
  type: "match_state",
  postId: "t3_ui_lab",
  matchId: "t3_ui_lab",
  phase: "day",
  seatsFilled: 8,
  seatsMax: 8,
  seats: LOBBY_SEATS.map((s, i) => ({
    ...s,
    displayName: s.displayName === "Empty" ? `Pilgrim ${i + 1}` : s.displayName,
    ready: true,
    teenId: s.teenId ?? (`T0${(i % 6) + 1}` as PublicSeat["teenId"]),
  })),
  engine: {
    round: 1,
    voteDayNumber: 1,
    nightNumber: 0,
    nightStepId: null,
    cantorLogTail: ["Dawn breaks over the salt road.", "Speak your conscience."],
    phaseEndsAtMs: Date.now() + 120_000,
    winner: null,
    introDayActive: false,
    dayVoteOpen: false,
    lobby: {
      fillCount: 8,
      readyCount: 8,
      required: 8,
      semiOpenHint: "",
    },
    day: {
      subphase: "discussion",
      discussionEndsAtMs: Date.now() + 90_000,
      voteEndsAtMs: null,
      votesSubmitted: 0,
      votesEligible: 8,
      lastVoteTally: null,
      witchHunterVoteOpen: false,
      hagCastOpen: false,
      hagCastEndsAtMs: null,
    },
    night: {
      covenKillActive: false,
      covenVotesSubmitted: 0,
      covenVotesEligible: 0,
      stepEndsAtMs: null,
    },
  },
};

const privateSnap: DevvitMatchPrivateSnapshot = {
  type: "match_private",
  postId: "t3_ui_lab",
  seatIndex: 0,
  alive: true,
  roleId: "seer",
  faction: "pilgrim",
  teenId: "T03",
  day: {
    voteLocked: false,
    myVoteTarget: null,
    voteSilenced: false,
    voteBound: false,
  },
  night: {
    stepId: null,
    legalTargets: [1, 2, 3, 4, 5, 6, 7],
    canPass: true,
    covenAllySeatIndices: [],
    seerResult: null,
    ministerNote: null,
    covenKillVoteLocked: false,
    myCovenKillTarget: null,
  },
  playerJournal: ["You are the Seer.", "Study each face before night falls."],
};

export const LAB_LOBBY_PUBLIC = devvitStateToPublicEnvelope(lobbySnap);
export const LAB_MATCH_PUBLIC = devvitStateToPublicEnvelope(daySnap);
export const LAB_PRIVATE = devvitPrivateToEnvelope(privateSnap);

export const LAB_DISPLAY_NAME = "Sky";
export const LAB_CLIENT_VERSION = CLIENT_VERSION;