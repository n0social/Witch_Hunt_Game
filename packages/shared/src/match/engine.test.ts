import { describe, expect, it } from "vitest";
import { MatchEngine } from "./engine.js";
import { LOBBY_SIZE } from "../constants.js";
import { legalTargetsForRole } from "./night.js";

function fillLobby(engine: MatchEngine, rng?: () => number): void {
  for (let i = 0; i < LOBBY_SIZE; i++) {
    const seat = engine.join(`p${i}`, `Player ${i}`);
    expect(seat).not.toBeNull();
    if (i < LOBBY_SIZE - 1) {
      expect(seat).toBe(i);
      expect(engine.state.phase).toBe("lobby");
    }
  }
  if (engine.state.phase === "lobby") {
    engine.forceDeal(rng);
  }
  expect(engine.state.phase).toBe("day");
  expect(engine.state.dayVoteOpen).toBe(false);
}

/** Intro day (discussion) → night */
function skipIntroDay(engine: MatchEngine): void {
  expect(engine.state.phase).toBe("day");
  expect(engine.state.dayVoteOpen).toBe(false);
  engine.endIntroDay();
  expect(engine.state.phase).toBe("night");
}

function finishNight(engine: MatchEngine): void {
  while (engine.state.phase === "night") {
    const cur = engine.currentNightStep();
    if (!cur) break;
    if (cur.step.kind === "coven_meet") {
      engine.advanceNightStep();
      continue;
    }
    if (cur.step.kind === "coven_kill") {
      const witches = engine.state.seats.filter((s) => s.alive && s.roleId === "witch");
      if (witches.length) {
        const legal = legalTargetsForRole(engine.state.seats, witches[0]!.seatIndex, "witch");
        const target = legal[0] ?? null;
        for (const w of witches) {
          if (target !== null && w.playerId) {
            engine.submitNightAction(w.playerId, cur.id, { kind: "target", seatIndex: target });
          }
        }
      }
      const { submitted, eligible } = engine.covenKillVoteProgress();
      if (eligible > 0 && submitted >= eligible) engine.advanceNightStep();
      continue;
    }
    for (const seat of engine.state.seats) {
      if (seat.playerId && engine.isPlayerEligibleForCurrentNightStep(seat.playerId)) {
        engine.submitNightAction(seat.playerId, cur.id, { kind: "pass" });
      }
    }
    engine.advanceNightStep();
  }
}

/** Deterministic RNG for tests */
function seqRand(values: number[]): () => number {
  let i = 0;
  return () => values[i++ % values.length] ?? 0.5;
}

describe("MatchEngine lifecycle", () => {
  it("deals into intro day (not night)", () => {
    const engine = new MatchEngine("m1", { instantTimers: true });
    fillLobby(engine, seqRand([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]));
    expect(engine.state.phase).toBe("day");
    expect(engine.state.dayVoteOpen).toBe(false);
    expect(engine.state.round).toBe(1);
    const teens = new Set(engine.state.seats.map((s) => s.teenId));
    expect(teens.size).toBe(8);
    const roles = engine.state.seats.map((s) => s.roleId).sort();
    expect(roles.filter((r) => r === "village_hag").length).toBe(1);
    expect(roles.filter((r) => r === "wayfarer" || r === "doubter").length).toBe(2);
    expect(roles.filter((r) => r === "witch").length).toBe(2);
    expect(roles.filter((r) => r === "constable").length).toBe(1);
    const specialties = roles.filter(
      (r) =>
        r !== "wayfarer" &&
        r !== "doubter" &&
        r !== "witch" &&
        r !== "constable" &&
        r !== "village_hag"
    );
    expect(specialties.length).toBe(2);
  });

  it("intro discussion timer ends into night", () => {
    const engine = new MatchEngine("m-intro", { instantTimers: true });
    fillLobby(engine);
    engine.endIntroDay();
    expect(engine.state.phase).toBe("night");
    expect(engine.state.round).toBe(1);
  });

  it("first night resolves to vote day with vote open", () => {
    const engine = new MatchEngine("m-vote-day", { instantTimers: true });
    fillLobby(engine);
    skipIntroDay(engine);
    finishNight(engine);
    expect(engine.state.phase).toBe("day");
    expect(engine.state.dayVoteOpen).toBe(true);
  });
});

describe("Night resolution", () => {
  it("night 1 allows coven kill after intro day", () => {
    const engine = new MatchEngine("m2", { instantTimers: true });
    fillLobby(engine);
    skipIntroDay(engine);
    expect(engine.state.nightNumber).toBe(1);
    const before = engine.state.seats.filter((s) => s.alive).length;
    finishNight(engine);
    expect(engine.state.phase).toBe("day");
    expect(engine.state.dayVoteOpen).toBe(true);
    expect(engine.state.voteDayNumber).toBe(2);
    const after = engine.state.seats.filter((s) => s.alive).length;
    expect(after).toBeLessThanOrEqual(before);
  });
});

describe("Village Hag cast-out", () => {
  it("circle vote alone does not exile; Hag ability does", () => {
    const engine = new MatchEngine("m-hag", { instantTimers: true });
    for (let i = 0; i < LOBBY_SIZE; i++) {
      engine.join(`p${i}`, `Player ${i}`);
    }
    engine.state.seats.forEach((s, i) => {
      s.roleId =
        i === 0
          ? "village_hag"
          : i === 1
            ? "wayfarer"
            : i < 4
              ? "witch"
              : "wayfarer";
      s.alive = true;
      s.teenId = "T01";
      s.castOutImmune = false;
    });
    const hag = engine.state.seats[0]!;
    const target = engine.state.seats[1]!;
    engine.state.phase = "day";
    engine.state.dayVoteOpen = true;
    engine.state.voteDayNumber = 2;
    engine.state.introDayActive = false;
    for (const s of engine.state.seats) {
      if (!s.alive || !s.playerId || s.seatIndex === target.seatIndex) continue;
      engine.submitDayVote(s.playerId, target.seatIndex);
    }
    engine.resolveDayVote();
    expect(engine.state.hagCastOpen).toBe(true);
    expect(target.castOutImmune).toBe(false);
    expect(engine.submitHagCastOut(hag.playerId!, target.seatIndex)).toBeNull();
    expect(target.castOutImmune).toBe(true);
    expect(target.alive).toBe(true);
    engine.state.nightActions.covenVotes = new Map();
    finishNight(engine);
    expect(engine.state.seats[target.seatIndex]?.alive).toBe(false);
  });

  it("Hag cast-out is one-shot per match; pass does not consume", () => {
    const engine = new MatchEngine("m-hag-once", { instantTimers: true });
    for (let i = 0; i < LOBBY_SIZE; i++) {
      engine.join(`p${i}`, `Player ${i}`);
    }
    engine.state.seats.forEach((s, i) => {
      s.roleId = i === 0 ? "village_hag" : "wayfarer";
      s.alive = true;
      s.teenId = "T01";
      s.castOutImmune = false;
    });
    const hag = engine.state.seats[0]!;
    const openHagCast = () => {
      engine.state.phase = "day";
      engine.state.introDayActive = false;
      engine.state.dayVoteOpen = false;
      engine.state.hagCastOpen = true;
      engine.state.hagCastTarget = undefined;
    };
    openHagCast();
    expect(engine.submitHagCastOut(hag.playerId!, null)).toBeNull();
    expect(engine.state.hagCastConsumed).toBe(false);
    openHagCast();
    expect(engine.submitHagCastOut(hag.playerId!, 1)).toBeNull();
    expect(engine.state.hagCastConsumed).toBe(true);
    engine.state.dayVotes = new Map();
    engine.state.dayVoteLocked = new Set();
    engine.state.dayVoteOpen = true;
    engine.resolveDayVote();
    expect(engine.state.hagCastOpen).toBe(false);
  });
});

describe("Day vote tie", () => {
  it("tie yields no execution", () => {
    const engine = new MatchEngine("m3", { instantTimers: true });
    fillLobby(engine);
    engine.state.phase = "day";
    engine.state.dayVoteOpen = true;
    engine.state.round = 2;
    engine.state.dayVotes = new Map();
    engine.state.dayVoteLocked = new Set();
    for (const s of engine.state.seats) {
      s.roleId = "wayfarer";
      s.alive = true;
      s.revealedRoleId = null;
    }
    const living = engine.state.seats.filter((s) => s.alive && s.playerId);
    const a = living[1]!.seatIndex;
    const b = living[2]!.seatIndex;
    for (let i = 0; i < living.length; i++) {
      const target = i % 2 === 0 ? a : b;
      engine.submitDayVote(living[i]!.playerId!, target);
    }
    engine.resolveDayVote();
    expect(engine.state.seats.every((s) => s.alive)).toBe(true);
    expect(engine.state.cantorLog.some((l) => l.includes("could not agree"))).toBe(true);
  });
});

describe("Player journal", () => {
  it("delivers role briefing on deal", () => {
    const engine = new MatchEngine("m-journal", { instantTimers: true });
    fillLobby(engine);
    for (const seat of engine.state.seats) {
      if (!seat.roleId) continue;
      const journal = engine.playerJournalForSeat(seat.seatIndex);
      expect(journal[0]).toMatch(/^You are the /);
      expect(journal[1]?.length).toBeGreaterThan(10);
    }
  });
});

describe("Confessor", () => {
  it("gives hint to confessor and face reveal to target", () => {
    const engine = new MatchEngine("m-confessor", { instantTimers: true });
    for (let i = 0; i < LOBBY_SIZE; i++) {
      engine.join(`p${i}`, `Player ${i}`);
    }
    let confessorSeat = engine.state.seats[0]!;
    let witchSeat = engine.state.seats[1]!;
    engine.state.seats.forEach((s, i) => {
      s.roleId = i === 0 ? "confessor" : i === 1 ? "witch" : "wayfarer";
      s.alive = true;
      s.teenId = "T01";
    });
    confessorSeat = engine.state.seats[0]!;
    witchSeat = engine.state.seats[1]!;
    engine.state.round = 1;
    engine.beginNight();
    while (engine.state.phase === "night") {
      const cur = engine.currentNightStep();
      if (!cur) break;
      if (
        cur.step.kind === "role_wake" &&
        cur.step.roleId === "confessor"
      ) {
        engine.submitNightAction(confessorSeat.playerId!, cur.id, {
          kind: "target",
          seatIndex: witchSeat.seatIndex,
        });
      }
      engine.advanceNightStep();
    }
    expect(
      engine.state.pendingConfessorResults.get(confessorSeat.seatIndex)?.hint
    ).toBeTruthy();
    expect(
      engine.state.pendingConfessorReveals.get(witchSeat.seatIndex)?.teenId
    ).toBe("T01");
    const targetJournal = engine.playerJournalForSeat(witchSeat.seatIndex);
    expect(targetJournal.some((l) => l.includes("Confessor"))).toBe(true);
  });
});

describe("Herbalist salve", () => {
  it("can shield once per match; pass does not consume", () => {
    const engine = new MatchEngine("m-herb", { instantTimers: true });
    fillLobby(engine);
    engine.state.seats.forEach((s, i) => {
      s.roleId = i === 0 ? "herbalist" : "wayfarer";
      s.alive = true;
      s.teenId = "T01";
    });
    const herb = engine.state.seats[0]!;
    const target = engine.state.seats[1]!;

    const herbStepId = (): string => {
      engine.beginNight();
      const cur = engine.currentNightStep();
      expect(cur?.step.kind).toBe("role_wake");
      expect(cur?.step.kind === "role_wake" && cur.step.roleId).toBe("herbalist");
      return cur!.id;
    };

    const stepPass = herbStepId();
    expect(engine.submitNightAction(herb.playerId!, stepPass, { kind: "pass" })).toBeNull();
    expect(engine.state.herbalistSalveUsed).toBe(false);

    const stepHeal = herbStepId();
    expect(
      engine.submitNightAction(herb.playerId!, stepHeal, {
        kind: "target",
        seatIndex: target.seatIndex,
      })
    ).toBeNull();
    expect(engine.state.herbalistSalveUsed).toBe(true);

    const stepBlocked = herbStepId();
    expect(
      engine.submitNightAction(herb.playerId!, stepBlocked, {
        kind: "target",
        seatIndex: target.seatIndex,
      })
    ).toBe("already_used");
  });
});

describe("Win check", () => {
  it("coven wins at parity", () => {
    const engine = new MatchEngine("m4", { instantTimers: true });
    fillLobby(engine);
    const witches = engine.state.seats.filter((s) => s.roleId === "witch");
    const pilgrims = engine.state.seats.filter(
      (s) => s.roleId !== "witch"
    );
    for (const p of pilgrims) {
      p.alive = false;
    }
    for (let i = 2; i < witches.length; i++) {
      witches[i].alive = false;
    }
    const win = engine["checkWinInternal"]();
    expect(win?.winner).toBe("coven");
  });
});