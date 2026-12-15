import {
  ALL_TEEN_IDS,
  V1_ROLE_DECK,
  type RoleId,
  type TeenId,
} from "../constants.js";
import type { InternalSeat } from "./types.js";

export function shuffle<T>(arr: readonly T[], rng: () => number = Math.random): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function dealRolesAndTeens(
  seats: InternalSeat[],
  rng: () => number = Math.random
): void {
  const roles = shuffle([...V1_ROLE_DECK], rng);
  const teens = shuffle([...ALL_TEEN_IDS], rng).slice(0, seats.length) as TeenId[];
  for (let i = 0; i < seats.length; i++) {
    seats[i].roleId = roles[i];
    seats[i].teenId = teens[i];
    seats[i].alive = true;
    seats[i].revealedRoleId = null;
  }
}

export function rolesInDeck(seats: InternalSeat[]): Set<RoleId> {
  const s = new Set<RoleId>();
  for (const seat of seats) {
    if (seat.roleId) s.add(seat.roleId);
  }
  return s;
}