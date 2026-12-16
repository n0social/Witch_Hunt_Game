import { DEV_MECHANICS_LOBBY_ID } from "../constants.js";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Lobby ids are UUIDs from the server, plus the fixed dev mechanics table. */
export function isValidLobbyId(id: string): boolean {
  if (typeof id !== "string" || id.length > 64) return false;
  if (id === DEV_MECHANICS_LOBBY_ID) return true;
  return UUID_RE.test(id);
}

/** Player ids are UUIDs (or dev-bot-* from dev fills). */
export function isValidPlayerId(id: string): boolean {
  if (typeof id !== "string" || id.length > 128 || id.length < 4) return false;
  if (id.startsWith("dev-bot-")) return /^dev-bot-[a-z0-9_-]+$/.test(id);
  return UUID_RE.test(id);
}

export function isValidQueueTicket(ticket: string): boolean {
  return typeof ticket === "string" && ticket.length <= 64 && UUID_RE.test(ticket);
}