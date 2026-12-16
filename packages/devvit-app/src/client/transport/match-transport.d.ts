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
export declare function createDevvitMatchTransport(): MatchTransport;
