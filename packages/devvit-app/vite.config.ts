import react from "@vitejs/plugin-react";
import { devvit } from "@devvit/start/vite";
import { defineConfig } from "vite";
import { bundleDevvitEntriesPlugin } from "./scripts/vite-bundle-devvit-entries.ts";

export default defineConfig({
  plugins: [react(), devvit(), bundleDevvitEntriesPlugin()],
});