/**
 * Reddit / Devvit web bootstrap (stub).
 *
 * Production flow:
 * 1. Devvit or OAuth shell provides Reddit user id + display name
 * 2. Exchange for Witch Hunt join token via POST /api/lobbies/:id/join
 * 3. Open WebSocket with `lobbyId` + `playerToken` query params
 *
 * @see packages/embed-reddit/README.md
 */
export type RedditBootstrap = {
  playerId: string;
  displayName: string;
};

export async function bootstrapReddit(): Promise<RedditBootstrap> {
  throw new Error(
    "bootstrapReddit is a stub — wire Devvit context or Reddit OAuth shell"
  );
}