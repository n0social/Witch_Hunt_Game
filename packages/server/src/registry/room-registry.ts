import type { MatchRoom } from "../match-room.js";

/** Resolves which worker hosts a lobby/match and registers local rooms. */
export interface RoomRegistry {
  registerLocalRoom(lobbyId: string, room: MatchRoom): void;
  unregisterLocalRoom(lobbyId: string): void;
  getLocalRoom(lobbyId: string): MatchRoom | undefined;
  /** Host for sticky routing — single-process returns same origin. */
  resolveWsHost(lobbyId: string): Promise<string | null>;
}