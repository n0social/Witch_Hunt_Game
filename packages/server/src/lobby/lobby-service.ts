import { randomUUID } from "node:crypto";
import {
  DEV_MECHANICS_LOBBY_ID,
  JOIN_TOKEN_TTL_SEC,
  LOBBY_SIZE,
  isDevMechanicsLobby,
  type JoinClaims,
} from "@witch-hunt/shared";
import { signJoinToken } from "../auth/join-token.js";
import { MatchRoom, type MatchRoomAuth } from "../match-room.js";
import type { RoomRegistry } from "../registry/room-registry.js";
import {
  DEFAULT_OPEN_LOBBY_POOL_MAX,
  DEFAULT_OPEN_LOBBY_POOL_MIN,
  desiredOpenLobbyPoolTarget,
  openLobbyPoolCounts,
} from "./open-lobby-pool.js";

export type CreateLobbyResult = { lobbyId: string };

export type JoinLobbyResult =
  | {
      ok: true;
      playerId: string;
      playerToken: string;
      seatIndex: number;
      lobbyId: string;
      wsUrl?: string;
    }
  | {
      ok: false;
      code: "not_found" | "lobby_full" | "not_lobby" | "wrong_worker";
      wsUrl?: string;
      workerId?: string;
    };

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

  ensureDevMechanicsLobby(): void {
    this.getOrCreateRoom(DEV_MECHANICS_LOBBY_ID);
  }

  ensureLegacyDevLobby(): MatchRoom | null {
    if (!this.defaultLegacyMatchId) return null;
    return this.getOrCreateRoom(this.defaultLegacyMatchId);
  }

  legacyMatchId(): string | null {
    return this.defaultLegacyMatchId;
  }

  async joinLobby(
    lobbyId: string,
    displayName: string,
    playerId?: string
  ): Promise<JoinLobbyResult> {
    let room = this.registry.getLocalRoom(lobbyId);
    if (!room) {
      const host = await this.registry.resolveRoomHost(lobbyId);
      if (host && host.workerId !== this.registry.workerId()) {
        return {
          ok: false,
          code: "wrong_worker",
          wsUrl: host.wsBaseUrl,
          workerId: host.workerId,
        };
      }
      return { ok: false, code: "not_found" };
    }

    if (isDevMechanicsLobby(lobbyId) && room.engine.state.phase !== "lobby") {
      room.engine.devResetToLobby();
      room.broadcast();
    }

    const id = playerId ?? randomUUID();
    const seatIndex = room.engine.join(id, displayName);
    if (seatIndex === null) {
      const phase = room.engine.state.phase;
      if (phase !== "lobby") return { ok: false, code: "not_lobby" };
      return { ok: false, code: "lobby_full" };
    }

    const exp = Math.floor(Date.now() / 1000) + JOIN_TOKEN_TTL_SEC;
    const claims: JoinClaims = { playerId: id, lobbyId, exp };
    const playerToken = signJoinToken(claims, this.joinSecret);
    const host = await this.registry.resolveRoomHost(lobbyId);
    const wsUrl = host?.wsBaseUrl;
    room.broadcast();
    return { ok: true, playerId: id, playerToken, seatIndex, lobbyId, wsUrl };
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

  leaveLobby(lobbyId: string, playerId: string): "ok" | "not_found" | "not_seated" {
    const room = this.registry.getLocalRoom(lobbyId);
    if (!room) return "not_found";
    return room.vacatePlayer(playerId) ? "ok" : "not_seated";
  }

  /** Lobby-phase seats only — bumps canvas nametags for connected match clients */
  updatePlayerDisplayName(playerId: string, displayName: string): number {
    let updated = 0;
    for (const lobbyId of this.registry.listLocalLobbyIds()) {
      const room = this.registry.getLocalRoom(lobbyId);
      if (!room) continue;
      if (room.engine.setDisplayName(playerId, displayName)) {
        room.broadcast();
        updated += 1;
      }
    }
    return updated;
  }

  /**
   * Keep at least `target` joinable lobbies (lobby phase, not full) for the browser UI.
   * Creates empty rooms until the pool is stocked.
   */
  ensureOpenLobbyPool(target = DEFAULT_OPEN_LOBBY_POOL_MIN): number {
    const capped = Math.min(64, Math.max(1, Math.floor(target)));
    const open = this.listOpenLobbies(64);
    const joinable = open.filter((row) => row.fillCount < LOBBY_SIZE);
    let created = 0;
    for (let need = capped - joinable.length; need > 0; need--) {
      this.createLobby();
      created += 1;
    }
    return created;
  }

  /** Demand-aware pool size (between min and max joinable empty tables). */
  computeOpenLobbyPoolTarget(
    min = DEFAULT_OPEN_LOBBY_POOL_MIN,
    max = DEFAULT_OPEN_LOBBY_POOL_MAX
  ): number {
    const open = this.listOpenLobbies(64);
    const { joinable, activeFilling } = openLobbyPoolCounts(open);
    return desiredOpenLobbyPoolTarget(joinable, activeFilling, min, max);
  }

  replenishOpenLobbyPool(
    min = DEFAULT_OPEN_LOBBY_POOL_MIN,
    max = DEFAULT_OPEN_LOBBY_POOL_MAX
  ): { target: number; created: number } {
    const target = this.computeOpenLobbyPoolTarget(min, max);
    return { target, created: this.ensureOpenLobbyPool(target) };
  }

  /** Open lobbies on this worker — lobby phase, sorted newest first (UUID v4 ≈ random). */
  listOpenLobbies(limit = 32): LobbyStatus[] {
    const ids = this.registry.listLocalLobbyIds();
    const rows: LobbyStatus[] = [];
    for (const lobbyId of ids) {
      const status = this.getStatus(lobbyId);
      if (!status || status.phase !== "lobby") continue;
      rows.push(status);
    }
    rows.sort((a, b) => b.lobbyId.localeCompare(a.lobbyId));
    return rows.slice(0, limit);
  }
}