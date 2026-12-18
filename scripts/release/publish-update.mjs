#!/usr/bin/env node
/**
 * Publish the pending Witch Hunt Online release post.
 * Run only when Sky says "update". Deploys and bugfixes must not call this.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const projectDir = join(dirname(fileURLToPath(import.meta.url)), "../..");
const pendingPath = join(projectDir, "releases/pending.json");
const targets = [
  join(projectDir, "packages/client/public/updates.json"),
  join(projectDir, "packages/client/dist/updates.json"),
];

if (!process.argv.includes("--confirm-update")) {
  console.error('Refusing to publish. Pass --confirm-update only when Sky says "update".');
  process.exit(1);
}

const pending = JSON.parse(readFileSync(pendingPath, "utf8"));
const updates = pending.updates ?? [];
const bugs = pending.bugs ?? [];
const fixes = pending.fixes ?? [];
if (updates.length + bugs.length + fixes.length === 0) {
  console.error("Nothing pending to publish.");
  process.exit(1);
}

const publishedPath = targets[0];
const published = existsSync(publishedPath)
  ? JSON.parse(readFileSync(publishedPath, "utf8"))
  : { posts: [] };
const now = new Date();
const post = {
  id: now.toISOString().slice(0, 10),
  title: "Witch Hunt Online update",
  publishedAt: now.toISOString(),
  playUrl: "https://witchhuntonline.duckdns.org/",
  updates,
  bugs,
  fixes,
};
published.posts = [post, ...(published.posts ?? [])].slice(0, 12);
const body = JSON.stringify(published, null, 2) + "\n";
for (const path of targets) {
  if (path.endsWith("dist/updates.json") && !existsSync(join(projectDir, "packages/client/dist"))) continue;
  writeFileSync(path, body);
}
writeFileSync(
  pendingPath,
  JSON.stringify({ updates: [], bugs: [], fixes: [] }, null, 2) + "\n"
);
console.log(`Published ${post.id} to the web client.`);
