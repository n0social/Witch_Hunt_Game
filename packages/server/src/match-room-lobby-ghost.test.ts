import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MatchRoom, type MatchRoomAuth } from "./match-room.js";

function mockWs() {
  return {
    readyState: 1,
    send: () => {},
    close: () => {},
  } as unknown as import("ws").default;
}

describe("MatchRoom lobby ghost seats", () => {
  const auth: MatchRoomAuth = {
    joinSecret: "test-secret",
    allowLegacyQueryJoin: true,
  };

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("vacates a seated player with no websocket after the idle TTL", () => {
    const room = new MatchRoom("ghost-idle", auth);
    try {
      room.engine.join("player-a", "Alice");
      expect(room.engine.seatByPlayer("player-a")).toBeDefined();
      vi.advanceTimersByTime(91_000);
      expect(room.engine.seatByPlayer("player-a")).toBeUndefined();
    } finally {
      room.dispose();
    }
  });

  it("keeps the seat while a websocket is connected", () => {
    const room = new MatchRoom("ghost-live", auth);
    try {
      room.engine.join("player-b", "Bob");
      room.addConnection("player-b", mockWs());
      vi.advanceTimersByTime(120_000);
      expect(room.engine.seatByPlayer("player-b")).toBeDefined();
    } finally {
      room.dispose();
    }
  });

  it("defers lobby disconnect vacate until ghost TTL elapses", () => {
    const room = new MatchRoom("ghost-ws", auth);
    const ws = mockWs();
    try {
      room.engine.join("player-c", "Cara");
      room.addConnection("player-c", ws);
      room.handleDisconnect("player-c", ws);
      expect(room.engine.seatByPlayer("player-c")).toBeDefined();
      vi.advanceTimersByTime(30_000);
      expect(room.engine.seatByPlayer("player-c")).toBeDefined();
      vi.advanceTimersByTime(61_000);
      expect(room.engine.seatByPlayer("player-c")).toBeUndefined();
    } finally {
      room.dispose();
    }
  });

  it("keeps an in-match seat until the reconnect grace ends", () => {
    const room = new MatchRoom("ghost-match", auth);
    const ws = mockWs();
    try {
      for (let i = 0; i < 8; i++) room.engine.join(`p${i}`, `P${i}`);
      expect(room.engine.state.phase).not.toBe("lobby");
      room.addConnection("p0", ws);
      const seatIndex = room.engine.seatByPlayer("p0")!.seatIndex;
      room.handleDisconnect("p0", ws);
      expect(room.engine.state.seats[seatIndex]?.alive).toBe(true);
      expect(room.engine.state.seats[seatIndex]?.playerId).toBe("p0");
      vi.advanceTimersByTime(89_000);
      expect(room.engine.state.seats[seatIndex]?.playerId).toBe("p0");
      vi.advanceTimersByTime(2_000);
      expect(room.engine.state.seats[seatIndex]?.playerId).toBeNull();
      expect(room.engine.state.seats[seatIndex]?.alive).toBe(false);
    } finally {
      room.dispose();
    }
  });

  it("drops an in-match seat immediately on leave", () => {
    const room = new MatchRoom("leave-match", auth);
    const ws = mockWs();
    try {
      for (let i = 0; i < 8; i++) room.engine.join(`p${i}`, `P${i}`);
      room.addConnection("p0", ws);
      const seatIndex = room.engine.seatByPlayer("p0")!.seatIndex;
      room.handleMessage("p0", JSON.stringify({ type: "leave_match" }));
      expect(room.engine.state.seats[seatIndex]?.playerId).toBeNull();
      expect(room.engine.state.seats[seatIndex]?.alive).toBe(false);
    } finally {
      room.dispose();
    }
  });
});