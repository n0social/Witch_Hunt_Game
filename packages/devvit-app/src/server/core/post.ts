import { reddit } from "@devvit/web/server";

export async function createWitchHuntPost(): Promise<{ id: string }> {
  return reddit.submitCustomPost({
    title: "Witch Hunt Online — join the circle",
    entry: "default",
    styles: {
      backgroundColor: "#1a1218ff",
      backgroundColorDark: "#1a1218ff",
      height: "TALL",
    },
  });
}