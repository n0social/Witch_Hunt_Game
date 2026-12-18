import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatLineMessage } from "@witch-hunt/shared";
import type { GlobalChatHistoryResponse, GlobalChatResponse } from "../../shared/api.js";
import { filterPublicChatLines, validateDisplayName } from "@witch-hunt/shared";
import { playtestDebug, playtestDebugError, playtestDebugWarn } from "../debug-playtest.js";

const POLL_MS = 3_000;

function mergeLines(prev: ChatLineMessage[], incoming: ChatLineMessage[]): ChatLineMessage[] {
  const byKey = new Map<string, ChatLineMessage>();
  for (const line of [...prev, ...incoming]) {
    byKey.set(`${line.atMs}:${line.senderName}:${line.text}`, line);
  }
  const merged = [...byKey.values()].sort((a, b) => a.atMs - b.atMs);
  if (merged.length > 80) return merged.slice(-80);
  return merged;
}

export function useGlobalChat(enabled: boolean, displayName: string) {
  const [lines, setLines] = useState<ChatLineMessage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [bridgeOk, setBridgeOk] = useState(true);
  const [sending, setSending] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastPollCount = useRef(-1);

  const refresh = useCallback(async () => {
    if (!enabled) return;
    try {
      const res = await fetch("/api/global/chat");
      const body = (await res.json().catch(() => ({}))) as GlobalChatHistoryResponse;
      if (!res.ok) {
        playtestDebugWarn("global_chat.poll.http_fail", { status: res.status, body });
        return;
      }
      const count = body.type === "global_chat_history" ? body.lines?.length ?? 0 : 0;
      if (count !== lastPollCount.current) {
        playtestDebug("global_chat.poll.ok", { lineCount: count });
        lastPollCount.current = count;
      }
      if (body.type === "global_chat_history") {
        if (body.bridgeOk === false) {
          setBridgeOk(false);
          setError(
            "Global chat bridge pending Reddit domain approval — in-post chat still works after the match starts."
          );
        } else {
          setBridgeOk(true);
        }
        if (body.lines?.length) {
          const visible = filterPublicChatLines(body.lines);
          if (visible.length) setLines((prev) => mergeLines(prev, visible));
        }
      }
    } catch (e) {
      playtestDebugError("global_chat.poll.fail", {
        message: e instanceof Error ? e.message : String(e),
      });
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    void refresh();
    pollRef.current = setInterval(() => void refresh(), POLL_MS);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [enabled, refresh]);

  const send = useCallback(
    async (text: string) => {
      if (!enabled) return false;
      const parsed = validateDisplayName(displayName.trim());
      if (!parsed.ok) {
        setError("Set a valid display name to chat globally.");
        return false;
      }
      setSending(true);
      setError(null);
      try {
        const res = await fetch("/api/global/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, displayName: parsed.name }),
        });
        const body = (await res.json()) as GlobalChatResponse;
        if (!body.ok) {
          playtestDebugError("global_chat.send.fail", {
            status: res.status,
            code: body.code,
            message: body.message,
          });
          setError(body.message ?? body.code);
          return false;
        }
        playtestDebug("global_chat.send.ok", {
          sender: body.line?.senderName,
          textLen: body.line?.text.length,
        });
        setLines((prev) => mergeLines(prev, [body.line]));
        void refresh();
        return true;
      } catch (e) {
        playtestDebugError("global_chat.send.fail", {
          message: e instanceof Error ? e.message : "Send failed",
        });
        setError(e instanceof Error ? e.message : "Send failed");
        return false;
      } finally {
        setSending(false);
      }
    },
    [displayName, enabled, refresh]
  );

  return { lines, error, sending, send, refresh, bridgeOk };
}