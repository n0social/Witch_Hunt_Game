import type WebSocket from "ws";
import type { ChatLineMessage, ClientMessage, ServerMessage } from "@witch-hunt/shared";

const MAX_TEXT = 500;
const HISTORY_CAP = 80;

type UniversalPeer = {
  ws: WebSocket;
  playerId: string;
  displayName: string;
  canSendChat: boolean;
};

/**
 * App-wide lobby browser / intro chat — all sessions on this worker share one room.
 * Connect: GET /ws?channel=universal&playerId=&displayName=
 */
export class UniversalChatHub {
  private peers = new Map<string, UniversalPeer>();
  private history: ChatLineMessage[] = [];

  addConnection(
    playerId: string,
    displayName: string,
    ws: WebSocket,
    canSendChat: boolean
  ): void {
    const peer: UniversalPeer = { ws, playerId, displayName, canSendChat };
    this.peers.set(playerId, peer);
    for (const line of this.history) {
      ws.send(JSON.stringify(line));
    }
    ws.on("message", (data) => {
      this.onMessage(playerId, data.toString());
    });
    ws.on("close", () => {
      this.peers.delete(playerId);
    });
  }

  private onMessage(playerId: string, raw: string): void {
    let msg: ClientMessage;
    try {
      msg = JSON.parse(raw) as ClientMessage;
    } catch {
      return;
    }
    if (msg.type !== "chat" || typeof msg.text !== "string") return;
    const peer = this.peers.get(playerId);
    if (!peer) return;
    if (!peer.canSendChat || !peer.displayName) {
      const err: ServerMessage = {
        type: "error",
        code: "display_name_required",
        message: "Set a valid display name to chat",
      };
      if (peer.ws.readyState === peer.ws.OPEN) {
        peer.ws.send(JSON.stringify(err));
      }
      return;
    }
    const text = msg.text.trim().slice(0, MAX_TEXT);
    if (!text) return;
    const line: ChatLineMessage = {
      type: "chat_line",
      channel: "universal",
      senderName: peer.displayName,
      text,
      atMs: Date.now(),
    };
    this.history.push(line);
    if (this.history.length > HISTORY_CAP) {
      this.history.shift();
    }
    this.broadcast(line);
  }

  private broadcast(line: ChatLineMessage): void {
    const payload = JSON.stringify(line);
    for (const p of this.peers.values()) {
      if (p.ws.readyState === p.ws.OPEN) {
        p.ws.send(payload);
      }
    }
  }

  /** Test / diagnostics */
  peerCount(): number {
    return this.peers.size;
  }
}