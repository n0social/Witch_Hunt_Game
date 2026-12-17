import { redis } from "@devvit/web/server";
import { readLobbySnapshot } from "./lobby-store.js";

const SEATS_MAX = 8;

function seatKey(postId: string, seatIndex: number): string {
  return `wh:seat:${postId}:${seatIndex}`;
}

function lobbyKey(postId: string): string {
  return `wh:lobby:${postId}`;
}

/** Fill empty circle seats with local bots so a solo mod can playtest Ready → match. */
export async function fillPlaytestBotSeats(postId: string): Promise<number> {
  if (process.env.WITCH_HUNT_DEVVIT_FILL_BOTS === "0") return 0;

  const snapshot = await readLobbySnapshot(postId);
  if (snapshot.seatsFilled >= SEATS_MAX) return 0;

  let added = 0;
  const slug = postId.replace(/[^a-zA-Z0-9]/g, "").slice(-10);
  for (let i = 0; i < SEATS_MAX; i++) {
    const key = seatKey(postId, i);
    const existing = await redis.get(key);
    if (existing) continue;
    const botId = `wh-bot-${slug}-${i}`;
    const name = `Traveler ${i + 1}`;
    await redis.set(key, botId);
    await redis.hSet(lobbyKey(postId), { [`seat:${i}:name`]: name });
    added++;
  }
  return added;
}