import { describe, expect, it } from "vitest";
import { nextInvestigationHint, nextSeerHint } from "./seer-hints.js";

describe("nextSeerHint", () => {
  it("cycles readable hints for pilgrims", () => {
    const rot = new Map();
    const a = nextSeerHint("wayfarer", rot);
    const b = nextSeerHint("wayfarer", a.rotation);
    expect(a.hint).not.toEqual(b.hint);
  });

  it("garbles witch for legacy seer helper", () => {
    const { hint } = nextSeerHint("witch", new Map());
    expect(hint).toContain("cauldron");
  });
});

describe("nextInvestigationHint", () => {
  it("garbles coven targets for pilgrim investigators", () => {
    const { hint } = nextInvestigationHint("seer", "witch", new Map());
    expect(hint).toMatch(/cauldron|static|forbidden/i);
  });

  it("reads pilgrim targets for seer", () => {
    const { hint } = nextInvestigationHint("seer", "wayfarer", new Map());
    expect(hint.length).toBeGreaterThan(10);
    expect(hint).not.toContain("░");
  });

});