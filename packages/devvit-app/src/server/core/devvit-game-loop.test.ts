/**
 * Devvit rebuild sanity: full lobby → deal → day/night cycles using shared MatchEngine
 * and the same applyClientMessageOnEngine path the Devvit server uses.
 */
import { describe, expect, it } from "vitest";
import {
  LOBBY_SIZE,
  MatchEngine,
  legalCovenKillTargets,
  nightActionStepId,
  seatParticipatesInCovenKillVote,
} from "@witch-hunt/shared";
import { applyClientMessageOnEngine } from "./match-client-actions.js";
import { validateChatText } from "@witch-hunt/shared";

const TEST_RNG = () => 0.37;

function fillAndDeal(engine: MatchEngine): string[] {
  const ids: string[] = [];
  for (let i = 0; i < LOBBY_SIZE; i++) {
    const id = `devvit-p${i}`;
    expect(engine.join(id, `Pilgrim${i}`)).not.toBeNull();
    ids.push(id);
  }
  if (engine.state.phase === "lobby") engine.forceDeal(TEST_RNG);
  expect(engine.state.phase).toBe("day");
  expect(engine.state.seats.every((s) => s.teenId != null)).toBe(true);
  return ids;
}

function advanceThroughIntroDay(engine: MatchEngine): void {
  engine.endIntroDay();
  expect(engine.state.phase).toBe("night");
}

function resolveCovenNight(engine: MatchEngine): void {
  const r = engine.state.round;
  const coven = engine.state.seats.filter(
    (s) => seatParticipatesInCovenKillVote(s) && s.playerId
  );
  const legal = legalCovenKillTargets(engine.state.seats);
  const target = legal[0] ?? null;
  for (const s of coven) {
    if (target !== null && s.playerId) {
      engine.submitNightAction(s.playerId, nightActionStepId(r, "coven_kill"), {
        kind: "target",
        seatIndex: target,
      });
    }
  }
  engine.endNight();
}

describe("devvit game loop (shared engine + server actions)", () => {
  it("runs lobby fill, deal with teens, intro day, first night, and match chat validation", () => {
    const engine = new MatchEngine("devvit-post-1", { instantTimers: true });
    const ids = fillAndDeal(engine);
    expect(ids).toHaveLength(LOBBY_SIZE);

    advanceThroughIntroDay(engine);
    resolveCovenNight(engine);

    expect(["day", "over"]).toContain(engine.state.phase);

    const chatOk = validateChatText("Circle whispers test");
    expect(chatOk.ok).toBe(true);

    const voter = ids.find((id) => {
      const seat = engine.seatByPlayer(id);
      return seat?.alive && engine.state.phase === "day" && engine.state.dayVoteOpen;
    });
    if (voter && engine.state.dayVoteOpen) {
      const seat = engine.seatByPlayer(voter)!;
      const target = engine.state.seats.find(
        (s) => s.alive && s.seatIndex !== seat.seatIndex
      );
      if (target) {
        const vote = applyClientMessageOnEngine(engine, voter, {
          type: "day_vote",
          targetSeatIndex: target.seatIndex,
        });
        expect(vote.ok).toBe(true);
      }
    }
  });

  it("rejects illegal join via action API (Devvit uses joinLobby HTTP)", () => {
    const engine = new MatchEngine("devvit-post-2", { instantTimers: true });
    const r = applyClientMessageOnEngine(engine, "x", {
      type: "join",
      matchId: "devvit-post-2",
      playerToken: "",
      displayName: "Nope",
    });
    expect(r.ok).toBe(false);
  });
});