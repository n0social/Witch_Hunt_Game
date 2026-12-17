import { describe, expect, it } from "vitest";
import {
  filterPublicChatLines,
  isAutomatedProbeChatLine,
  isAutomatedProbeChatText,
} from "./public-chat-probe.js";

describe("public chat probe filter", () => {
  it("flags bridge/smoke monitoring strings", () => {
    expect(isAutomatedProbeChatText("bridge smoke")).toBe(true);
    expect(isAutomatedProbeChatText("devvit smoke test")).toBe(true);
    expect(isAutomatedProbeChatText("__wh_netcheck__ 123")).toBe(true);
    expect(isAutomatedProbeChatText("Anyone seen the Minister?")).toBe(false);
  });

  it("filters lines by sender or text", () => {
    const lines = [
      {
        type: "chat_line" as const,
        channel: "universal" as const,
        senderName: "DevvitBridge",
        text: "bridge smoke",
        atMs: 1,
      },
      {
        type: "chat_line" as const,
        channel: "universal" as const,
        senderName: "Alice",
        text: "hello",
        atMs: 2,
      },
    ];
    expect(isAutomatedProbeChatLine(lines[0]!)).toBe(true);
    expect(filterPublicChatLines(lines)).toHaveLength(1);
    expect(filterPublicChatLines(lines)[0]!.senderName).toBe("Alice");
  });
});