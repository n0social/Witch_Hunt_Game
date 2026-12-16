import { describe, expect, it } from "vitest";
import { buildVoteAbilityPanelState } from "./ability-ui.js";
import type { InternalSeat } from "./match/types.js";

function seat(i: number, roleId: InternalSeat["roleId"]): InternalSeat {
  return {
    seatIndex: i,
    playerId: `p${i}`,
    displayName: `P${i}`,
    teenId: "T01",
    roleId,
    alive: true,
    ready: true,
    revealedRoleId: null,
    castOutImmune: false,
  };
}

describe("buildVoteAbilityPanelState", () => {
  it("shows witch coven kill ability at night", () => {
    const seats = Array.from({ length: 8 }, (_, i) =>
      seat(i, i < 2 ? "witch" : "wayfarer")
    );
    const panel = buildVoteAbilityPanelState(
      {
        phase: "night",
        seats,
        introDayActive: false,
        dayVoteOpen: false,
        hagCastOpen: false,
        hagCastConsumed: false,
        herbalistSalveUsed: false,
        hagCastTarget: undefined,
        voteDayNumber: 2,
        witchHunterVoteUsed: false,
        dayVoteLocked: new Set(),
        dayVotes: new Map(),
        nightActions: { covenVotes: new Map() },
        covenKillVoteLocked: new Set(),
      },
      0,
      "witch",
      true,
      "r1-s0-coven_kill",
      "coven_kill",
      null,
      [2, 3, 4],
      false,
      false,
      null
    );
    expect(panel.panelVisible).toBe(true);
    expect(panel.ability.showButton).toBe(true);
    expect(panel.ability.available).toBe(true);
    expect(panel.portraitsGreyed).toBe(false);
  });

  it("shows greyed ability button but not grey portraits for wayfarer at night", () => {
    const seats = [seat(0, "wayfarer"), seat(1, "witch")];
    const panel = buildVoteAbilityPanelState(
      {
        phase: "night",
        seats,
        introDayActive: false,
        dayVoteOpen: false,
        hagCastOpen: false,
        hagCastConsumed: false,
        herbalistSalveUsed: false,
        hagCastTarget: undefined,
        voteDayNumber: 2,
        witchHunterVoteUsed: false,
        dayVoteLocked: new Set(),
        dayVotes: new Map(),
        nightActions: { covenVotes: new Map() },
        covenKillVoteLocked: new Set(),
      },
      0,
      "wayfarer",
      true,
      null,
      null,
      null,
      [],
      false,
      false,
      null
    );
    expect(panel.panelVisible).toBe(true);
    expect(panel.portraitsGreyed).toBe(false);
    expect(panel.ability.showButton).toBe(true);
    expect(panel.ability.exhausted).toBe(true);
  });
});