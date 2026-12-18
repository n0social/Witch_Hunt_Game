#!/usr/bin/env node
/** Copy the Graveyard Run client into dist/client for Devvit upload. */
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const appDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(appDir, "../client/public/witch-play");
const clientDist = join(appDir, "dist/client");
const dest = join(clientDist, "graveyard");

rmSync(dest, { recursive: true, force: true });
mkdirSync(clientDist, { recursive: true });
cpSync(src, dest, { recursive: true });
console.log("[graveyard] dist/client/graveyard/index.html");
