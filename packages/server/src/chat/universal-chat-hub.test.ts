import { describe, expect, it } from "vitest";
import WebSocket, { WebSocketServer } from "ws";
import { createServer } from "node:http";
import type { ChatLineMessage } from "@witch-hunt/shared";
import { UniversalChatHub } from "./universal-chat-hub.js";

function waitOpen(ws: WebSocket): Promise<void> {
  return new Promise((resolve, reject) => {
    ws.addEventListener("open", () => resolve(), { once: true });
    ws.addEventListener("error", reject, { once: true });
  });
}

function waitMessage<T>(ws: WebSocket): Promise<T> {
  return new Promise((resolve) => {
    ws.addEventListener(
      "message",
      (ev) => {
        resolve(JSON.parse(ev.data as string) as T);
      },
      { once: true }
    );
  });
}

describe("UniversalChatHub", () => {
  it("broadcasts chat_line to all universal peers", async () => {
    const hub = new UniversalChatHub();
    const httpServer = createServer();
    const wss = new WebSocketServer({ server: httpServer, path: "/ws" });
    wss.on("connection", (ws, req) => {
      const url = new URL(req.url ?? "", "http://localhost");
      const playerId = url.searchParams.get("playerId") ?? "p0";
      const name =
        url.searchParams.get("displayName") ?? url.searchParams.get("name") ?? "A";
      const canSend = Boolean(name && name.trim());
      hub.addConnection(playerId, name, ws, canSend);
    });
    await new Promise<void>((r) => httpServer.listen(0, "127.0.0.1", () => r()));
    const port = (httpServer.address() as { port: number }).port;

    const a = new WebSocket(
      `ws://127.0.0.1:${port}/ws?channel=universal&playerId=a&displayName=Alice`
    );
    const b = new WebSocket(
      `ws://127.0.0.1:${port}/ws?channel=universal&playerId=b&displayName=Bob`
    );
    await Promise.all([waitOpen(a), waitOpen(b)]);

    const bPromise = waitMessage<ChatLineMessage>(b);
    a.send(JSON.stringify({ type: "chat", text: "hello attic" }));

    const line = await bPromise;
    expect(line.type).toBe("chat_line");
    expect(line.channel).toBe("universal");
    expect(line.senderName).toBe("Alice");
    expect(line.text).toBe("hello attic");

    a.close();
    b.close();
    wss.close();
    httpServer.close();
  });
});