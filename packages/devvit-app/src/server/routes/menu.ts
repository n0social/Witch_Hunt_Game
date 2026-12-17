import type { UiResponse } from "@devvit/web/shared";
import { context } from "@devvit/web/server";
import { Hono } from "hono";
import { ensureWelcomePost } from "../core/welcome-post.js";

export const menu = new Hono();

menu.post("/post-create", async (c) => {
  try {
    const { id } = await ensureWelcomePost();
    return c.json<UiResponse>(
      {
        navigateTo: `https://www.reddit.com/r/${context.subredditName}/comments/${id}`,
      },
      200
    );
  } catch (error) {
    console.error("menu post-create failed", error);
    return c.json<UiResponse>({ showToast: "Failed to create Witch Hunt Online post" }, 400);
  }
});