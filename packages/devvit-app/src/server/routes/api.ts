import { context, reddit } from "@devvit/web/server";
import { validateDisplayName } from "@witch-hunt/shared";
import { Hono } from "hono";
import type {
  ApiError,
  InitResponse,
  JoinLobbyResponse,
  MatchPrivateResponse,
  MatchReadyResponse,
  MatchStateResponse,
} from "../../shared/api.js";
import { joinLobbySeat, readLobbySnapshot } from "../core/lobby-store.js";
import { buildMatchStateResponse } from "../core/match-state.js";
import {
  advanceEngineTimers,
  buildPrivateStateForUser,
  getEngineWithTimerAdvance,
  mutateEngine,
  trySealLobby,
} from "../core/match-authority.js";
import { broadcastMatchState } from "../core/realtime-lobby.js";
import { saveMatchEngine } from "../core/engine-store.js";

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

  await trySealLobby(postId);
  await broadcastMatchState(postId);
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
  const state = await buildMatchStateResponse(postId);
  return c.json<MatchStateResponse>(state);
});

api.post("/match/tick", async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ApiError>({ status: "error", message: "postId required" }, 400);
  }
  const engine = await getEngineWithTimerAdvance(postId);
  if (engine) {
    const changed = advanceEngineTimers(engine);
    if (changed) {
      await saveMatchEngine(postId, engine);
      await broadcastMatchState(postId);
    }
  }
  return c.json<MatchStateResponse>(await buildMatchStateResponse(postId));
});

api.post("/match/ready", async (c) => {
  const { postId, userId } = context;
  if (!postId || !userId) {
    return c.json<ApiError>({ status: "error", message: "post and user required" }, 401);
  }

  const { ok, message } = await mutateEngine(postId, (engine) => {
    if (engine.state.phase !== "lobby") {
      return true;
    }
    const ready = engine.setReady(userId, true);
    if (!ready) return false;
    if (engine.state.seats.every((s) => s.playerId !== null)) {
      for (const seat of engine.state.seats) {
        seat.ready = true;
      }
      engine.forceDeal();
    }
    return true;
  });

  if (!ok) {
    return c.json<ApiError>({ status: "error", message: message ?? "ready_failed" }, 400);
  }
  return c.json<MatchReadyResponse>({ type: "match_ready", ok: true });
});

api.get("/match/private", async (c) => {
  const { postId, userId } = context;
  if (!postId || !userId) {
    return c.json<ApiError>({ status: "error", message: "post and user required" }, 401);
  }

  const engine = await getEngineWithTimerAdvance(postId);
  if (!engine) {
    return c.json<ApiError>({ status: "error", message: "No match engine for this post" }, 404);
  }

  const priv = buildPrivateStateForUser(engine, userId);
  const response: MatchPrivateResponse = {
    type: "match_private",
    postId,
    seatIndex: priv.seatIndex,
    alive: priv.alive,
    roleId: priv.roleId,
    faction: priv.faction,
    teenId: priv.teenId,
    day: priv.day,
    night: priv.night,
    playerJournal: priv.playerJournal,
  };
  return c.json(response);
});