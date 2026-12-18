import { context, reddit } from "@devvit/web/server";
import type { Post } from "@devvit/reddit";

export async function createWitchHuntPost(): Promise<Post> {
  const opts = {
    title: "Witch Hunt — Graveyard Run",
    entry: "default" as const,
    textFallback: {
      text: "Witch Hunt minigame — open this post to play Graveyard Run.",
    },
    styles: {
      backgroundColor: "#1a1218ff",
      backgroundColorDark: "#1a1218ff",
      height: "TALL" as const,
    },
  };
  if (context.subredditName) {
    return reddit.submitCustomPost({ ...opts, subredditName: context.subredditName });
  }
  return reddit.submitCustomPost(opts);
}