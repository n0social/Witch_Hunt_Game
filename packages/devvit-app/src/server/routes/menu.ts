import type { UiResponse } from "@devvit/web/shared";
import { context } from "@devvit/web/server";
import { Hono } from "hono";
import { createNewGamePost, normalizePostId } from "../core/welcome-post.js";

export const menu = new Hono();

menu.post("/post-create", async (c) => {
  try {
    const { id } = await createNewGamePost();
    const sub = context.subredditName ?? "PlayWitchHuntOnline";
    const postId = normalizePostId(id);
    return c.json<UiResponse>(
      {
        navigateTo: `https://www.reddit.com/r/${sub}/comments/${postId}/`,
        showToast: "Witch Hunt Minigame post created — opening…",
      },
      200
    );
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error("menu post-create failed", detail, error);
    return c.json<UiResponse>(
      { showToast: `Could not create post: ${detail.slice(0, 120)}` },
      400
    );
  }
});