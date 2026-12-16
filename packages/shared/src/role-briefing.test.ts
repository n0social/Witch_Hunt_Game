import { describe, expect, it } from "vitest";
import {
  roleJournalLinesOnDayVoteOpen,
  roleJournalLinesOnDeal,
  rolePlayerBrief,
} from "./role-briefing.js";

describe("rolePlayerBrief", () => {
  it("includes voting notes for witch hunter and elder", () => {
    expect(rolePlayerBrief("witchfinder").votingNotes.length).toBeGreaterThan(0);
    expect(rolePlayerBrief("elder").votingNotes.length).toBeGreaterThan(0);
    expect(rolePlayerBrief("witch").votingNotes.length).toBeGreaterThan(0);
  });
});

describe("roleJournalLinesOnDeal", () => {
  it("starts with role title", () => {
    const lines = roleJournalLinesOnDeal("seer");
    expect(lines[0]).toContain("Seer");
    expect(lines.some((l) => l.includes("inspect"))).toBe(true);
  });
});

describe("roleJournalLinesOnDayVoteOpen", () => {
  it("reminds witch hunter from round 2", () => {
    expect(roleJournalLinesOnDayVoteOpen("witchfinder", 1)).toHaveLength(0);
    expect(roleJournalLinesOnDayVoteOpen("witchfinder", 2)[0]).toContain("Witch Hunter");
  });
});