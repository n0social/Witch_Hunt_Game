import { redis } from "@devvit/web/server";
import { playtestServerError, playtestServerLog } from "../debug/playtest-log.js";
import {
  filterPublicChatLines,
  isValidPlayerId,
  validateDisplayName,
  type ChatLineMessage,
} from "@witch-hunt/shared";

const DEFAULT_WEB_ORIGIN = "https://witchhuntonline.duckdns.org";
const SESSION_TTL_SEC = 50 * 60;

let lastBridgeHealthy = true;

type WebSessionCache = {
  sessionToken: string;
  playerId: string;
  displayName: string;
};

function webOrigin(): string | null {
  const raw = (process.env.WITCH_HUNT_WEB_ORIGIN ?? DEFAULT_WEB_ORIGIN).trim();
  if (!raw || raw === "0" || raw === "off") return null;
  return raw.replace(/\/$/, "");
}

export function isWebGlobalChatEnabled(): boolean {
  return webOrigin() !== null;
}

/** False after Reddit PERMISSION_DENIED or other bridge failure on last history fetch. */
export function isWebGlobalChatBridgeHealthy(): boolean {
  return lastBridgeHealthy;
}

function sessionRedisKey(userId: string): string {
  return `wh:web-session:${userId}`;
}

function webPlayerId(userId: string): string {
  const safe = userId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 110);
  const id = `rd-${safe}`;
  return isValidPlayerId(id) ? id : `rd-${safe.slice(0, 120)}`;
}

async function readCachedSession(userId: string): Promise<WebSessionCache | null> {
  const raw = await redis.get(sessionRedisKey(userId));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as WebSessionCache;
    if (
      typeof parsed.sessionToken === "string" &&
      typeof parsed.playerId === "string" &&
      typeof parsed.displayName === "string"
    ) {
      return parsed;
    }
  } catch {
    /* ignore */
  }
  return null;
}

async function mintWebSession(
  userId: string,
  displayName: string
): Promise<WebSessionCache> {
  const origin = webOrigin();
  if (!origin) throw new Error("global_chat_disabled");

  const playerId = webPlayerId(userId);
  let res: Response;
  try {
    res = await fetch(`${origin}/api/auth/session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ platform: "web", displayName, playerId }),
    });
  } catch (e) {
    throw new Error(formatWebFetchError(e));
  }
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message ?? `session_http_${res.status}`);
  }
  const body = (await res.json()) as {
    sessionToken: string;
    playerId: string;
    displayName: string;
  };
  const cache: WebSessionCache = {
    sessionToken: body.sessionToken,
    playerId: body.playerId,
    displayName: body.displayName,
  };
  await redis.set(sessionRedisKey(userId), JSON.stringify(cache));
  await redis.expire(sessionRedisKey(userId), SESSION_TTL_SEC);
  return cache;
}

async function ensureWebSession(
  userId: string,
  displayName: string
): Promise<WebSessionCache> {
  const cached = await readCachedSession(userId);
  if (cached && cached.displayName === displayName) return cached;
  return mintWebSession(userId, displayName);
}

function formatWebFetchError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  if (msg.includes("PERMISSION_DENIED") || msg.includes("not allowed")) {
    return "Reddit blocked outbound HTTP to the website. Republish after devvit.json http.domains includes witchhunt.duckdns.org";
  }
  return msg;
}

export async function fetchWebGlobalChatHistory(): Promise<ChatLineMessage[]> {
  const origin = webOrigin();
  if (!origin) return [];
  try {
    const res = await fetch(`${origin}/api/chat/universal`);
    if (!res.ok) {
      lastBridgeHealthy = false;
      return [];
    }
    const body = (await res.json()) as { lines?: ChatLineMessage[] };
    lastBridgeHealthy = true;
    return Array.isArray(body.lines) ? filterPublicChatLines(body.lines) : [];
  } catch (e) {
    const message = formatWebFetchError(e);
    lastBridgeHealthy = message.includes("PERMISSION_DENIED") || message.includes("not allowed");
    playtestServerError("global_chat.bridge.history", { message });
    console.warn("[global-chat] history fetch failed:", message);
    return [];
  }
}

export async function postWebGlobalChat(
  userId: string,
  rawDisplayName: string,
  rawText: string
): Promise<
  | { ok: true; line: ChatLineMessage }
  | { ok: false; code: string; message: string }
> {
  const origin = webOrigin();
  if (!origin) {
    return { ok: false, code: "global_chat_disabled", message: "Global chat is unavailable" };
  }
  const nameCheck = validateDisplayName(rawDisplayName.trim());
  if (!nameCheck.ok) {
    return {
      ok: false,
      code: "invalid_display_name",
      message: "Set a valid display name to chat globally",
    };
  }

  let session: WebSessionCache;
  try {
    session = await ensureWebSession(userId, nameCheck.name);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Could not open global chat session";
    playtestServerError("global_chat.bridge.session", { message });
    return {
      ok: false,
      code: "session_failed",
      message,
    };
  }

  let res: Response;
  try {
    res = await fetch(`${origin}/api/chat/universal`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionToken: session.sessionToken,
        displayName: nameCheck.name,
        text: rawText,
      }),
    });
  } catch (e) {
    const message = formatWebFetchError(e);
    playtestServerError("global_chat.bridge.send", { message });
    return {
      ok: false,
      code: "send_failed",
      message,
    };
  }
  const body = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    line?: ChatLineMessage;
    error?: string;
    message?: string;
  };
  if (!res.ok) {
    if (res.status === 401) {
      await redis.del(sessionRedisKey(userId));
    }
    return {
      ok: false,
      code: body.error ?? "send_failed",
      message: body.message ?? `Global chat HTTP ${res.status}`,
    };
  }
  if (body.line) return { ok: true, line: body.line };
  return { ok: false, code: "send_failed", message: "No chat line returned" };
}