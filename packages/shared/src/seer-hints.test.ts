import { describe, expect, it } from "vitest";
import { nextSeerHint } from "./seer-hints.js";

describe("nextSeerHint", () => {
  it("cycles readable hints for wayfarer", () => {
    let rot = new Map();
    const a = nextSeerHint("wayfarer", rot);
    const b = nextSeerHint("wayfarer", a.rotation);
    const c = nextSeerHint("wayfarer", b.rotation);
    const d = nextSeerHint("wayfarer", c.rotation);
    const hints = new Set([a.hint, b.hint, c.hint]);
    expect(hints.size).toBeGreaterThanOrEqual(2);
    expect(d.hint).toBe(a.hint);
  });

  it("returns gibberish for witch", () => {
    const { hint } = nextSeerHint("witch", new Map());
    expect(hint).toContain("✦");
  });
});