import type { RoleId, TeenId } from "../constants.js";
import type { WinResult } from "../win.js";

export type MatchPhase =
  | "lobby"
  | "deal"
  | "night"
  | "dawn"
  | "day"
  | "ended";

/** Public seat — no role_id */
export type PublicSeat = {
  seatIndex: number;
  playerId: string | null;
  displayName: string | null;
  teenId: TeenId | null;
  alive: boolean;
  /** Set when eliminated (unless mystery mode) */
  revealedRoleId: RoleId | null;
  ready: boolean;
};

export type InternalSeat = {
  seatIndex: number;
  playerId: string | null;
  displayName: string | null;
  teenId: TeenId | null;
  roleId: RoleId | null;
  alive: boolean;
  ready: boolean;
  revealedRoleId: RoleId | null;
};

export type NightResolution = {
  killedSeatIndices: number[];
  /** Coven ritual failed (protected) — public at dawn without naming protect target */
  ritualFailed: boolean;
  seerResults: Map<number, { targetSeatIndex: number; hint: string }>;
};

export type DeckVersion = "v1" | "v2";

export type MatchConfig = {
  discussionMs: number;
  voteMs: number;
  nightStepMs: number;
  /** Instant timers for unit tests */
  instantTimers: boolean;
  deckVersion: DeckVersion;
};

export const DEFAULT_MATCH_CONFIG: MatchConfig = {
  discussionMs: 30_000,
  voteMs: 45_000,
  nightStepMs: 15_000,
  instantTimers: false,
  deckVersion: "v1",
};

export type MatchEndState = WinResult;