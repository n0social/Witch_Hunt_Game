import type { MatchStateResponse } from "../../shared/api.js";
import { readLobbySeats, readLobbySnapshot } from "./lobby-store.js";

export async function buildMatchStateResponse(postId: string): Promise<MatchStateResponse> {
  const [snapshot, seats] = await Promise.all([
    readLobbySnapshot(postId),
    readLobbySeats(postId),
  ]);
  return {
    type: "match_state",
    postId,
    phase: snapshot.seatsFilled >= snapshot.seatsMax ? "intro" : "lobby",
    seatsFilled: snapshot.seatsFilled,
    seatsMax: snapshot.seatsMax,
    seats,
    updatedAtMs: Date.now(),
  };
}