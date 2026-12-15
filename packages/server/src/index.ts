import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { WebSocketServer } from "ws";
import { MatchRoom } from "./match-room.js";

const PORT = Number(process.env.PORT ?? 8787);

/** v1 dev: single default match; production → match service + Redis */
const defaultMatchId = process.env.MATCH_ID ?? "dev-lobby";
const rooms = new Map<string, MatchRoom>();

function getOrCreateRoom(matchId: string): MatchRoom {
  let room = rooms.get(matchId);
  if (!room) {
    room = new MatchRoom(matchId);
    rooms.set(matchId, room);
  }
  return room;
}

const httpServer = createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  res.writeHead(404);
  res.end();
});

const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

wss.on("connection", (ws, req) => {
  const url = new URL(req.url ?? "", `http://${req.headers.host}`);
  const matchId = url.searchParams.get("matchId") ?? defaultMatchId;
  const playerId = url.searchParams.get("playerId") ?? randomUUID();

  const room = getOrCreateRoom(matchId);
  room.addConnection(playerId, ws);

  ws.on("message", (data) => {
    room.handleMessage(playerId, data.toString());
  });

  ws.on("close", () => {
    room.removeConnection(playerId);
  });

  room.sendTo(playerId, {
    type: "cantor_line",
    text: "Welcome to the Attic Sanctum.",
    phase: room.engine.state.phase,
  });
  room.broadcast();
});

httpServer.listen(PORT, () => {
  console.log(`Witch Hunt match server listening on :${PORT} (ws path /ws)`);
  console.log(`Default matchId=${defaultMatchId}`);
});