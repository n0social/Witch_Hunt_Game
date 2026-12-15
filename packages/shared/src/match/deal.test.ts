import { describe, expect, it } from "vitest";
import { LOBBY_SIZE } from "../constants.js";
import { shuffle, dealRandomizedPlacement } from "./deal.js";
import type { InternalSeat } from "./types.js";

function stagingSeats(): InternalSeat[] {
  return Array.from({ length: LOBBY_SIZE }, (_, seatIndex) => ({
    seatIndex,
    playerId: `p${seatIndex}`,
    displayName: `Player ${seatIndex}`,
    teenId: null,
    roleId: null,
    alive: false,
    ready: false,
    revealedRoleId: null,
  }));
}

describe("dealRandomizedPlacement", () => {
  it("permutes players onto seats independently of join order", () => {
    const seats = stagingSeats();
    dealRandomizedPlacement(seats, () => 0);
    const playerAtSeat = seats.map((s) => s.playerId);
    expect(new Set(playerAtSeat).size).toBe(8);
    expect(playerAtSeat).not.toEqual(["p0", "p1", "p2", "p3", "p4", "p5", "p6", "p7"]);
  });

  it("assigns 8 distinct teens and v1 role counts", () => {
    const seats = stagingSeats();
    dealRandomizedPlacement(seats);
    const teens = new Set(seats.map((s) => s.teenId));
    expect(teens.size).toBe(8);
    const roles = seats.map((s) => s.roleId).sort();
    expect(roles.filter((r) => r === "wayfarer").length).toBe(4);
    expect(roles.filter((r) => r === "witch").length).toBe(2);
  });
});

describe("shuffle", () => {
  it("changes order with biased rng", () => {
    const out = shuffle([1, 2, 3, 4], () => 0);
    expect(out).not.toEqual([1, 2, 3, 4]);
  });
});