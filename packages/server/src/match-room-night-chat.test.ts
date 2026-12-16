import { describe, expect, it } from "vitest";
import { factionOf } from "@witch-hunt/shared";
import { MatchRoom, type MatchRoomAuth } from "./match-room.js";

type Sent = { playerId: string; raw: string };

function mockWs(send: (raw: string) => void) {
  return {
    readyState: 1,
    send,
  } as unknown as import("ws").default;
}

describe("MatchRoom night chat", () => {
  const auth: MatchRoomAuth = {
    joinSecret: "test-secret",
    allowLegacyQueryJoin: true,
  };

  it("mutes living pilgrims at night; coven whisper only to coven", () => {
    const room = new MatchRoom("n-chat", auth);
    const sent: Sent[] = [];

    const connect = (playerId: string) => {
      room.addConnection(
        playerId,
        mockWs((raw) => {
          sent.push({ playerId, raw });
        })
      );
      room.handleMessage(
        playerId,
        JSON.stringify({
          type: "join",
          matchId: "n-chat",
          playerToken: playerId,
          displayName: playerId,
        })
      );
    };

    for (let i = 0; i < 8; i++) connect(`p${i}`);

    const engine = room.engine;
    engine.state.phase = "night";
    engine.state.round = 1;
    for (const seat of engine.state.seats) {
      seat.roleId = seat.seatIndex < 2 ? "witch" : "wayfarer";
      seat.alive = true;
    }
    const covenPlayerIds = engine.state.seats
      .filter(
        (s) =>
          s.playerId &&
          s.alive &&
          s.roleId &&
          factionOf(s.roleId) === "coven"
      )
      .map((s) => s.playerId!);
    expect(covenPlayerIds.length).toBe(2);

    const pilgrimSeat = engine.state.seats.find(
      (s) =>
        s.playerId &&
        s.alive &&
        s.roleId &&
        factionOf(s.roleId) !== "coven"
    );
    expect(pilgrimSeat?.playerId).toBeTruthy();

    sent.length = 0;
    room.handleMessage(
      pilgrimSeat!.playerId!,
      JSON.stringify({ type: "chat", text: "pilgrim try" })
    );

    const pilgrimErrors = sent
      .filter((s) => s.playerId === pilgrimSeat!.playerId)
      .map((s) => JSON.parse(s.raw) as { type: string; code?: string });
    expect(pilgrimErrors.some((m) => m.type === "error" && m.code === "night_chat_muted")).toBe(
      true
    );

    sent.length = 0;
    room.handleMessage(
      covenPlayerIds[0]!,
      JSON.stringify({ type: "chat", text: "coven plan" })
    );

    const covenLines = sent
      .map((s) => JSON.parse(s.raw) as { type: string; channel?: string; text?: string })
      .filter((m) => m.type === "chat_line" && m.text === "coven plan");

    expect(covenLines[0]?.channel).toBe("coven");
    const recipients = new Set(
      sent
        .filter((s) => {
          const m = JSON.parse(s.raw) as { type: string; text?: string };
          return m.type === "chat_line" && m.text === "coven plan";
        })
        .map((s) => s.playerId)
    );
    expect(recipients).toEqual(new Set(covenPlayerIds));
    expect(recipients.has(pilgrimSeat!.playerId!)).toBe(false);

    room.dispose();
  });
});