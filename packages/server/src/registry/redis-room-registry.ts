import type { MatchRoom } from "../match-room.js";
import type { RoomRegistry } from "./room-registry.js";

/**
 * Placeholder for horizontal scale — store lobbyId → workerId in Redis with TTL.
 * Implementation: see docs/server-operations.md (room registry, sticky sessions).
 *
 * TODO: connect REDIS_URL, SET lobby:{id} host with EX, GET on join routing.
 */
export class RedisRoomRegistry implements RoomRegistry {
  registerLocalRoom(_lobbyId: string, _room: MatchRoom): void {
    throw new Error("RedisRoomRegistry not implemented");
  }

  unregisterLocalRoom(_lobbyId: string): void {
    throw new Error("RedisRoomRegistry not implemented");
  }

  getLocalRoom(_lobbyId: string): MatchRoom | undefined {
    return undefined;
  }

  async resolveWsHost(_lobbyId: string): Promise<string | null> {
    throw new Error("RedisRoomRegistry not implemented");
  }
}