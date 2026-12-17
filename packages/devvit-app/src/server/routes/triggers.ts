import type { TriggerResponse } from "@devvit/web/shared";
import { context } from "@devvit/web/server";
import { Hono } from "hono";
import { clearWelcomePostRecord, ensureWelcomePost } from "../core/welcome-post.js";

export const triggers = new Hono();

async function handleWelcomePostTrigger(
  c: { json: (body: TriggerResponse, status: number) => Response },
  label: string
): Promise<Response> {
  try {
    if (label === "install") {
      await clearWelcomePostRecord();
    }
    const { id, created } = await ensureWelcomePost();
    return c.json<TriggerResponse>(
      {
        status: "success",
        message: created
          ? `Witch Hunt Online post created in r/${context.subredditName} (${id}, ${label})`
          : `Welcome post ready in r/${context.subredditName} (${id}, ${label})`,
      },
      200
    );
  } catch (error) {
    console.error(`welcome post (${label}) failed`, error);
    return c.json<TriggerResponse>(
      { status: "error", message: "Failed to ensure Witch Hunt Online post" },
      400
    );
  }
}

triggers.post("/on-app-install", (c) => handleWelcomePostTrigger(c, "install"));