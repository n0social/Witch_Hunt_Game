import type { RoleId } from "./constants.js";
import { ROLE_FACTION, isCovenMasqueradeRole } from "./constants.js";
import { legalHagCastTargets } from "./match/day.js";
import { nightActionStepId } from "./match/night-steps.js";
import type { NightActionRecord } from "./match/night.js";
import type { InternalSeat, MatchPhase } from "./match/types.js";
import { legalCovenKillTargets, legalTargetsForRole } from "./match/night.js";

type AbilityUiEngineSlice = {
  phase: MatchPhase;
  round: number;
  seats: InternalSeat[];
  introDayActive: boolean;
  dayVoteOpen: boolean;
  hagCastOpen: boolean;
  hagCastConsumed: boolean;
  herbalistSalveUsed: boolean;
  ministerAccusationUsed: boolean;
  seerInvestigationUsed: boolean;
  hagCastTarget: number | null | undefined;
  voteDayNumber: number;
  witchHunterVoteUsed: boolean;
  dayVoteLocked: Set<number>;
  dayVotes: Map<number, number | null>;
  nightActions: NightActionRecord;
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
  /** True during unified night window when coven may kill-vote */
  covenKillWindowOpen: boolean;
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
    description: "Once per match: if they are Coven, they burn at dawn.",
    nightLabel: "Accuse",
  },
  herbalist: {
    label: "Salve",
    description: "Once per match, shield one pilgrim from a single Coven kill.",
    nightLabel: "Salve",
  },
  seer: {
    label: "Scry",
    description: "Once per match, search one soul for a hint.",
    nightLabel: "Scry",
  },
  confessor: {
    label: "Question",
    description: "Question one soul (each night you may act once).",
    nightLabel: "Question",
  },
  matriarch: {
    label: "Silence",
    description: "Choose one player — they cannot vote in the circle tomorrow (they may still speak).",
    nightLabel: "Silence",
  },
  binder: {
    label: "Iron cuffs",
    description: "Investigate one soul; if they are Coven, bind them until dawn (no vote or night powers).",
    nightLabel: "Iron cuffs",
  },
  mad_prophet: {
    label: "Wild stroke",
    description:
      "Strike one living player on your own — witch or pilgrim — outside the coven kill vote. Herbalist salve blocks your strike on a salved seat.",
    nightLabel: "Wild stroke",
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
  covenKillVoteLocked: boolean,
  myCovenKillTarget: number | null
): VoteAbilityPanelState {
  const seat = eng.seats[seatIndex];
  const copy = roleId ? ABILITY_COPY[roleId] : undefined;
  const covenCopy = ABILITY_COPY.witch;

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
  let covenKillWindowOpen = false;

  if (!alive || !roleId || !seat) {
    return { panelVisible, portraitsGreyed, circleVote, ability, covenKillWindowOpen };
  }

  const voteLocked = eng.dayVoteLocked.has(seatIndex);
  const myDayVote =
    voteLocked ? (eng.dayVotes.get(seatIndex) ?? null) : null;
  const na = eng.nightActions;
  const r = eng.round;

  if (eng.phase === "day" && eng.dayVoteOpen && !eng.introDayActive) {
    panelVisible = true;
    const voteBlocked = seat.voteSilenced || seat.voteBound;
    circleVote.active = true;
    circleVote.locked = voteLocked || seat.castOutImmune || voteBlocked;
    circleVote.myTarget = myDayVote;
    circleVote.legalTargets = voteBlocked
      ? []
      : dayVoteLegalTargets(eng.seats, seatIndex);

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
    if (
      roleId === "matriarch" &&
      !na.matriarchPassed &&
      na.matriarchTarget === null
    ) {
      const legal = legalTargetsForRole(eng.seats, seatIndex, "matriarch");
      panelVisible = true;
      ability.showButton = true;
      ability.label = copy!.nightLabel ?? copy!.label;
      ability.description = copy!.description;
      ability.exhausted = false;
      ability.submitted = false;
      ability.available = legal.length > 0;
      ability.legalTargets = legal;
      ability.canPass = true;
      ability.passLabel = "Pass";
      ability.submit = {
        kind: "night_action",
        stepId: nightActionStepId(r, "matriarch"),
      };
    } else if (
      roleId === "mad_prophet" &&
      !na.madProphetPassed &&
      na.madProphetTarget === null
    ) {
      const legal = legalTargetsForRole(eng.seats, seatIndex, "mad_prophet");
      panelVisible = true;
      ability.showButton = true;
      ability.label = copy!.nightLabel ?? copy!.label;
      ability.description = copy!.description;
      ability.exhausted = false;
      ability.submitted = false;
      ability.available = legal.length > 0;
      ability.legalTargets = legal;
      ability.canPass = true;
      ability.passLabel = "Pass";
      ability.submit = {
        kind: "night_action",
        stepId: nightActionStepId(r, "mad_prophet"),
      };
    } else {
    const covenKillVoter =
      ROLE_FACTION[roleId] === "coven" &&
      !isCovenMasqueradeRole(roleId) &&
      roleId !== "mad_prophet" &&
      !(
        roleId === "matriarch" &&
        !na.matriarchPassed &&
        na.matriarchTarget === null
      );
    if (covenKillVoter) {
      covenKillWindowOpen = !covenKillVoteLocked;
      panelVisible = !covenKillVoteLocked;
      const legal = legalCovenKillTargets(eng.seats);
      ability.showButton = true;
      ability.label = copy?.label ?? covenCopy!.label;
      ability.description = copy?.description ?? covenCopy!.description;
      ability.exhausted = false;
      ability.submitted = covenKillVoteLocked;
      ability.available = !covenKillVoteLocked && legal.length > 0;
      ability.legalTargets = legal;
      ability.submit = {
        kind: "night_action",
        stepId: nightActionStepId(r, "coven_kill"),
      };
      ability.myTarget = myCovenKillTarget;
    } else if (roleId === "constable" && !eng.ministerAccusationUsed && na.ministerTarget === null) {
      const legal = legalTargetsForRole(eng.seats, seatIndex, "constable");
      panelVisible = legal.length > 0;
      ability.showButton = true;
      ability.label = copy!.nightLabel ?? copy!.label;
      ability.description = copy!.description;
      ability.exhausted = false;
      ability.submitted = false;
      ability.available = panelVisible;
      ability.legalTargets = legal;
      ability.canPass = false;
      ability.submit = {
        kind: "night_action",
        stepId: nightActionStepId(r, "constable"),
      };
    } else if (
      roleId === "seer" &&
      !eng.seerInvestigationUsed &&
      !na.seerPassed &&
      na.seerTarget === null
    ) {
      const legal = legalTargetsForRole(eng.seats, seatIndex, "seer");
      panelVisible = true;
      ability.showButton = true;
      ability.label = copy!.nightLabel ?? copy!.label;
      ability.description = copy!.description;
      ability.exhausted = false;
      ability.submitted = false;
      ability.available = legal.length > 0;
      ability.legalTargets = legal;
      ability.canPass = true;
      ability.passLabel = "Pass";
      ability.submit = {
        kind: "night_action",
        stepId: nightActionStepId(r, "seer"),
      };
    } else if (
      roleId === "herbalist" &&
      !eng.herbalistSalveUsed &&
      !na.herbalistPassed &&
      na.herbalistTarget === null
    ) {
      const legal = legalTargetsForRole(eng.seats, seatIndex, "herbalist");
      panelVisible = true;
      ability.showButton = true;
      ability.label = copy!.nightLabel ?? copy!.label;
      ability.description = copy!.description;
      ability.exhausted = false;
      ability.submitted = false;
      ability.available = legal.length > 0;
      ability.legalTargets = legal;
      ability.canPass = true;
      ability.passLabel = "Skip heal";
      ability.submit = {
        kind: "night_action",
        stepId: nightActionStepId(r, "herbalist"),
      };
    } else if (
      roleId === "binder" &&
      !na.binderPassed &&
      na.binderTarget === null
    ) {
      const legal = legalTargetsForRole(eng.seats, seatIndex, "binder");
      panelVisible = true;
      ability.showButton = true;
      ability.label = copy!.nightLabel ?? copy!.label;
      ability.description = copy!.description;
      ability.exhausted = false;
      ability.submitted = false;
      ability.available = legal.length > 0;
      ability.legalTargets = legal;
      ability.canPass = true;
      ability.passLabel = "Pass";
      ability.submit = {
        kind: "night_action",
        stepId: nightActionStepId(r, "binder"),
      };
    } else if (
      roleId === "confessor" &&
      !na.confessorPassed &&
      na.confessorTarget === null
    ) {
      const legal = legalTargetsForRole(eng.seats, seatIndex, "confessor");
      panelVisible = true;
      ability.showButton = true;
      ability.label = copy!.nightLabel ?? copy!.label;
      ability.description = copy!.description;
      ability.exhausted = false;
      ability.submitted = false;
      ability.available = legal.length > 0;
      ability.legalTargets = legal;
      ability.canPass = true;
      ability.passLabel = "Pass";
      ability.submit = {
        kind: "night_action",
        stepId: nightActionStepId(r, "confessor"),
      };
    }
    }
  }

  return { panelVisible, portraitsGreyed, circleVote, ability, covenKillWindowOpen };
}