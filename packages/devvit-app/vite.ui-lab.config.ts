import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const appDir = dirname(fileURLToPath(import.meta.url));
const sharedDist = join(appDir, "..", "shared", "dist", "index.js");

/** Local-only Devvit screen preview — no @devvit/start bundle or playtest. */
export default defineConfig({
  root: "preview", // pragma: allowlist secret
  publicDir: "public",
  define: {
    __WH_BUILD_REV__: JSON.stringify("ui-lab"),
  },
  resolve: {
    alias: existsSync(sharedDist)
      ? { "@witch-hunt/shared": sharedDist }
      : {},
  },
  plugins: [react()],
  server: {
    host: true,
    port: 5199,
    strictPort: true,
    open: "/ui-lab.html",
  },
});