import { context, reddit } from "@devvit/web/server";
import type { Post } from "@devvit/reddit";

export async function createWitchHuntPost(): Promise<Post> {
  const opts = {
    title: "Witch Hunt Online — join the circle",
    entry: "default" as const,
    textFallback: {
      text: "Witch Hunt Online — open this post and tap Enter the circle.",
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