import type { IncomingMessage } from "node:http";
import { describe, expect, it } from "vitest";
import { readBoundedJsonBody, SlidingWindowRateLimiter } from "./http-security.js";

function mockReq(chunks: Buffer[]): IncomingMessage {
  return {
    [Symbol.asyncIterator]: async function* () {
      for (const c of chunks) yield c;
    },
  } as IncomingMessage;
}

describe("readBoundedJsonBody", () => {
  it("parses JSON within limit", async () => {
    const r = await readBoundedJsonBody(mockReq([Buffer.from('{"a":1}')]));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toEqual({ a: 1 });
  });

  it("rejects oversized bodies", async () => {
    const r = await readBoundedJsonBody(mockReq([Buffer.alloc(65 * 1024)]), 64 * 1024);
    expect(r).toEqual({ ok: false, code: "body_too_large" });
  });
});

describe("SlidingWindowRateLimiter", () => {
  it("caps requests per window", () => {
    const limiter = new SlidingWindowRateLimiter(2, 60_000);
    expect(limiter.allow("1.2.3.4")).toBe(true);
    expect(limiter.allow("1.2.3.4")).toBe(true);
    expect(limiter.allow("1.2.3.4")).toBe(false);
  });
});