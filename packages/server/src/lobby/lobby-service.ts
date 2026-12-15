import { randomUUID } from "node:crypto";
import { JOIN_TOKEN_TTL_SEC, LOBBY_SIZE, type JoinClaims } from "@witch-hunt/shared";
import { signJoinToken } from "../auth/join-token.js";
import { MatchRoom, type MatchRoomAuth } from "../match-room.js";
import type { RoomRegistry } from "../registry/room-registry.js";

export type CreateLobbyResult = { lobbyId: string };

export type JoinLobbyResult =
  | {
      ok: true;
      playerId: string;
      playerToken: string;
      seatIndex: number;
      lobbyId: string;
    }
  | { ok: false; code: "not_found" | "lobby_full" | "not_lobby" };

export type LobbyStatus = {
  lobbyId: string;
  fillCount: number;
  required: number;
  readyCount: number;
  phase: string;
  lobbyState: "open" | "filling" | "ready" | "in_match";
};

export class LobbyService {
  constructor(
    private registry: RoomRegistry,
    private joinSecret: string,
    private defaultLegacyMatchId: string | null,
    private roomAuth: MatchRoomAuth
  ) {}

  private getOrCreateRoom(lobbyId: string): MatchRoom {
    let room = this.registry.getLocalRoom(lobbyId);
    if (!room) {
      room = new MatchRoom(lobbyId, this.roomAuth);
      this.registry.registerLocalRoom(lobbyId, room);
    }
    return room;
  }

  createLobby(): CreateLobbyResult {
    const lobbyId = randomUUID();
    this.getOrCreateRoom(lobbyId);
    return { lobbyId };
  }

  ensureLegacyDevLobby(): MatchRoom | null {
    if (!this.defaultLegacyMatchId) return null;
    return this.getOrCreateRoom(this.defaultLegacyMatchId);
  }

  legacyMatchId(): string | null {
    return this.defaultLegacyMatchId;
  }

  joinLobby(
    lobbyId: string,
    displayName: string,
    playerId?: string
  ): JoinLobbyResult {
    const room = this.registry.getLocalRoom(lobbyId);
    if (!room) return { ok: false, code: "not_found" };

    const id = playerId ?? randomUUID();
    const seatIndex = room.engine.join(id, displayName.slice(0, 32));
    if (seatIndex === null) {
      const phase = room.engine.state.phase;
      if (phase !== "lobby") return { ok: false, code: "not_lobby" };
      return { ok: false, code: "lobby_full" };
    }

    const exp = Math.floor(Date.now() / 1000) + JOIN_TOKEN_TTL_SEC;
    const claims: JoinClaims = { playerId: id, lobbyId, seatIndex, exp };
    const playerToken = signJoinToken(claims, this.joinSecret);
    return { ok: true, playerId: id, playerToken, seatIndex, lobbyId };
  }

  getStatus(lobbyId: string): LobbyStatus | null {
    const room = this.registry.getLocalRoom(lobbyId);
    if (!room) return null;
    const st = room.engine.state;
    const fillCount = st.seats.filter((s) => s.playerId !== null).length;
    const readyCount = st.seats.filter((s) => s.ready).length;
    let lobbyState: LobbyStatus["lobbyState"] = "open";
    if (st.phase !== "lobby") lobbyState = "in_match";
    else if (fillCount >= LOBBY_SIZE) lobbyState = "ready";
    else if (fillCount > 0) lobbyState = "filling";

    return {
      lobbyId,
      fillCount,
      required: LOBBY_SIZE,
      readyCount,
      phase: st.phase,
      lobbyState,
    };
  }

  getRoom(lobbyId: string): MatchRoom | undefined {
    return this.registry.getLocalRoom(lobbyId);
  }
}