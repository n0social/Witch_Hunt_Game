import type { RoleId } from "./constants.js";
import { legalHagCastTargets } from "./match/day.js";
import type { InternalSeat, MatchPhase } from "./match/types.js";

type AbilityUiEngineSlice = {
  phase: MatchPhase;
  seats: InternalSeat[];
  introDayActive: boolean;
  dayVoteOpen: boolean;
  hagCastOpen: boolean;
  hagCastConsumed: boolean;
  herbalistSalveUsed: boolean;
  hagCastTarget: number | null | undefined;
  voteDayNumber: number;
  witchHunterVoteUsed: boolean;
  dayVoteLocked: Set<number>;
  dayVotes: Map<number, number | null>;
  nightActions: { covenVotes: Map<number, number | null> };
  covenKillVoteLocked: Set<number>;
};

export type AbilitySubmitKind =
  | { kind: "night_action"; stepId: string }
  | { kind: "witch_hunter_vote" }
  | { kind: "hag_cast_out" };

/** Owner-only ability chrome beside circle vote portraits */
export type AbilityChromeState = {
  /** Show ability button (false for Wayfarer / Doubter / Elder passive) */
  showButton: boolean;
  label: string;
  description: string;
  /** Player may arm ability and pick a portrait now */
  available: boolean;
  /** No ability left this match / role (button shown pressed/greyed) */
  exhausted: boolean;
  /** Submitted for current window (vote locked / night step done) */
  submitted: boolean;
  legalTargets: number[];
  canPass: boolean;
  passLabel: string | null;
  submit: AbilitySubmitKind | null;
  myTarget: number | null;
};

export type CircleVoteChromeState = {
  active: boolean;
  locked: boolean;
  myTarget: number | null;
  legalTargets: number[];
};

export type VoteAbilityPanelState = {
  /** Show vote + portrait rail (day vote, hag cast, or night) */
  panelVisible: boolean;
  /** Grey out portrait grid (night with no usable ability) */
  portraitsGreyed: boolean;
  circleVote: CircleVoteChromeState;
  ability: AbilityChromeState;
};

function dayVoteLegalTargets(
  seats: InternalSeat[],
  voterSeatIndex: number
): number[] {
  return seats
    .filter(
      (s) =>
        s.alive &&
        s.playerId &&
        !s.castOutImmune &&
        s.seatIndex !== voterSeatIndex
    )
    .map((s) => s.seatIndex);
}

const ABILITY_COPY: Partial<
  Record<
    RoleId,
    { label: string; description: string; nightLabel?: string }
  >
> = {
  village_hag: {
    label: "Cast-out",
    description: "Send one soul beyond the threshold until dawn (once per match).",
  },
  witchfinder: {
    label: "Lone shot",
    description: "Accuse one witch — miss and you fall.",
  },
  witch: {
    label: "Coven kill",
    description: "Mark a victim for the cauldron — majority rules.",
  },
  constable: {
    label: "Accuse",
    description: "If they are Coven, they burn at dawn; if not, only you will know.",
    nightLabel: "Accuse",
  },
  herbalist: {
    label: "Salve",
    description: "Once per match, shield one pilgrim from a single Coven kill.",
    nightLabel: "Salve",
  },
  seer: {
    label: "Scry",
    description: "Search one soul; the sanctum answers with a hint.",
    nightLabel: "Scry",
  },
  confessor: {
    label: "Question",
    description: "Softly question one soul — they glimpse your face.",
    nightLabel: "Question",
  },
};

export function abilityJournalLineOnArm(label: string, description: string): string {
  return `${label} — ${description}`;
}

export function buildVoteAbilityPanelState(
  eng: AbilityUiEngineSlice,
  seatIndex: number,
  roleId: RoleId | null,
  alive: boolean,
  nightStepId: string | null,
  nightStepKind: "role_wake" | "coven_kill" | "coven_meet" | null,
  nightStepRoleId: RoleId | null,
  nightLegalTargets: number[],
  nightCanPass: boolean,
  covenKillVoteLocked: boolean,
  myCovenKillTarget: number | null
): VoteAbilityPanelState {
  const seat = eng.seats[seatIndex];
  const copy = roleId ? ABILITY_COPY[roleId] : undefined;

  const circleVote: CircleVoteChromeState = {
    active: false,
    locked: true,
    myTarget: null,
    legalTargets: [],
  };

  const ability: AbilityChromeState = {
    showButton: false,
    label: copy?.label ?? "Ability",
    description: copy?.description ?? "",
    available: false,
    exhausted: true,
    submitted: false,
    legalTargets: [],
    canPass: false,
    passLabel: null,
    submit: null,
    myTarget: null,
  };

  let panelVisible = false;
  let portraitsGreyed = false;

  if (!alive || !roleId || !seat) {
    return { panelVisible, portraitsGreyed, circleVote, ability };
  }

  const voteLocked = eng.dayVoteLocked.has(seatIndex);
  const myDayVote =
    voteLocked ? (eng.dayVotes.get(seatIndex) ?? null) : null;

  if (eng.phase === "day" && eng.dayVoteOpen && !eng.introDayActive) {
    panelVisible = true;
    circleVote.active = true;
    circleVote.locked = voteLocked || seat.castOutImmune;
    circleVote.myTarget = myDayVote;
    circleVote.legalTargets = dayVoteLegalTargets(eng.seats, seatIndex);

    if (roleId === "witchfinder" && eng.voteDayNumber >= 2) {
      ability.showButton = true;
      ability.label = copy!.label;
      ability.description = copy!.description;
      ability.exhausted = eng.witchHunterVoteUsed;
      ability.submitted = eng.witchHunterVoteUsed;
      ability.available = !eng.witchHunterVoteUsed && !seat.castOutImmune;
      ability.legalTargets = circleVote.legalTargets;
      ability.submit = { kind: "witch_hunter_vote" };
    }
  }

  if (eng.phase === "day" && eng.hagCastOpen && roleId === "village_hag") {
    panelVisible = true;
    ability.showButton = true;
    ability.label = copy!.label;
    ability.description = copy!.description;
    ability.exhausted = eng.hagCastConsumed;
    ability.submitted = eng.hagCastTarget !== undefined;
    ability.available =
      !eng.hagCastConsumed &&
      eng.hagCastTarget === undefined &&
      !seat.castOutImmune;
    ability.legalTargets = legalHagCastTargets(eng.seats, seatIndex);
    ability.canPass = ability.available;
    ability.passLabel = "Pass (no exile)";
    ability.submit = { kind: "hag_cast_out" };
  }

  if (eng.phase === "night") {
    panelVisible = true;
    portraitsGreyed = false;

    if (roleId === "wayfarer" || roleId === "doubter") {
      ability.showButton = true;
      ability.label = "Ability";
      ability.description = "You have no night power.";
      ability.exhausted = true;
      ability.available = false;
    } else if (roleId === "witch" && nightStepKind === "coven_kill" && nightStepId) {
      ability.showButton = true;
      ability.label = copy!.label;
      ability.description = copy!.description;
      ability.exhausted = false;
      ability.submitted = covenKillVoteLocked;
      ability.available = !covenKillVoteLocked;
      ability.legalTargets = nightLegalTargets;
      ability.myTarget = myCovenKillTarget;
      ability.submit = { kind: "night_action", stepId: nightStepId };
    } else if (
      nightStepKind === "role_wake" &&
      nightStepRoleId === roleId &&
      nightStepId &&
      copy
    ) {
      const salveSpent =
        roleId === "herbalist" && eng.herbalistSalveUsed;
      ability.showButton = true;
      ability.label = copy.nightLabel ?? copy.label;
      ability.description = copy.description;
      ability.exhausted = salveSpent;
      ability.submitted =
        salveSpent || (nightLegalTargets.length === 0 && !nightCanPass);
      ability.available =
        !salveSpent && (nightLegalTargets.length > 0 || nightCanPass);
      ability.legalTargets = nightLegalTargets;
      ability.canPass = nightCanPass && !salveSpent;
      ability.passLabel =
        roleId === "herbalist" ? "Skip heal" : "Pass";
      ability.submit = { kind: "night_action", stepId: nightStepId };
    } else if (copy) {
      ability.showButton = true;
      ability.label = copy.nightLabel ?? copy.label;
      ability.description = copy.description;
      ability.exhausted = true;
      ability.available = false;
    }
  }

  return { panelVisible, portraitsGreyed, circleVote, ability };
}