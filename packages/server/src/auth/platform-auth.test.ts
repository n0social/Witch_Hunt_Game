import { afterEach, describe, expect, it } from "vitest";
import { SessionService } from "./session-service.js";

describe("SessionService dev platform", () => {
  const savedFb = process.env.FB_APP_SECRET;
  const savedReddit = process.env.REDDIT_CLIENT_ID;

  afterEach(() => {
    if (savedFb === undefined) delete process.env.FB_APP_SECRET;
    else process.env.FB_APP_SECRET = savedFb;
    if (savedReddit === undefined) delete process.env.REDDIT_CLIENT_ID;
    else process.env.REDDIT_CLIENT_ID = savedReddit;
  });

  it("issues session token for dev platform", () => {
    const service = new SessionService("secret");
    const out = service.createSession({
      platform: "dev",
      displayName: "Pilgrim",
      playerId: "p1-test-user",
    });
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(out.playerId).toBe("p1-test-user");
    const verified = service.verifySessionToken(out.sessionToken);
    expect(verified.ok).toBe(true);
  });

  it("returns 501 for facebook when FB_APP_SECRET unset", () => {
    delete process.env.FB_APP_SECRET;
    const service = new SessionService("secret");
    const out = service.createSession({
      platform: "facebook",
      platformToken: "opaque",
    });
    expect(out.ok).toBe(false);
    if (out.ok) return;
    expect(out.httpStatus).toBe(501);
  });

  it("accepts dev-fb test token when FB_APP_SECRET=dev", () => {
    process.env.FB_APP_SECRET = "dev";
    const service = new SessionService("secret");
    const out = service.createSession({
      platform: "facebook",
      platformToken: "dev-fb:fb-user:FriendlyName",
    });
    expect(out.ok).toBe(true);
    if (out.ok) expect(out.playerId).toBe("fb-user");
  });
});