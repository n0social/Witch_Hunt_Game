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
  seerResults: Map<number, { targetSeatIndex: number; faction: "pilgrim" | "coven" | "neutral" }>;
};

export type MatchConfig = {
  discussionMs: number;
  voteMs: number;
  nightStepMs: number;
  /** Instant timers for unit tests */
  instantTimers: boolean;
};

export const DEFAULT_MATCH_CONFIG: MatchConfig = {
  discussionMs: 120_000,
  voteMs: 60_000,
  nightStepMs: 45_000,
  instantTimers: false,
};

export type MatchEndState = WinResult;