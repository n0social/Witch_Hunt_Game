import { describe, expect, it } from "vitest";
import { LOBBY_SIZE } from "@witch-hunt/shared";
import { verifyJoinToken } from "../auth/join-token.js";
import { InMemoryRoomRegistry } from "../registry/in-memory-room-registry.js";
import { LobbyService } from "./lobby-service.js";

const auth = { joinSecret: "test-secret", allowLegacyQueryJoin: false };

describe("LobbyService", () => {
  it("rejects 9th join", async () => {
    const registry = new InMemoryRoomRegistry();
    const service = new LobbyService(registry, "test-secret", null, auth);
    const { lobbyId } = service.createLobby();
    for (let i = 0; i < LOBBY_SIZE; i++) {
      const r = await service.joinLobby(lobbyId, `P${i}`);
      expect(r.ok).toBe(true);
    }
    const ninth = await service.joinLobby(lobbyId, "P9");
    expect(ninth.ok).toBe(false);
    if (!ninth.ok) expect(ninth.code).toBe("not_lobby");
  });

  it("scales pool target toward max when joinable slots run low", async () => {
    const registry = new InMemoryRoomRegistry();
    const service = new LobbyService(registry, "test-secret", null, auth);
    service.ensureOpenLobbyPool(3);
    const target = service.computeOpenLobbyPoolTarget(10, 32);
    expect(target).toBeGreaterThan(10);
  });

  it("stocks an open lobby pool for the browser", () => {
    const registry = new InMemoryRoomRegistry();
    const service = new LobbyService(registry, "test-secret", null, auth);
    const created = service.ensureOpenLobbyPool(3);
    expect(created).toBe(3);
    expect(service.listOpenLobbies(10)).toHaveLength(3);
    const again = service.ensureOpenLobbyPool(3);
    expect(again).toBe(0);
  });

  it("leaveLobby vacates a staged seat in lobby phase", async () => {
    const registry = new InMemoryRoomRegistry();
    const service = new LobbyService(registry, "test-secret", null, auth);
    const { lobbyId } = service.createLobby();
    const joined = await service.joinLobby(lobbyId, "Sky", "player-1");
    expect(joined.ok).toBe(true);
    expect(service.getStatus(lobbyId)?.fillCount).toBe(1);
    expect(service.leaveLobby(lobbyId, "player-1")).toBe("ok");
    expect(service.getStatus(lobbyId)?.fillCount).toBe(0);
  });

  it("issues tokens that verify for the lobby", async () => {
    const registry = new InMemoryRoomRegistry();
    const service = new LobbyService(registry, "test-secret", null, auth);
    const { lobbyId } = service.createLobby();
    const joined = await service.joinLobby(lobbyId, "Sky");
    expect(joined.ok).toBe(true);
    if (!joined.ok) return;
    const verified = verifyJoinToken(joined.playerToken, "test-secret");
    expect(verified.ok).toBe(true);
    if (verified.ok) {
      expect(verified.claims.lobbyId).toBe(lobbyId);
      expect(verified.claims.playerId).toBe(joined.playerId);
    }
  });
});