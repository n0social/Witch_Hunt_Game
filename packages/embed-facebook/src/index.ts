/**
 * Facebook Instant Games bootstrap (stub).
 *
 * Production flow:
 * 1. FBInstant.initializeAsync() → startGameAsync()
 * 2. FBInstant.player.getID() + getSignedPlayerInfoAsync() → send signed payload to your auth API
 * 3. Map to Witch Hunt `playerId` + platform-verified session before POST /api/lobbies/:id/join
 *
 * @see packages/embed-facebook/README.md
 * @see docs/deployment.md
 */
export type FacebookBootstrap = {
  playerId: string;
  displayName: string;
};

export async function bootstrapFacebook(): Promise<FacebookBootstrap> {
  throw new Error(
    "bootstrapFacebook is a stub — wire FBInstant in Instant Games hosting context"
  );
}