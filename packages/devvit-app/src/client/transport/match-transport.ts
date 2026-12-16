/**
 * Reddit Devvit match I/O — polling today; connectRealtime fan-out later.
 * Droplet client uses WebSocket; this adapter keeps UI logic swappable.
 */

import type { InitResponse, JoinLobbyResponse, MatchStateResponse } from "../../shared/api.js";

export type MatchTransport = {
  init(): Promise<InitResponse>;
  joinLobby(displayName: string): Promise<JoinLobbyResponse>;
  pollMatchState(): Promise<MatchStateResponse>;
};

async function readJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message ?? `HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

export function createDevvitMatchTransport(): MatchTransport {
  return {
    async init() {
      return readJson(await fetch("/api/init"));
    },
    async joinLobby(displayName: string) {
      return readJson(
        await fetch("/api/lobby/join", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ displayName }),
        })
      );
    },
    async pollMatchState() {
      return readJson(await fetch("/api/match/state"));
    },
  };
}