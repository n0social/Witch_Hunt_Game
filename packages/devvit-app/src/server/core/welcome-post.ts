import { context, redis, reddit } from "@devvit/web/server";
import { createWitchHuntPost } from "./post.js";

const WELCOME_KEY_PREFIX = "wh:welcome-post:";

function welcomeKey(subredditName: string): string {
  return `${WELCOME_KEY_PREFIX}${subredditName}`;
}

export function normalizePostId(id: string): string {
  return id.startsWith("t3_") ? id.slice(3) : id;
}

function requireSubredditName(): string {
  const subredditName = context.subredditName;
  if (!subredditName) {
    throw new Error("subredditName missing from Devvit context");
  }
  return subredditName;
}

async function isPostVisible(fullId: string): Promise<boolean> {
  try {
    const post = await reddit.getPostById(fullId as `t3_${string}`);
    if (post.removed) return false;
    if (typeof post.isRemoved === "function" && post.isRemoved()) return false;
    return true;
  } catch {
    return false;
  }
}

/** Mod menu: always submit a new custom post and remember it. */
export async function createNewGamePost(): Promise<{ id: string }> {
  const subredditName = requireSubredditName();
  const post = await createWitchHuntPost();
  const id = normalizePostId(post.id);
  await redis.set(welcomeKey(subredditName), id);
  console.log(`createNewGamePost: r/${subredditName} post ${id}`);
  return { id };
}

/** Install / reuse: one welcome post per sub unless deleted or removed. */
export async function ensureWelcomePost(): Promise<{ id: string; created: boolean }> {
  const subredditName = requireSubredditName();
  const redisKey = welcomeKey(subredditName);
  const stored = await redis.get(redisKey);
  if (stored) {
    const fullId = stored.startsWith("t3_") ? stored : `t3_${stored}`;
    if (await isPostVisible(fullId)) {
      return { id: normalizePostId(stored), created: false };
    }
    await redis.del(redisKey);
  }

  const { id } = await createNewGamePost();
  return { id, created: true };
}

export async function clearWelcomePostRecord(): Promise<void> {
  const subredditName = context.subredditName;
  if (!subredditName) return;
  await redis.del(welcomeKey(subredditName));
}