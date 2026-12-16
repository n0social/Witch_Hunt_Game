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

  it("cycles three distinct hints for matriarch", () => {
    let rot = new Map();
    const a = nextSeerHint("matriarch", rot);
    const b = nextSeerHint("matriarch", a.rotation);
    const c = nextSeerHint("matriarch", b.rotation);
    expect(new Set([a.hint, b.hint, c.hint]).size).toBe(3);
    expect(a.hint).toMatch(/veil|silence/i);
  });

  it("cycles hints for hex_thief", () => {
    let rot = new Map();
    const a = nextSeerHint("hex_thief", rot);
    const b = nextSeerHint("hex_thief", a.rotation);
    const c = nextSeerHint("hex_thief", b.rotation);
    expect(new Set([a.hint, b.hint, c.hint]).size).toBe(3);
  });
});