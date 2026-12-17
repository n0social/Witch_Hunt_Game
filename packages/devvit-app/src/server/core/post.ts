import { context, reddit } from "@devvit/web/server";
import type { Post } from "@devvit/reddit";

export async function createWitchHuntPost(): Promise<Post> {
  const subredditName = context.subredditName;
  if (!subredditName) {
    throw new Error("subredditName missing from Devvit context");
  }
  return reddit.submitCustomPost({
    subredditName,
    title: "Witch Hunt Online — join the circle",
    entry: "default",
    textFallback: {
      text: "Witch Hunt Online — open this post and tap Enter the circle.",
    },
    styles: {
      backgroundColor: "#1a1218ff",
      backgroundColorDark: "#1a1218ff",
      height: "TALL",
    },
  });
}