import type { IncomingMessage, ServerResponse } from "node:http";
import type { LobbyService } from "../lobby/lobby-service.js";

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

export function createApiHandler(lobbies: LobbyService) {
  return async (req: IncomingMessage, res: ServerResponse): Promise<boolean> => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const path = url.pathname;

    if (req.method === "POST" && path === "/api/lobbies") {
      const created = lobbies.createLobby();
      json(res, 201, created);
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

    const joinMatch = path.match(/^\/api\/lobbies\/([^/]+)\/join$/);
    if (req.method === "POST" && joinMatch) {
      const lobbyId = decodeURIComponent(joinMatch[1]!);
      let body: { displayName?: string; playerId?: string };
      try {
        body = (await readJsonBody(req)) as { displayName?: string; playerId?: string };
      } catch {
        json(res, 400, { error: "bad_json" });
        return true;
      }
      const displayName =
        typeof body.displayName === "string" && body.displayName.trim()
          ? body.displayName.trim()
          : "Pilgrim";
      const playerId =
        typeof body.playerId === "string" && body.playerId.trim()
          ? body.playerId.trim()
          : undefined;
      const result = lobbies.joinLobby(lobbyId, displayName, playerId);
      if (!result.ok) {
        const status = result.code === "not_found" ? 404 : 409;
        json(res, status, { error: result.code });
        return true;
      }
      json(res, 200, {
        lobbyId: result.lobbyId,
        playerId: result.playerId,
        playerToken: result.playerToken,
        seatIndex: result.seatIndex,
      });
      return true;
    }

    return false;
  };
}