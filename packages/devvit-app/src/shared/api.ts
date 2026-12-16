/** Client ↔ Devvit server JSON contracts (Reddit shell). */

import type { MatchPhase, PublicSeat, WinResult } from "@witch-hunt/shared";

export type InitResponse = {
  type: "init";
  postId: string;
  subredditName: string | null;
  userId: string | null;
  displayName: string;
  lobbyStatus: "waiting" | "open";
  seatsFilled: number;
  seatsMax: number;
};

export type JoinLobbyResponse = {
  type: "join_lobby";
  postId: string;
  displayName: string;
  seatsFilled: number;
  seatsMax: number;
};

export type SeatPublic = {
  seatIndex: number;
  displayName: string | null;
};

export type MatchDayPublic = {
  subphase: "discussion" | "vote" | "hag_cast" | null;
  discussionEndsAtMs: number | null;
  voteEndsAtMs: number | null;
  votesSubmitted: number;
  votesEligible: number;
  lastVoteTally: Record<number, number> | null;
  witchHunterVoteOpen: boolean;
  hagCastOpen: boolean;
  hagCastEndsAtMs: number | null;
};

export type MatchNightPublic = {
  covenKillActive: boolean;
  covenVotesSubmitted: number;
  covenVotesEligible: number;
  stepEndsAtMs: number | null;
};

export type MatchLobbyPublic = {
  fillCount: number;
  readyCount: number;
  required: number;
  semiOpenHint: string;
};

export type MatchStateResponse = {
  type: "match_state";
  postId: string;
  /** Authoritative match id when engine exists (equals postId). */
  matchId: string | null;
  phase: MatchPhase | "lobby";
  seatsFilled: number;
  seatsMax: number;
  seats: PublicSeat[];
  updatedAtMs: number;
  /** Present once MatchEngine is sealed for this post. */
  engine?: {
    round: number;
    voteDayNumber: number;
    nightNumber: number;
    nightStepId: string | null;
    cantorLogTail: string[];
    phaseEndsAtMs: number | null;
    winner: WinResult | null;
    introDayActive: boolean;
    dayVoteOpen: boolean;
    lobby: MatchLobbyPublic;
    day: MatchDayPublic;
    night: MatchNightPublic;
  };
};

export type MatchReadyResponse = {
  type: "match_ready";
  ok: boolean;
};

export type MatchPrivateResponse = {
  type: "match_private";
  postId: string;
  seatIndex: number | null;
  alive: boolean;
  roleId: import("@witch-hunt/shared").RoleId | null;
  faction: import("@witch-hunt/shared").Faction | null;
  teenId: import("@witch-hunt/shared").TeenId | null;
  day: {
    voteLocked: boolean;
    myVoteTarget: number | null;
    voteSilenced: boolean;
    voteBound: boolean;
  };
  night: {
    stepId: string | null;
    legalTargets: number[];
    canPass: boolean;
    covenAllySeatIndices: number[];
    seerResult: { targetSeatIndex: number; hint: string } | null;
    ministerNote: string | null;
    covenKillVoteLocked: boolean;
    myCovenKillTarget: number | null;
  };
  playerJournal: string[];
};

export type ApiError = {
  status: "error";
  message: string;
};