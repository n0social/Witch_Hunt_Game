import type { ChatLineMessage } from "../protocol.js";
import { normalizeForModeration } from "./blocklist.js";

/** Ops / monitoring labels that must never appear in player-facing universal chat. */
const BLOCKED_SENDER_NAMES = new Set([
  "devvitbridge",
  "bridgebot",
  "netcheck",
]);

/**
 * Automated health-check chatter (bridge pings, smoke strings, etc.) — not player chat.
 * Kept out of universal chat send, history API, and web shells.
 */
export function isAutomatedProbeChatText(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("__wh_netcheck__")) return true;

  const norm = normalizeForModeration(trimmed);
  if (norm.includes("smoketest")) return true;
  if (norm.includes("bridgesmoke")) return true;
  if (norm.includes("devvitsmoke")) return true;
  if (norm.includes("netcheckping")) return true;
  if (norm.includes("bridgeping")) return true;
  return false;
}

export function isAutomatedProbeDisplayName(displayName: string): boolean {
  const norm = normalizeForModeration(displayName);
  if (!norm) return false;
  if (BLOCKED_SENDER_NAMES.has(norm)) return true;
  if (norm.includes("devvitbridge")) return true;
  if (norm.startsWith("netcheck")) return true;
  return false;
}

export function isAutomatedProbeChatLine(line: Pick<ChatLineMessage, "senderName" | "text">): boolean {
  if (isAutomatedProbeDisplayName(line.senderName)) return true;
  return isAutomatedProbeChatText(line.text);
}

export function filterPublicChatLines(lines: ChatLineMessage[]): ChatLineMessage[] {
  return lines.filter((line) => !isAutomatedProbeChatLine(line));
}