import { describe, expect, it } from "vitest";
import { MatchEngine } from "./engine.js";
import { LOBBY_SIZE } from "../constants.js";
import { nightActionStepId } from "./night-steps.js";

function fillLobby(engine: MatchEngine): void {
  for (let i = 0; i < LOBBY_SIZE; i++) {
    engine.join(`p${i}`, `Player ${i}`);
  }
}

function skipIntroDay(engine: MatchEngine): void {
  engine.endIntroDay();
}

describe("Coven Mother silence", () => {
  it("blocks circle vote on the vote day after dawn naming", () => {
    const engine = new MatchEngine("m-silence", {
      instantTimers: true,
      deckVersion: "v1",
    });
    fillLobby(engine);
    engine.devSetPlayerRole("p0", "matriarch");
    const victim = engine.state.seats.find((s) => s.playerId === "p1")!;
    skipIntroDay(engine);
    const r = engine.state.round;
    expect(
      engine.submitNightAction("p0", nightActionStepId(r, "matriarch"), {
        kind: "target",
        seatIndex: victim.seatIndex,
      })
    ).toBeNull();
    for (const s of engine.state.seats.filter((x) => x.roleId === "witch")) {
      if (!s.playerId) continue;
      engine.submitNightAction(s.playerId, nightActionStepId(r, "coven_kill"), {
        kind: "target",
        seatIndex: victim.seatIndex,
      });
    }
    engine.endNight();
    expect(victim.voteSilenced).toBe(true);
    expect(engine.state.cantorLog.some((l) => l.includes("silenced"))).toBe(true);
    expect(engine.submitDayVote(victim.playerId!, victim.seatIndex)).toBe("silenced");
  });
});

describe("Stockade Binder bind", () => {
  it("binds coven targets until next dawn", () => {
    const engine = new MatchEngine("m-bind", {
      instantTimers: true,
      deckVersion: "v1",
    });
    fillLobby(engine);
    engine.devSetPlayerRole("p0", "binder");
    engine.devSetPlayerRole("p1", "witch");
    skipIntroDay(engine);
    const r = engine.state.round;
    const witch = engine.state.seats.find((s) => s.playerId === "p1")!;
    expect(
      engine.submitNightAction("p0", nightActionStepId(r, "binder"), {
        kind: "target",
        seatIndex: witch.seatIndex,
      })
    ).toBeNull();
    engine.endNight();
    expect(witch.voteBound).toBe(true);
    expect(engine.state.cantorLog.some((l) => l.includes("bound"))).toBe(true);
    expect(engine.submitDayVote(witch.playerId!, 0)).toBe("bound");

    engine.resolveDayVote();
    engine.beginNight();
    expect(
      engine.submitNightAction(witch.playerId!, nightActionStepId(engine.state.round, "coven_kill"), {
        kind: "target",
        seatIndex: 0,
      })
    ).toBe("bound");
  });
});