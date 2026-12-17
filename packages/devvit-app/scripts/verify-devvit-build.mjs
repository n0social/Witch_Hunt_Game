#!/usr/bin/env node
/**
 * Post-build checks for Reddit WebView client artifacts.
 * Prints [WH-DEBUG-BUILD] lines; exits 1 when anything fails.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const TAG = "[WH-DEBUG-BUILD]";
const appDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(appDir, "dist", "client");
const MIN_DEFAULT_BYTES = 200_000;
const MIN_GAME_BYTES = 200_000;

const errors = [];
const lines = [];

function ok(msg) {
  lines.push(`${TAG} OK   ${msg}`);
}
function fail(msg) {
  errors.push(msg);
  lines.push(`${TAG} ERR  ${msg}`);
}
function info(msg) {
  lines.push(`${TAG}      ${msg}`);
}

function gitRev() {
  try {
    const monoRepoBase = join(appDir, "..", "..");
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], {
      cwd: monoRepoBase,
      encoding: "utf8",
    }).trim();
  } catch {
    return "unknown";
  }
}

function readBytes(path) {
  if (!existsSync(path)) return null;
  return readFileSync(path).length;
}

let lastVerifyAt = 0;
const DEFAULT_THROTTLE_MS = 1500;

export function verifyDevvitBuild({ quiet = false, throttleMs = DEFAULT_THROTTLE_MS } = {}) {
  if (throttleMs > 0 && Date.now() - lastVerifyAt < throttleMs) {
    return { ok: true, errors: [], lines: [], rev: gitRev(), skipped: true };
  }
  lastVerifyAt = Date.now();
  errors.length = 0;
  lines.length = 0;

  if (!existsSync(dist)) {
    if (!quiet) info("skip (no dist/client yet — server-only emit)");
    return { ok: true, errors: [], lines: [], rev: gitRev(), skipped: true };
  }

  const rev = gitRev();
  info(`git commit on disk: ${rev}`);
  info(`branch target: cursor/witch-hunt-docs-4676 (PR #1)`);

  const requiredHtml = ["splash.html", "game.html"];
  for (const name of requiredHtml) {
    const p = join(dist, name);
    if (existsSync(p)) ok(`${name} exists`);
    else fail(`missing ${name} (run vite build from packages/devvit-app)`);
  }

  const defaultPath = join(dist, "default.js");
  const gamePath = join(dist, "game.js");
  const defaultBytes = readBytes(defaultPath);
  const gameBytes = readBytes(gamePath);

  if (defaultBytes == null) {
    if (!quiet) info("skip (default.js not in this emit)");
    return { ok: true, errors: [], lines, rev, skipped: true };
  }
  else {
    info(`default.js size: ${defaultBytes} bytes`);
    if (defaultBytes >= MIN_DEFAULT_BYTES) ok("default.js is single-file bundle (~300KB)");
    else fail(`default.js too small (${defaultBytes}B) — jsx-runtime chunk likely not inlined; wait for [bundle-devvit-entries] after watch rebuild`);
    const head = readFileSync(defaultPath, "utf8").slice(0, 400);
    if (head.includes("jsx-runtime.js")) fail("default.js still imports jsx-runtime.js");
    else ok("default.js does not import jsx-runtime.js");
  }

  if (gameBytes == null) fail("missing game.js");
  else {
    info(`game.js size: ${gameBytes} bytes`);
    if (gameBytes >= MIN_GAME_BYTES) ok("game.js is single-file bundle (~300KB)");
    else fail(`game.js too small (${gameBytes}B)`);
  }

  const chunk = join(dist, "jsx-runtime.js");
  if (existsSync(chunk)) fail("jsx-runtime.js still present (WebView may fail to load it)");
  else ok("jsx-runtime.js removed (expected after inline bundle)");

  const stamp = {
    gitRev: rev,
    checkedAt: new Date().toISOString(),
    defaultBytes,
    gameBytes,
  };
  writeFileSync(join(dist, "wh-build-stamp.json"), JSON.stringify(stamp, null, 2));
  ok("wrote dist/client/wh-build-stamp.json");

  if (!quiet) {
    for (const line of lines) console.log(line);
  }
  if (errors.length) {
    console.error(`${TAG} FAILED with ${errors.length} error(s):`);
    for (const e of errors) console.error(`${TAG}   - ${e}`);
    return { ok: false, errors, lines, rev, stamp };
  }
  console.log(`${TAG} All checks passed. Safe to npm run dev / playtest.`);
  return { ok: true, errors, lines, rev, stamp };
}

const isMain =
  process.argv[1] &&
  fileURLToPath(import.meta.url) === process.argv[1].replace(/\\/g, "/");
if (isMain) {
  const result = verifyDevvitBuild();
  process.exit(result.ok ? 0 : 1);
}