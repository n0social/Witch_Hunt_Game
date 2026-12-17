import {
  CLIENT_VERSION,
  devvitPrivateToEnvelope,
  devvitStateToPublicEnvelope,
  type DevvitMatchPrivateSnapshot,
  type DevvitMatchStateSnapshot,
  type PrivateEnvelope,
  type PublicEnvelope,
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

const MATCH_SEATS = LOBBY_SEATS.map((s, i) => ({
  ...s,
  displayName: s.displayName === "Empty" ? `Pilgrim ${i + 1}` : s.displayName,
  ready: true,
  teenId: s.teenId ?? (`T0${(i % 6) + 1}` as PublicSeat["teenId"]),
}));

const dayDiscussionSnap: DevvitMatchStateSnapshot = {
  ...daySnap,
  seats: MATCH_SEATS,
};

const dayVoteSnap: DevvitMatchStateSnapshot = {
  ...daySnap,
  seats: MATCH_SEATS,
  engine: {
    ...daySnap.engine!,
    dayVoteOpen: true,
    day: {
      ...daySnap.engine!.day,
      subphase: "vote",
      discussionEndsAtMs: null,
      voteEndsAtMs: Date.now() + 60_000,
      votesSubmitted: 3,
      votesEligible: 8,
      lastVoteTally: { "2": 2, "5": 1 },
    },
  },
};

const nightSnap: DevvitMatchStateSnapshot = {
  ...daySnap,
  phase: "night",
  seats: MATCH_SEATS,
  engine: {
    ...daySnap.engine!,
    phase: "night",
    nightNumber: 1,
    nightStepId: "seer_vision",
    day: { ...daySnap.engine!.day, subphase: null },
    night: {
      covenKillActive: false,
      covenVotesSubmitted: 0,
      covenVotesEligible: 3,
      stepEndsAtMs: Date.now() + 45_000,
    },
  },
};

export const LAB_LOBBY_PUBLIC = devvitStateToPublicEnvelope(lobbySnap);
export const LAB_MATCH_DISCUSSION_PUBLIC = devvitStateToPublicEnvelope(dayDiscussionSnap);
export const LAB_MATCH_VOTE_PUBLIC = devvitStateToPublicEnvelope(dayVoteSnap);
export const LAB_MATCH_NIGHT_PUBLIC = devvitStateToPublicEnvelope(nightSnap);

/** @deprecated use LAB_MATCH_DISCUSSION_PUBLIC */
export const LAB_MATCH_PUBLIC = LAB_MATCH_DISCUSSION_PUBLIC;

const basePrivate = devvitPrivateToEnvelope(privateSnap);

export const LAB_PRIVATE_DISCUSSION: PrivateEnvelope = basePrivate;

export const LAB_PRIVATE_VOTE: PrivateEnvelope = {
  ...basePrivate,
  voteAbility: {
    panelVisible: true,
    portraitsGreyed: false,
    circleVote: {
      active: true,
      locked: false,
      myTarget: null,
      legalTargets: [1, 2, 3, 4, 5, 6, 7],
    },
    ability: {
      showButton: true,
      label: "Vision",
      description: "Peer at one pilgrim before dawn.",
      available: true,
      exhausted: false,
      submitted: false,
      legalTargets: [1, 2, 3, 4, 5, 6, 7],
      canPass: true,
      passLabel: "Pass",
      submit: null,
      myTarget: null,
    },
  },
};

export const LAB_PRIVATE_NIGHT: PrivateEnvelope = {
  ...basePrivate,
  night: {
    ...basePrivate.night,
    stepId: "seer_vision",
    legalTargets: [1, 2, 3, 4, 5, 6, 7],
    seerResult: null,
  },
  voteAbility: {
    panelVisible: true,
    portraitsGreyed: true,
    circleVote: {
      active: false,
      locked: true,
      myTarget: null,
      legalTargets: [],
    },
    ability: {
      showButton: true,
      label: "Vision",
      description: "Choose who to study.",
      available: true,
      exhausted: false,
      submitted: false,
      legalTargets: [1, 2, 3, 4, 5, 6, 7],
      canPass: false,
      passLabel: null,
      submit: null,
      myTarget: null,
    },
  },
};

/** @deprecated use LAB_PRIVATE_DISCUSSION */
export const LAB_PRIVATE = LAB_PRIVATE_DISCUSSION;

export type LabMatchPhase = "discussion" | "vote" | "night";

export function labMatchFixture(phase: LabMatchPhase): {
  match: PublicEnvelope;
  privateState: PrivateEnvelope;
  countdownText: string;
} {
  switch (phase) {
    case "vote":
      return {
        match: LAB_MATCH_VOTE_PUBLIC,
        privateState: LAB_PRIVATE_VOTE,
        countdownText: "Vote · 0:58",
      };
    case "night":
      return {
        match: LAB_MATCH_NIGHT_PUBLIC,
        privateState: LAB_PRIVATE_NIGHT,
        countdownText: "Night · Seer",
      };
    default:
      return {
        match: LAB_MATCH_DISCUSSION_PUBLIC,
        privateState: LAB_PRIVATE_DISCUSSION,
        countdownText: "Discussion · 1:32",
      };
  }
}

export const LAB_DISPLAY_NAME = "Sky";
export const LAB_CLIENT_VERSION = CLIENT_VERSION;

export const LADDER_CTA_URL = "https://witchhuntonline.duckdns.org/";