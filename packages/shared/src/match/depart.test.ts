import { describe, expect, it } from "vitest";
import { LOBBY_SIZE } from "../constants.js";
import { MatchEngine } from "./engine.js";

describe("playerDeparted", () => {
  it("vacates lobby seat on disconnect", () => {
    const engine = new MatchEngine("m1");
    engine.join("p1", "One");
    engine.join("p2", "Two");
    expect(engine.playerDeparted("p1")).toBe(true);
    expect(engine.state.seats[0].playerId).toBe(null);
    expect(engine.state.seats.filter((s) => s.playerId).length).toBe(1);
  });

  it("both witches leaving gives pilgrim win when no other coven seats remain", () => {
    const engine = new MatchEngine("m1", {
      instantTimers: true,
      deckVersion: "v1",
    });
    for (let i = 0; i < LOBBY_SIZE; i++) {
      engine.join(`p${i}`, `P${i}`);
    }
    const witches = engine.state.seats.filter((s) => s.roleId === "witch");
    expect(witches.length).toBe(2);
    engine.playerDeparted(witches[0].playerId!);
    expect(engine.state.phase).not.toBe("ended");
    engine.playerDeparted(witches[1].playerId!);
    expect(engine.state.phase).toBe("ended");
    expect(engine.state.winner?.winner).toBe("pilgrim");
  });
});