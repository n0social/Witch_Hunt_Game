import {
  ALL_TEEN_IDS,
  V1_MINISTER_ROLE_ID,
  V1_SPECIALTY_ROLE_POOL,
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

/**
 * 8-player composition: 2 witches, 1 Minister, 2 random specialties, 3 Wayfarers.
 */
export function buildV1RoleDeck(rng: () => number = Math.random): RoleId[] {
  const specialties = shuffle([...V1_SPECIALTY_ROLE_POOL], rng).slice(0, 2);
  const citizens = shuffle<RoleId>(["wayfarer", "wayfarer", "doubter"], rng);
  const roles: RoleId[] = [
    "witch",
    "witch",
    V1_MINISTER_ROLE_ID,
    ...specialties,
    ...citizens,
  ];
  if (roles.length !== 8) {
    throw new Error(`buildV1RoleDeck: expected 8 roles, got ${roles.length}`);
  }
  return shuffle(roles, rng);
}

/**
 * At Deal: three independent server shuffles — players onto pillows (seat indices),
 * roles onto seats, teens onto seats. Join order does not determine pillow, teen, or role.
 */
export function dealRandomizedPlacement(
  seats: InternalSeat[],
  rng: () => number = Math.random
): void {
  const entrants = seats
    .filter((s) => s.playerId !== null)
    .map((s) => ({
      playerId: s.playerId!,
      displayName: s.displayName,
    }));
  if (entrants.length !== seats.length) {
    throw new Error(
      `dealRandomizedPlacement: need ${seats.length} players, got ${entrants.length}`
    );
  }

  const playersOnSeats = shuffle(entrants, rng);
  const roles = buildV1RoleDeck(rng);
  const teens = shuffle([...ALL_TEEN_IDS], rng).slice(0, seats.length) as TeenId[];

  for (let i = 0; i < seats.length; i++) {
    seats[i].playerId = playersOnSeats[i].playerId;
    seats[i].displayName = playersOnSeats[i].displayName;
    seats[i].roleId = roles[i];
    seats[i].teenId = teens[i];
    seats[i].alive = true;
    seats[i].ready = true;
    seats[i].revealedRoleId = null;
  }
}

/** @deprecated use dealRandomizedPlacement */
export function dealRolesAndTeens(
  seats: InternalSeat[],
  rng: () => number = Math.random
): void {
  dealRandomizedPlacement(seats, rng);
}

export function rolesInDeck(seats: InternalSeat[]): Set<RoleId> {
  const s = new Set<RoleId>();
  for (const seat of seats) {
    if (seat.roleId) s.add(seat.roleId);
  }
  return s;
}