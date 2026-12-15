import { ROLE_FACTION, type RoleId } from "../constants.js";
import { factionOf } from "../win.js";
import type { InternalSeat } from "./types.js";
import type { NightResolution } from "./types.js";

export type NightActionRecord = {
  herbalistTarget: number | null;
  herbalistPassed: boolean;
  seerTarget: number | null;
  seerPassed: boolean;
  /** seat index -> vote target for coven members */
  covenVotes: Map<number, number | null>;
};

export function emptyNightActions(): NightActionRecord {
  return {
    herbalistTarget: null,
    herbalistPassed: false,
    seerTarget: null,
    seerPassed: false,
    covenVotes: new Map(),
  };
}

export function legalTargetsForRole(
  seats: InternalSeat[],
  actorSeatIndex: number,
  roleId: RoleId
): number[] {
  const actor = seats[actorSeatIndex];
  if (!actor?.alive || !actor.roleId) return [];
  if (roleId === "herbalist" || roleId === "seer") {
    return seats
      .filter((s) => s.alive && s.seatIndex !== actorSeatIndex)
      .map((s) => s.seatIndex);
  }
  if (roleId === "witch") {
    return seats
      .filter((s) => s.alive && factionOf(s.roleId!) !== "coven")
      .map((s) => s.seatIndex);
  }
  return [];
}

/** Majority coven kill target; null = no majority / no votes */
export function resolveCovenKillTarget(
  seats: InternalSeat[],
  covenVotes: Map<number, number | null>
): number | null {
  const tallies = new Map<number, number>();
  for (const seat of seats) {
    if (!seat.alive || seat.roleId !== "witch") continue;
    const vote = covenVotes.get(seat.seatIndex);
    if (vote === undefined || vote === null) continue;
    tallies.set(vote, (tallies.get(vote) ?? 0) + 1);
  }
  let bestTarget: number | null = null;
  let bestCount = 0;
  let tie = false;
  for (const [target, count] of tallies) {
    if (count > bestCount) {
      bestCount = count;
      bestTarget = target;
      tie = false;
    } else if (count === bestCount && count > 0) {
      tie = true;
    }
  }
  const activeCoven = seats.filter((s) => s.alive && s.roleId === "witch").length;
  const majority = Math.floor(activeCoven / 2) + 1;
  if (bestCount < majority || tie) return null;
  return bestTarget;
}

/**
 * End-of-night resolution — protects before kills, then investigations stored for dawn private reveal.
 * docs/automated-cantor.md: blocks → protects → kills → investigates (v1: protect + kill + seer only)
 */
export function resolveNight(
  seats: InternalSeat[],
  actions: NightActionRecord,
  allowCovenKill: boolean
): NightResolution {
  const killed = new Set<number>();
  let ritualFailed = false;
  const seerResults = new Map<
    number,
    { targetSeatIndex: number; faction: "pilgrim" | "coven" | "neutral" }
  >();

  let covenTarget: number | null = null;
  if (allowCovenKill) {
    covenTarget = resolveCovenKillTarget(seats, actions.covenVotes);
    if (covenTarget !== null) {
      const protectedSeat =
        actions.herbalistPassed || actions.herbalistTarget === null
          ? null
          : actions.herbalistTarget;
      if (protectedSeat === covenTarget) {
        ritualFailed = true;
      } else if (seats[covenTarget]?.alive) {
        killed.add(covenTarget);
      }
    }
  }

  if (!actions.seerPassed && actions.seerTarget !== null) {
    const seerSeat = seats.find((s) => s.alive && s.roleId === "seer");
    const target = seats[actions.seerTarget];
    if (seerSeat && target?.alive && target.roleId) {
      const f = ROLE_FACTION[target.roleId];
      seerResults.set(seerSeat.seatIndex, {
        targetSeatIndex: actions.seerTarget,
        faction: f,
      });
    }
  }

  return {
    killedSeatIndices: [...killed],
    ritualFailed,
    seerResults,
  };
}