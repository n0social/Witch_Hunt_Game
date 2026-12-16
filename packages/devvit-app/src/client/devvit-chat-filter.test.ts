import { describe, expect, it } from "vitest";
import type { ChatLineMessage, MatchClientView } from "@witch-hunt/shared";
import { emptyMatchClientView } from "@witch-hunt/shared";
import { devvitChatVisibleInView } from "./devvit-chat-filter.js";

function lobbyLine(text: string): ChatLineMessage {
  return {
    type: "chat_line",
    channel: "lobby",
    lobbyId: "post-1",
    senderName: "Ada",
    text,
    atMs: 1,
  };
}

describe("devvitChatVisibleInView", () => {
  it("shows lobby channel chat in lobby phase (pre-seal)", () => {
    const view: MatchClientView = {
      ...emptyMatchClientView(),
      public: {
        matchId: null,
        phase: "lobby",
        lobby: { fillCount: 2, required: 8, readyCount: 0, sealed: false },
      } as MatchClientView["public"],
    };
    expect(devvitChatVisibleInView(lobbyLine("hello"), view)).toBe(true);
  });

  it("shows lobby channel chat when public snapshot is not loaded yet", () => {
    const view: MatchClientView = emptyMatchClientView();
    expect(devvitChatVisibleInView(lobbyLine("hello"), view)).toBe(true);
  });
});