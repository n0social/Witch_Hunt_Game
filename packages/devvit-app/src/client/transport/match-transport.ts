/**
 * Reddit Devvit match I/O — realtime fan-out with one-shot HTTP fallback.
 * Droplet client uses WebSocket; this adapter keeps UI logic swappable.
 */

import { connectRealtime } from "@devvit/web/client";
import type { InitResponse, JoinLobbyResponse, MatchStateResponse } from "../../shared/api.js";

export type MatchTransport = {
  init(): Promise<InitResponse>;
  joinLobby(displayName: string): Promise<JoinLobbyResponse>;
  fetchMatchState(): Promise<MatchStateResponse>;
  subscribeMatchState(
    postId: string,
    onMessage: (state: MatchStateResponse) => void
  ): () => void;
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
    async fetchMatchState() {
      return readJson(await fetch("/api/match/state"));
    },
    subscribeMatchState(postId, onMessage) {
      const connection = connectRealtime<MatchStateResponse>({
        channel: postId,
        onMessage: (msg) => {
          if (msg && typeof msg === "object" && msg.type === "match_state") {
            onMessage(msg);
          }
        },
      });
      return () => {
        void connection.disconnect();
      };
    },
  };
}