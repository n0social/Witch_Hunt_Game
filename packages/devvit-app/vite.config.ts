import { execFileSync } from "node:child_process";
import react from "@vitejs/plugin-react";
import { devvit } from "@devvit/start/vite";
import { defineConfig } from "vite";
import { bundleDevvitEntriesPlugin } from "./scripts/vite-bundle-devvit-entries.ts";

function gitRevShort(): string {
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], {
      encoding: "utf8",
    }).trim();
  } catch {
    return "unknown";
  }
}

export default defineConfig({
  define: {
    __WH_BUILD_REV__: JSON.stringify(gitRevShort()),
  },
  plugins: [react(), devvit(), bundleDevvitEntriesPlugin()],
});