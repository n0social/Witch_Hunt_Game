import type { RoleId } from "./constants.js";
import { ROLE_DISPLAY, isCovenMasqueradeRole } from "./constants.js";
import { factionOf } from "./win.js";

/** Player-facing role card copy (match chat + private journal). */
export type RolePlayerBrief = {
  displayTitle: string;
  /** One or two sentences — what the role is for. */
  description: string;
  /** Extra lines when this role has non-standard voting (day, night, or both). */
  votingNotes: readonly string[];
};

const BRIEFS: Record<RoleId, Omit<RolePlayerBrief, "displayTitle">> = {
  wayfarer: {
    description: "You walk with the host and trust the light. Watch faces, speak your mind, and join the day vote.",
    votingNotes: [],
  },
  doubter: {
    description: "You swore this was only a story — same road as any Wayfarer, with a skeptic's tongue.",
    votingNotes: [],
  },
  herbalist: {
    description:
      "Sister of Salves: once per match on the first night, shield one pilgrim from a single Coven kill.",
    votingNotes: [],
  },
  seer: {
    description:
      "Once per match on the first night, inspect one soul; the sanctum answers with a hint, not a name.",
    votingNotes: [],
  },
  witch: {
    description: "You are Coven.",
    votingNotes: [],
  },
  matriarch: {
    description:
      "Coven Mother — silence one player each night for the next vote day; then join the shared witch kill vote.",
    votingNotes: [],
  },
  false_witness: {
    description:
      "False Witness — Coven's +1 masquerade seat. You win when Coven wins; you do not see which players are the witches.",
    votingNotes: [
      "Night: read the witches' private coven chat; you cannot send or join the real kill vote.",
      "Day: burn-vote with the circle to blend in (your alignment is Coven for win checks and Minister).",
    ],
  },
  mad_prophet: {
    description:
      "Mad Prophet — Coven +1. Each night you may strike one living player on your own (not the shared kill vote). You lose if the pilgrims win.",
    votingNotes: [],
  },
  witchfinder: {
    description: "Witch Hunter: from the second vote day onward you may take one lone shot separate from the eight pile-on votes.",
    votingNotes: [
      "Witch Hunter shot: use the separate shot panel during day vote — not the same control as the circle execution vote. Right target kills the witch; wrong target kills you.",
    ],
  },
  elder: {
    description: "Your conscience weighs heavy: you are still one pilgrim, but the host counts your day vote twice.",
    votingNotes: [
      "Day vote: your ballot adds 2 toward execution on the progress bar (everyone else adds 1).",
    ],
  },
  binder: {
    description:
      "Once per match on the first night, investigate one soul; if they are Coven, they are bound until dawn (no vote or night acts).",
    votingNotes: [],
  },
  confessor: {
    description:
      "Once per match on the first night, question one soul — they receive a hint and glimpse your teen face.",
    votingNotes: [],
  },
  constable: {
    description:
      "Once per match on the first night you may accuse one soul. If they are Coven, they burn at dawn; if not, only you receive a private note.",
    votingNotes: [
      "Day vote: tap who you think is Coven — majority burns them. Your night Accuse is separate (once per match).",
      "Night Accuse: arm the ability, then tap a suspect (once per match).",
    ],
  },
  village_hag: {
    description:
      "Village Hag: once per match, after a circle vote you may cast one living player beyond the threshold until dawn — immune to blades, hexes, and specialty hunts that one night.",
    votingNotes: [
      "Cast-out (one time only): after votes close, choose one face or pass. Pass does not use your charge. After you cast someone, you cannot cross another soul this game.",
      "Circle vote may burn a suspect; after it closes, only you may cast-out beyond the threshold (once per match).",
    ],
  },
};

export function rolePlayerBrief(roleId: RoleId): RolePlayerBrief {
  const base = BRIEFS[roleId];
  return {
    displayTitle: ROLE_DISPLAY[roleId],
    description: base.description,
    votingNotes: base.votingNotes,
  };
}

/** Lines pushed to the owning player's match chat journal after deal. */
export function roleJournalLinesOnDeal(roleId: RoleId): string[] {
  const b = rolePlayerBrief(roleId);
  const lines = [
    `Your role is the ${b.displayTitle}.`,
    b.description,
  ];
  for (const note of b.votingNotes) {
    lines.push(note);
  }
  return lines;
}

/** Reminders when a vote phase opens (day execution or special shot). */
export function roleJournalLinesOnDayVoteOpen(
  roleId: RoleId,
  voteDayNumber: number
): string[] {
  if (roleId === "village_hag") {
    return [];
  }
  const lines: string[] = [];
  if (roleId !== "constable" && roleId !== "elder") {
    lines.push("Day vote is open — tap who you think is Coven (majority burns them).");
  }
  if (roleId === "elder") {
    lines.push(
      "Day vote is open — your ballot counts twice toward the burn."
    );
  }
  if (roleId === "witchfinder" && voteDayNumber >= 2) {
    lines.push(
      "Vote day: you may take your Witch Hunter shot now (separate from the pile-on vote)."
    );
  }
  return lines;
}

/** Extra lines for seats affected by silence/binding (called from engine when opening vote). */
export function roleJournalLinesOnVoteSuppressed(
  voteSilenced: boolean,
  voteBound: boolean
): string[] {
  if (voteBound) {
    return [
      "You are bound — speak if you must, but you cannot vote or act at night until dawn.",
    ];
  }
  if (voteSilenced) {
    return ["You are silenced — you may speak, but you cannot vote in today's circle."];
  }
  return [];
}

export function roleJournalLinesOnHagCastOpen(): string[] {
  return [
    "Cast-out step: tap one living player to send beyond the threshold tonight, or pass for no exile.",
  ];
}

export function roleJournalLinesOnCovenKillStep(roleId: RoleId): string[] {
  if (isCovenMasqueradeRole(roleId)) {
    return [
      "False Witness — listen on coven chat; you cannot join the kill vote.",
    ];
  }
  if (roleId === "mad_prophet") {
    return [];
  }
  if (roleId === "witch") {
    return [
      "Night kill vote: tap a victim — majority among witches chooses who dies.",
    ];
  }
  if (factionOf(roleId) === "coven") {
    return ["Night kill vote: tap a victim for the shared coven kill (majority rules)."];
  }
  return [];
}

/** One batch of owner reminders at night open (deal copy is not repeated here). */
export function roleJournalLinesOnNightBegin(
  roleId: RoleId,
  nightNumber: number
): string[] {
  const lines: string[] = [];
  if (roleId === "mad_prophet") {
    lines.push(
      "Wild stroke: tap anyone living (witch or pilgrim) for your solo kill — separate from the coven majority vote."
    );
  }
  if (roleId === "matriarch") {
    lines.push(
      "Silence: tap one player (or Pass) — at dawn they are named and cannot vote in today's circle."
    );
  }
  if (nightNumber === 1) {
    if (roleId === "binder") {
      lines.push(
        "Iron cuffs (once): tap one player (or Pass) — hint plus bind if they are Coven."
      );
    }
    if (roleId === "confessor") {
      lines.push(
        "Question (once): tap one player (or Pass) — they get a hint and see your face."
      );
    }
    if (
      roleId === "herbalist" ||
      roleId === "seer" ||
      roleId === "constable"
    ) {
      lines.push("First night only: your once-per-match power is available now.");
    }
  }
  lines.push(...roleJournalLinesOnCovenKillStep(roleId));
  return lines;
}

export function roleJournalLinesOnHagCastBlocked(): string[] {
  return ["Circle vote ended — the Village Hag is choosing cast-out (or pass). You cannot vote until the next day."];
}