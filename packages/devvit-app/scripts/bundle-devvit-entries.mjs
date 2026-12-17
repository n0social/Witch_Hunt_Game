#!/usr/bin/env node
/** Inline jsx-runtime into default.js / game.js for Reddit WebView (no secondary chunk fetch). */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const pkg = dirname(fileURLToPath(import.meta.url));
const dist = join(pkg, "..", "dist", "client");

function bundleEntry(name) {
  const entry = join(dist, `${name}.js`);
  const out = join(dist, `${name}.bundled.js`);
  if (!existsSync(entry)) return;
  execFileSync(
    "npx",
    ["esbuild", entry, "--bundle", "--format=esm", "--platform=browser", `--outfile=${out}`],
    { stdio: "inherit" }
  );
  writeFileSync(entry, readFileSync(out));
  rmSync(out);
}

for (const name of ["default", "game"]) {
  bundleEntry(name);
}

const chunk = join(dist, "jsx-runtime.js");
if (existsSync(chunk)) {
  rmSync(chunk);
  rmSync(join(dist, "jsx-runtime.js.map"), { force: true });
}

for (const htmlName of ["splash.html", "game.html"]) {
  const htmlPath = join(dist, htmlName);
  if (!existsSync(htmlPath)) continue;
  const html = readFileSync(htmlPath, "utf8").replace(
    /\s*<link rel="modulepreload" crossorigin href="\/jsx-runtime\.js">\s*/g,
    "\n"
  );
  writeFileSync(htmlPath, html);
}

console.log("[bundle-devvit-entries] inlined default.js and game.js (single-file ESM)");