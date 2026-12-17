import { context, redis, reddit } from "@devvit/web/server";
import { T3 } from "@devvit/shared-types/tid.js";
import { createWitchHuntPost } from "./post.js";

const WELCOME_KEY_PREFIX = "wh:welcome-post:";

function welcomeKey(subredditName: string): string {
  return `${WELCOME_KEY_PREFIX}${subredditName}`;
}

function normalizePostId(id: string): string {
  return id.startsWith("t3_") ? id.slice(3) : id;
}

/** Reuse the sub's welcome post, or create one if missing/deleted. */
export async function ensureWelcomePost(): Promise<{ id: string; created: boolean }> {
  const subredditName = context.subredditName;
  if (!subredditName) {
    throw new Error("subredditName missing from Devvit context");
  }

  const redisKey = welcomeKey(subredditName);
  const stored = await redis.get(redisKey);
  if (stored) {
    const fullId = stored.startsWith("t3_") ? T3(stored) : T3(`t3_${stored}`);
    try {
      await reddit.getPostById(fullId);
      return { id: normalizePostId(stored), created: false };
    } catch {
      await redis.del(redisKey);
    }
  }

  const post = await createWitchHuntPost();
  const id = normalizePostId(post.id);
  await redis.set(redisKey, id);
  return { id, created: true };
}