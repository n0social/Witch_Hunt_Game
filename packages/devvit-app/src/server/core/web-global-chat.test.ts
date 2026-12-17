import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

describe("web-global-chat bridge", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.stubEnv("WITCH_HUNT_WEB_ORIGIN", "https://witchhunt.duckdns.org");
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.unstubAllEnvs();
  });

  it("fetchWebGlobalChatHistory returns lines on HTTP 200", async () => {
    globalThis.fetch = vi.fn(async () =>
      Response.json({
        lines: [{ type: "chat_line", channel: "universal", senderName: "A", text: "hi", atMs: 1 }],
      })
    ) as typeof fetch;

    const { fetchWebGlobalChatHistory } = await import("./web-global-chat.js");
    const lines = await fetchWebGlobalChatHistory();
    expect(lines).toHaveLength(1);
    expect(lines[0]!.text).toBe("hi");
  });

  it("fetchWebGlobalChatHistory returns empty on fetch throw (e.g. PERMISSION_DENIED)", async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new Error("7 PERMISSION_DENIED: HTTP request to domain: witchhunt.duckdns.org is not allowed");
    }) as typeof fetch;

    const { fetchWebGlobalChatHistory } = await import("./web-global-chat.js");
    const lines = await fetchWebGlobalChatHistory();
    expect(lines).toEqual([]);
  });
});