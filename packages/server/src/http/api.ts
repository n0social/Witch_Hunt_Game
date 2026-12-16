import { DEV_MECHANICS_LOBBY_ID, validateDisplayName } from "@witch-hunt/shared";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { LobbyService } from "../lobby/lobby-service.js";
import type { MatchmakingService } from "../matchmaking/matchmaking-service.js";
import type { SessionService } from "../auth/session-service.js";
import type { SessionRequestBody } from "../auth/platform-auth.js";
import type { RoomRegistry } from "../registry/room-registry.js";
import type { UniversalChatHub } from "../chat/universal-chat-hub.js";
import { verifyJoinToken } from "../auth/join-token.js";

function json(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  return JSON.parse(raw) as unknown;
}

export type ApiDeps = {
  lobbies: LobbyService;
  matchmaking: MatchmakingService;
  sessions: SessionService;
  registry: RoomRegistry;
  universalChat: UniversalChatHub;
  joinTokenSecret: string;
  /** Top up open lobby pool after a successful seat join */
  onLobbyJoined?: () => void;
};

export function createApiHandler(deps: ApiDeps) {
  const {
    lobbies,
    matchmaking,
    sessions,
    registry,
    universalChat,
    joinTokenSecret,
    onLobbyJoined,
  } = deps;

  return async (req: IncomingMessage, res: ServerResponse): Promise<boolean> => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const path = url.pathname;

    if (req.method === "POST" && path === "/api/auth/session") {
      let body: unknown;
      try {
        body = await readJsonBody(req);
      } catch {
        json(res, 400, { error: "bad_json" });
        return true;
      }
      const created = sessions.createSession(body as SessionRequestBody);
      if (!created.ok) {
        json(res, created.httpStatus, { error: created.error, message: created.message });
        return true;
      }
      json(res, 200, {
        sessionToken: created.sessionToken,
        playerId: created.playerId,
        displayName: created.displayName,
        platform: created.platform,
      });
      return true;
    }

    if (req.method === "POST" && path === "/api/matchmaking/enqueue") {
      let body: {
        displayName?: string;
        playerId?: string;
        sessionToken?: string;
      };
      try {
        body = (await readJsonBody(req)) as typeof body;
      } catch {
        json(res, 400, { error: "bad_json" });
        return true;
      }
      const mmName = validateDisplayName(body.displayName);
      const displayName = mmName.ok ? mmName.name : "Pilgrim";
      const result = matchmaking.enqueue({
        displayName,
        playerId: body.playerId,
        sessionToken: body.sessionToken,
      });
      if (!result.ok) {
        const status = result.code === "invalid_session" ? 401 : 409;
        json(res, status, { error: result.code });
        return true;
      }
      json(res, 200, { queueTicket: result.queueTicket, position: result.position });
      return true;
    }

    if (req.method === "DELETE" && path === "/api/matchmaking/enqueue") {
      let resolvedTicket = url.searchParams.get("ticket");
      if (!resolvedTicket) {
        try {
          const b = (await readJsonBody(req)) as { queueTicket?: string };
          resolvedTicket =
            typeof b.queueTicket === "string" && b.queueTicket.trim() ? b.queueTicket.trim() : null;
        } catch {
          resolvedTicket = null;
        }
      }
      if (!resolvedTicket) {
        json(res, 400, { error: "ticket_required" });
        return true;
      }
      const ok = matchmaking.cancel(resolvedTicket);
      json(res, ok ? 200 : 404, ok ? { cancelled: true } : { error: "not_found" });
      return true;
    }

    if (req.method === "GET" && path === "/api/matchmaking/status") {
      const ticket = url.searchParams.get("ticket");
      if (!ticket) {
        json(res, 400, { error: "ticket_required" });
        return true;
      }
      const entry = matchmaking.getStatus(ticket);
      if (!entry) {
        json(res, 404, { error: "not_found" });
        return true;
      }
      if (entry.state === "queued") {
        json(res, 200, { status: "queued", position: entry.position });
        return true;
      }
      if (entry.state === "cancelled") {
        json(res, 200, { status: "cancelled" });
        return true;
      }
      const host = entry.lobbyId ? await registry.resolveRoomHost(entry.lobbyId) : null;
      json(res, 200, {
        status: "matched",
        lobbyId: entry.lobbyId,
        playerId: entry.playerId,
        playerToken: entry.playerToken,
        seatIndex: entry.seatIndex,
        wsUrl: host?.wsBaseUrl,
        workerId: host?.workerId,
      });
      return true;
    }

    if (req.method === "POST" && path === "/api/lobbies") {
      const created = lobbies.createLobby();
      json(res, 201, created);
      return true;
    }

    if (req.method === "GET" && path === "/api/lobbies") {
      const limitParam = url.searchParams.get("limit");
      const limit =
        limitParam !== null && /^\d+$/.test(limitParam)
          ? Math.min(64, Math.max(1, Number(limitParam)))
          : 32;
      const open = lobbies.listOpenLobbies(limit);
      const devRow = lobbies.getStatus(DEV_MECHANICS_LOBBY_ID);
      const rows = open
        .filter((row) => row.lobbyId !== DEV_MECHANICS_LOBBY_ID)
        .map((row, i) => ({
          lobbyId: row.lobbyId,
          label: `Lobby ${i + 1}`,
          fillCount: row.fillCount,
          required: row.required,
          lobbyState: row.lobbyState,
        }));
      if (devRow) {
        rows.unshift({
          lobbyId: devRow.lobbyId,
          label: "[Lobby dev]",
          fillCount: devRow.fillCount,
          required: devRow.required,
          lobbyState: devRow.lobbyState,
        });
      }
      json(res, 200, { lobbies: rows });
      return true;
    }

    const lobbyMatch = path.match(/^\/api\/lobbies\/([^/]+)$/);
    if (req.method === "GET" && lobbyMatch) {
      const lobbyId = decodeURIComponent(lobbyMatch[1]!);
      const status = lobbies.getStatus(lobbyId);
      if (!status) {
        json(res, 404, { error: "not_found" });
        return true;
      }
      json(res, 200, status);
      return true;
    }

    if (req.method === "POST" && path === "/api/profile/display-name") {
      let body: { displayName?: string; playerId?: string; sessionToken?: string };
      try {
        body = (await readJsonBody(req)) as typeof body;
      } catch {
        json(res, 400, { error: "bad_json" });
        return true;
      }
      const parsed = validateDisplayName(body.displayName);
      if (!parsed.ok) {
        json(res, 400, { error: "invalid_display_name", code: parsed.code });
        return true;
      }
      let playerId =
        typeof body.playerId === "string" && body.playerId.trim()
          ? body.playerId.trim()
          : undefined;
      if (typeof body.sessionToken === "string" && body.sessionToken.trim()) {
        const resolved = sessions.resolvePlayerId(body.sessionToken.trim());
        if (!resolved) {
          json(res, 401, { error: "invalid_session" });
          return true;
        }
        playerId = resolved;
      }
      if (!playerId) {
        json(res, 400, { error: "player_id_required" });
        return true;
      }
      const lobbySeatsUpdated = lobbies.updatePlayerDisplayName(playerId, parsed.name);
      universalChat.updateDisplayName(playerId, parsed.name, true);
      json(res, 200, {
        ok: true,
        displayName: parsed.name,
        lobbySeatsUpdated,
      });
      return true;
    }

    const leaveMatch = path.match(/^\/api\/lobbies\/([^/]+)\/leave$/);
    if (req.method === "POST" && leaveMatch) {
      const lobbyId = decodeURIComponent(leaveMatch[1]!);
      let body: { playerId?: string; playerToken?: string };
      try {
        body = (await readJsonBody(req)) as typeof body;
      } catch {
        json(res, 400, { error: "bad_json" });
        return true;
      }
      let playerId: string | undefined =
        typeof body.playerId === "string" && body.playerId.trim()
          ? body.playerId.trim()
          : undefined;
      if (typeof body.playerToken === "string" && body.playerToken.trim()) {
        const verified = verifyJoinToken(body.playerToken.trim(), joinTokenSecret);
        if (!verified.ok) {
          json(res, 401, { error: "invalid_token" });
          return true;
        }
        if (verified.claims.lobbyId !== lobbyId) {
          json(res, 409, { error: "lobby_mismatch" });
          return true;
        }
        playerId = verified.claims.playerId;
      }
      if (!playerId) {
        json(res, 400, { error: "player_id_required" });
        return true;
      }
      const result = lobbies.leaveLobby(lobbyId, playerId);
      if (result === "not_found") {
        json(res, 404, { error: "not_found" });
        return true;
      }
      json(res, 200, { ok: true, vacated: result === "ok" });
      return true;
    }

    const joinMatch = path.match(/^\/api\/lobbies\/([^/]+)\/join$/);
    if (req.method === "POST" && joinMatch) {
      const lobbyId = decodeURIComponent(joinMatch[1]!);
      let body: { displayName?: string; playerId?: string; sessionToken?: string };
      try {
        body = (await readJsonBody(req)) as typeof body;
      } catch {
        json(res, 400, { error: "bad_json" });
        return true;
      }
      const parsedName = validateDisplayName(body.displayName);
      if (!parsedName.ok) {
        json(res, 400, { error: "invalid_display_name", code: parsedName.code });
        return true;
      }
      const displayName = parsedName.name;
      let playerId: string | undefined =
        typeof body.playerId === "string" && body.playerId.trim()
          ? body.playerId.trim()
          : undefined;
      if (typeof body.sessionToken === "string" && body.sessionToken.trim()) {
        const resolved = sessions.resolvePlayerId(body.sessionToken.trim());
        if (!resolved) {
          json(res, 401, { error: "invalid_session" });
          return true;
        }
        playerId = resolved;
      }
      const result = await lobbies.joinLobby(lobbyId, displayName, playerId);
      if (!result.ok) {
        if (result.code === "wrong_worker") {
          res.writeHead(409, {
            "Content-Type": "application/json",
            "X-Match-Worker": result.workerId ?? "",
          });
          res.end(
            JSON.stringify({
              error: result.code,
              wsUrl: result.wsUrl,
              workerId: result.workerId,
            })
          );
          return true;
        }
        const status = result.code === "not_found" ? 404 : 409;
        json(res, status, { error: result.code });
        return true;
      }
      json(res, 200, {
        lobbyId: result.lobbyId,
        playerId: result.playerId,
        playerToken: result.playerToken,
        seatIndex: result.seatIndex,
        wsUrl: result.wsUrl,
      });
      onLobbyJoined?.();
      return true;
    }

    return false;
  };
}