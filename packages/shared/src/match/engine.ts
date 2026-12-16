import { LOBBY_SIZE, ROLE_DISPLAY } from "../constants.js";
import { checkWin, factionOf } from "../win.js";
import { dealRandomizedPlacement, rolesInDeck } from "./deal.js";
import { tallyDayVotes } from "./day.js";
import {
  emptyNightActions,
  legalTargetsForRole,
  resolveNight,
  type NightActionRecord,
} from "./night.js";
import { buildNightStepsForDeck, stepId } from "./night-steps.js";
import type {
  InternalSeat,
  MatchConfig,
  MatchPhase,
  PublicSeat,
} from "./types.js";
import { DEFAULT_MATCH_CONFIG } from "./types.js";

export type MatchEngineState = {
  matchId: string;
  phase: MatchPhase;
  round: number;
  seats: InternalSeat[];
  cantorLog: string[];
  winner: ReturnType<typeof checkWin>;
  nightStepIndex: number;
  nightSteps: ReturnType<typeof buildNightStepsForDeck>;
  nightActions: NightActionRecord;
  pendingSeerResults: Map<
    number,
    { targetSeatIndex: number; faction: "pilgrim" | "coven" | "neutral" }
  >;
  dayVotes: Map<number, number | null>;
  dayVoteLocked: Set<number>;
  lastVoteTally: Record<number, number> | null;
  phaseEndsAtMs: number | null;
  /** Discussion vs vote within day phase */
  dayVoteOpen: boolean;
  lastNightRitualFailed: boolean;
  /** Witches lock a kill vote once per coven_kill step */
  covenKillVoteLocked: Set<number>;
};

function emptySeats(): InternalSeat[] {
  return Array.from({ length: LOBBY_SIZE }, (_, seatIndex) => ({
    seatIndex,
    playerId: null,
    displayName: null,
    teenId: null,
    roleId: null,
    alive: false,
    ready: false,
    revealedRoleId: null,
  }));
}

export class MatchEngine {
  readonly state: MatchEngineState;
  readonly config: MatchConfig;

  constructor(matchId: string, config: Partial<MatchConfig> = {}) {
    this.config = { ...DEFAULT_MATCH_CONFIG, ...config };
    this.state = {
      matchId,
      phase: "lobby",
      round: 0,
      seats: emptySeats(),
      cantorLog: [],
      winner: null,
      nightStepIndex: -1,
      nightSteps: [],
      nightActions: emptyNightActions(),
      pendingSeerResults: new Map(),
      dayVotes: new Map(),
      dayVoteLocked: new Set(),
      lastVoteTally: null,
      phaseEndsAtMs: null,
      dayVoteOpen: false,
      lastNightRitualFailed: false,
      covenKillVoteLocked: new Set(),
    };
  }

  private log(text: string): void {
    this.state.cantorLog.push(text);
  }

  private now(): number {
    return Date.now();
  }

  private schedule(ms: number): number | null {
    if (this.config.instantTimers) return null;
    return this.now() + ms;
  }

  /** Lobby phase only — update seated pilgrim nametag */
  setDisplayName(playerId: string, displayName: string): boolean {
    if (this.state.phase !== "lobby") return false;
    const seat = this.seatByPlayer(playerId);
    if (!seat) return false;
    seat.displayName = displayName;
    return true;
  }

  /** Join first open seat */
  join(playerId: string, displayName: string): number | null {
    const existing = this.seatByPlayer(playerId);
    if (existing) {
      if (displayName) existing.displayName = displayName;
      return existing.seatIndex;
    }
    if (this.state.phase !== "lobby") return null;
    const seat = this.state.seats.find((s) => s.playerId === null);
    if (!seat) return null;
    seat.playerId = playerId;
    seat.displayName = displayName;
    seat.ready = false;
    const seatIndex = seat.seatIndex;
    if (this.state.seats.every((s) => s.playerId !== null)) {
      this.runDeal();
    }
    return seatIndex;
  }

  /** Legacy ready toggle — v1 auto-starts at 8/8 join; kept for protocol compatibility */
  setReady(playerId: string, ready = true): boolean {
    if (this.state.phase !== "lobby") return false;
    const seat = this.seatByPlayer(playerId);
    if (!seat) return false;
    seat.ready = ready;
    return true;
  }

  seatByPlayer(playerId: string): InternalSeat | undefined {
    return this.state.seats.find((s) => s.playerId === playerId);
  }

  /**
   * v1: disconnect / tab close / explicit leave all use this — no reconnect to the same seat.
   * Lobby: vacate staging slot. In match: seat leaves play (alive false) and win is rechecked.
   */
  playerDeparted(playerId: string): boolean {
    const seat = this.seatByPlayer(playerId);
    if (!seat) return false;

    if (this.state.phase === "lobby") {
      seat.playerId = null;
      seat.displayName = null;
      seat.ready = false;
      return true;
    }

    if (this.state.phase === "ended") {
      seat.playerId = null;
      return true;
    }

    const label = this.seatDisplayName(seat.seatIndex);
    const roleLabel = seat.roleId ? ROLE_DISPLAY[seat.roleId] : "Traveler";
    seat.playerId = null;
    if (seat.roleId && seat.alive) {
      seat.alive = false;
      seat.displayName = null;
      seat.teenId = null;
      this.clearSeatParticipation(seat.seatIndex);
      this.log(`${label} ${roleLabel} has left the game.`);
    }

    const win = this.checkWinInternal();
    if (win) {
      this.enterWin(win);
    }
    return true;
  }

  private clearSeatParticipation(seatIndex: number): void {
    this.state.dayVotes.delete(seatIndex);
    this.state.dayVoteLocked.delete(seatIndex);
    this.state.nightActions.covenVotes.delete(seatIndex);
  }

  /** Force deal for tests */
  forceDeal(rng?: () => number): void {
    this.runDeal(rng);
  }

  private runDeal(rng?: () => number): void {
    this.state.phase = "deal";
    dealRandomizedPlacement(this.state.seats, rng);
    this.log("Everyone is seated.");
    this.state.round = 1;
    this.beginIntroDay();
  }

  /** Round 1 only — discussion, no vote; timer → night */
  private beginIntroDay(): void {
    this.state.phase = "day";
    this.state.dayVotes = new Map();
    this.state.dayVoteLocked = new Set();
    this.state.lastVoteTally = null;
    this.state.dayVoteOpen = false;
    this.state.phaseEndsAtMs = this.schedule(this.config.discussionMs);
  }

  beginNight(): void {
    this.state.phase = "night";
    this.state.nightActions = emptyNightActions();
    this.state.covenKillVoteLocked = new Set();
    this.state.nightStepIndex = -1;
    this.state.nightSteps = buildNightStepsForDeck(
      rolesInDeck(this.state.seats),
      this.state.round
    );
    this.log(
      this.state.round === 1
        ? "Bow your heads. The sanctum keeps its secrets."
        : "Bow your heads. The sanctum keeps its secrets."
    );
    this.advanceNightStep();
  }

  advanceNightStep(): void {
    this.state.nightStepIndex++;
    if (this.state.nightStepIndex >= this.state.nightSteps.length) {
      this.endNight();
      return;
    }
    this.state.phaseEndsAtMs = this.schedule(this.config.nightStepMs);
  }

  currentNightStep(): {
    id: string;
    step: import("../constants.js").NightStep;
  } | null {
    const idx = this.state.nightStepIndex;
    if (idx < 0 || idx >= this.state.nightSteps.length) return null;
    const step = this.state.nightSteps[idx];
    return { id: stepId(this.state.round, idx, step), step };
  }

  submitNightAction(
    playerId: string,
    stepIdExpected: string,
    action: { kind: "pass" } | { kind: "target"; seatIndex: number }
  ): string | null {
    if (this.state.phase !== "night") return "wrong_phase";
    const cur = this.currentNightStep();
    if (!cur || cur.id !== stepIdExpected) return "wrong_step";
    const seat = this.seatByPlayer(playerId);
    if (!seat || !seat.alive || !seat.roleId) return "not_eligible";

    const { step } = cur;
    if (step.kind === "coven_meet") {
      if (seat.roleId !== "witch") return "not_eligible";
      return null;
    }
    if (step.kind === "coven_kill") {
      if (seat.roleId !== "witch") return "not_eligible";
      if (this.state.covenKillVoteLocked.has(seat.seatIndex)) return "vote_locked";
      if (action.kind === "pass") return "must_vote";
      const legal = legalTargetsForRole(this.state.seats, seat.seatIndex, "witch");
      if (!legal.includes(action.seatIndex)) return "illegal_target";
      this.state.nightActions.covenVotes.set(seat.seatIndex, action.seatIndex);
      this.state.covenKillVoteLocked.add(seat.seatIndex);
      return null;
    }
    if (step.kind !== "role_wake") return "not_eligible";
    if (step.roleId !== seat.roleId) {
      return "not_eligible";
    }
    if (step.roleId === "herbalist") {
      if (action.kind === "pass") {
        this.state.nightActions.herbalistPassed = true;
      } else {
        const legal = legalTargetsForRole(this.state.seats, seat.seatIndex, "herbalist");
        if (!legal.includes(action.seatIndex)) return "illegal_target";
        this.state.nightActions.herbalistTarget = action.seatIndex;
      }
      return null;
    }
    if (step.roleId === "seer") {
      if (action.kind === "pass") {
        this.state.nightActions.seerPassed = true;
      } else {
        const legal = legalTargetsForRole(this.state.seats, seat.seatIndex, "seer");
        if (!legal.includes(action.seatIndex)) return "illegal_target";
        this.state.nightActions.seerTarget = action.seatIndex;
      }
      return null;
    }
    return "not_eligible";
  }

  /** Advance when timers fire or all required actions received (simplified: manual advance in instant mode) */
  endNight(): void {
    const allowKill = this.state.round > 1;
    const res = resolveNight(this.state.seats, this.state.nightActions, allowKill);
    this.state.lastNightRitualFailed = res.ritualFailed;
    this.state.pendingSeerResults = res.seerResults;

    this.state.phase = "dawn";
    this.state.phaseEndsAtMs = null;

    if (res.killedSeatIndices.length === 0 && !res.ritualFailed) {
      this.log("The moon passes; all still breathe.");
    }
    if (res.ritualFailed) {
      this.log("Something wicked walked the circle, but one fate was turned aside.");
    }
    for (const idx of res.killedSeatIndices) {
      const name = this.seatDisplayName(idx);
      this.log(`When light returned, ${name} was gone.`);
      const s = this.state.seats[idx];
      if (s) {
        s.alive = false;
        s.revealedRoleId = s.roleId;
      }
    }

    const win = this.checkWinInternal();
    if (win) {
      this.enterWin(win);
      return;
    }
    this.beginDay();
  }

  private seatDisplayName(seatIndex: number): string {
    const s = this.state.seats[seatIndex];
    if (!s) return `Seat ${seatIndex}`;
    return s.displayName ?? s.teenId ?? `Seat ${seatIndex}`;
  }

  /** Post-night vote day — voting open immediately */
  beginDay(): void {
    this.state.phase = "day";
    this.state.dayVotes = new Map();
    this.state.dayVoteLocked = new Set();
    this.state.lastVoteTally = null;
    this.state.dayVoteOpen = true;
    this.log("VOTE THE WITCH!");
    this.state.phaseEndsAtMs = this.schedule(this.config.voteMs);
  }

  /** End intro discussion (timer) — skips vote and enters night */
  endIntroDay(): void {
    if (this.state.phase !== "day" || this.state.dayVoteOpen) return;
    this.beginNight();
  }

  submitDayVote(playerId: string, targetSeatIndex: number | null): string | null {
    if (this.state.phase !== "day") return "wrong_phase";
    const seat = this.seatByPlayer(playerId);
    if (!seat || !seat.alive) return "not_eligible";
    if (this.state.dayVoteLocked.has(seat.seatIndex)) return "vote_locked";
    if (targetSeatIndex !== null) {
      const target = this.state.seats[targetSeatIndex];
      if (!target?.alive) return "illegal_target";
    }
    this.state.dayVotes.set(seat.seatIndex, targetSeatIndex);
    this.state.dayVoteLocked.add(seat.seatIndex);
    return null;
  }

  resolveDayVote(): void {
    if (this.state.phase !== "day") return;
    const result = tallyDayVotes(this.state.seats, this.state.dayVotes);
    this.state.lastVoteTally = result.tally;

    if (result.executed === null) {
      this.log("The circle could not agree.");
    } else {
      const s = this.state.seats[result.executed];
      const name = this.seatDisplayName(result.executed);
      this.log(`The host has spoken. ${name} is cast out.`);
      if (s) {
        s.alive = false;
        s.revealedRoleId = s.roleId;
      }
    }

    const win = this.checkWinInternal();
    if (win) {
      this.enterWin(win);
      return;
    }

    this.state.round++;
    this.beginNight();
  }

  private checkWinInternal() {
    const roster = this.state.seats
      .filter((s) => s.roleId)
      .map((s) => ({
        seatIndex: s.seatIndex,
        alive: s.alive,
        roleId: s.roleId!,
      }));
    return checkWin(roster);
  }

  private enterWin(win: NonNullable<ReturnType<typeof checkWin>>): void {
    this.state.phase = "ended";
    this.state.winner = win;
    this.state.phaseEndsAtMs = null;
    this.log(
      win.winner === "pilgrim"
        ? "The witches are rooted out. The road is clear."
        : "The hidden craft has the numbers. The sanctum belongs to them."
    );
  }

  toPublicSeats(): PublicSeat[] {
    return this.state.seats.map((s) => ({
      seatIndex: s.seatIndex,
      playerId: s.playerId,
      displayName: s.displayName,
      teenId: s.teenId,
      alive: s.alive,
      revealedRoleId: s.revealedRoleId,
      ready: s.ready,
    }));
  }

  covenAllyIndices(forSeatIndex: number): number[] {
    const seat = this.state.seats[forSeatIndex];
    if (!seat?.roleId || factionOf(seat.roleId) !== "coven") return [];
    return this.state.seats
      .filter((s) => s.alive && s.roleId === "witch" && s.seatIndex !== forSeatIndex)
      .map((s) => s.seatIndex);
  }

  covenKillVoteProgress(): { submitted: number; eligible: number } {
    const eligible = this.state.seats.filter(
      (s) => s.alive && s.roleId === "witch"
    ).length;
    return {
      submitted: this.state.covenKillVoteLocked.size,
      eligible,
    };
  }

  currentNightStepKind(): import("../constants.js").NightStep["kind"] | null {
    return this.currentNightStep()?.step.kind ?? null;
  }

  isPlayerEligibleForCurrentNightStep(playerId: string): boolean {
    const cur = this.currentNightStep();
    const seat = this.seatByPlayer(playerId);
    if (!cur || !seat?.alive || !seat.roleId) return false;
    const { step } = cur;
    if (step.kind === "coven_meet" || step.kind === "coven_kill") {
      return seat.roleId === "witch";
    }
    return step.kind === "role_wake" && step.roleId === seat.roleId;
  }
}