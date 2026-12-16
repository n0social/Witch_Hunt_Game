import { context, reddit } from "@devvit/web/server";
import { validateDisplayName } from "@witch-hunt/shared";
import { Hono } from "hono";
import type { ApiError, InitResponse, JoinLobbyResponse, MatchStateResponse } from "../../shared/api.js";
import { joinLobbySeat, readLobbySnapshot } from "../core/lobby-store.js";

export const api = new Hono();

api.get("/init", async (c) => {
  const { postId, subredditName, userId } = context;
  if (!postId) {
    return c.json<ApiError>(
      { status: "error", message: "postId missing from Devvit context" },
      400
    );
  }

  const [snapshot, username] = await Promise.all([
    readLobbySnapshot(postId),
    reddit.getCurrentUsername(),
  ]);

  const fallbackName = username ? `u/${username}` : "Pilgrim";
  const nameCheck = validateDisplayName(fallbackName);
  const displayName = nameCheck.ok ? nameCheck.name : "Pilgrim";

  return c.json<InitResponse>({
    type: "init",
    postId,
    subredditName: subredditName ?? null,
    userId: userId ?? null,
    displayName,
    lobbyStatus: snapshot.lobbyStatus,
    seatsFilled: snapshot.seatsFilled,
    seatsMax: snapshot.seatsMax,
  });
});

api.post("/lobby/join", async (c) => {
  const { postId, userId } = context;
  if (!postId || !userId) {
    return c.json<ApiError>({ status: "error", message: "post and user required" }, 401);
  }

  const body = (await c.req.json().catch(() => ({}))) as { displayName?: string };
  const name =
    typeof body.displayName === "string" && body.displayName.trim()
      ? body.displayName.trim()
      : "Pilgrim";

  const result = await joinLobbySeat(postId, userId, name);
  if (!result.ok) {
    return c.json<ApiError>({ status: "error", message: result.message }, 400);
  }

  const snapshot = await readLobbySnapshot(postId);
  return c.json<JoinLobbyResponse>({
    type: "join_lobby",
    postId,
    displayName: result.displayName,
    seatsFilled: snapshot.seatsFilled,
    seatsMax: snapshot.seatsMax,
  });
});

api.get("/match/state", async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ApiError>({ status: "error", message: "postId required" }, 400);
  }
  const snapshot = await readLobbySnapshot(postId);
  return c.json<MatchStateResponse>({
    type: "match_state",
    postId,
    phase: snapshot.seatsFilled >= snapshot.seatsMax ? "intro" : "lobby",
    seatsFilled: snapshot.seatsFilled,
    seatsMax: snapshot.seatsMax,
    updatedAtMs: Date.now(),
  });
});