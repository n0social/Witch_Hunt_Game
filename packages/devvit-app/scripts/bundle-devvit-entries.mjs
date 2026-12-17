#!/usr/bin/env node
/** Inline jsx-runtime into default.js / game.js for Reddit WebView (no secondary chunk fetch). */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const pkg = dirname(fileURLToPath(import.meta.url));
const dist = join(pkg, "..", "dist", "client");

const MIN_BUNDLED_BYTES = 200_000;

function bundleEntry(name) {
  const entry = join(dist, `${name}.js`);
  const out = join(dist, `${name}.bundled.js`);
  if (!existsSync(entry)) return;
  const before = readFileSync(entry, "utf8");
  if (before.length >= MIN_BUNDLED_BYTES && !before.includes("jsx-runtime.js")) {
    return;
  }
  execFileSync(
    "npx",
    ["esbuild", entry, "--bundle", "--format=esm", "--platform=browser", `--outfile=${out}`],
    { stdio: "inherit" }
  );
  writeFileSync(entry, readFileSync(out));
  rmSync(out);
}

function stripJsxPreload(html) {
  return html.replace(/\s*<link rel="modulepreload" crossorigin href="\/jsx-runtime\.js">\s*/g, "\n");
}

export function bundleDevvitEntries({ quiet = false } = {}) {
  let didWork = false;
  for (const name of ["default", "game"]) {
    const entry = join(dist, `${name}.js`);
    if (!existsSync(entry)) continue;
    const before = readFileSync(entry, "utf8");
    if (before.length >= MIN_BUNDLED_BYTES && !before.includes("jsx-runtime.js")) continue;
    didWork = true;
    bundleEntry(name);
  }
  if (!didWork) return;

  const chunk = join(dist, "jsx-runtime.js");
  if (existsSync(chunk)) {
    rmSync(chunk);
    rmSync(join(dist, "jsx-runtime.js.map"), { force: true });
  }

  for (const htmlName of ["splash.html", "game.html"]) {
    const htmlPath = join(dist, htmlName);
    if (!existsSync(htmlPath)) continue;
    writeFileSync(htmlPath, stripJsxPreload(readFileSync(htmlPath, "utf8")));
  }

  const defaultBytes = existsSync(join(dist, "default.js"))
    ? readFileSync(join(dist, "default.js")).length
    : 0;
  if (defaultBytes < MIN_BUNDLED_BYTES) {
    console.warn(
      `[bundle-devvit-entries] warning: default.js is only ${defaultBytes} bytes; expected ~300KB after inline bundle`
    );
    return;
  }
  if (!quiet) {
    console.log(
      `[bundle-devvit-entries] inlined default.js + game.js (${Math.round(defaultBytes / 1024)}KB default)`
    );
  }
}

const isMain =
  process.argv[1] &&
  fileURLToPath(import.meta.url) === process.argv[1].replace(/\\/g, "/");
if (isMain) {
  bundleDevvitEntries();
}