import type { RoleId } from "./constants.js";
import { ROLE_DISPLAY } from "./constants.js";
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
      "Sister of Salves: once per match, shield one pilgrim from a single Coven kill.",
    votingNotes: [],
  },
  seer: {
    description:
      "Once per match, at night inspect one soul; the sanctum answers with a hint, not a name.",
    votingNotes: [],
  },
  witch: {
    description: "You are Coven.",
    votingNotes: [],
  },
  nymph: {
    description: "Seduce one player at night; they cannot act or be killed until dawn.",
    votingNotes: [],
  },
  hex_thief: {
    description: "Block one night ability before it resolves.",
    votingNotes: [],
  },
  bulwark: {
    description: "Protect one seat at night; if they would die, you die in their stead.",
    votingNotes: [],
  },
  matriarch: {
    description: "Silence one player for the next day — named when the sun rises.",
    votingNotes: [],
  },
  black_scribe: {
    description:
      "Black Ledger Scribe: each night read one soul — a role hint, or gibberish ink if they are Coven.",
    votingNotes: [],
  },
  false_witness: {
    description: "Smear one seat so investigators see a false witch card.",
    votingNotes: [],
  },
  mad_prophet: {
    description:
      "Mad Prophet — Coven +1. Each night you may strike one living player on your own (witch or pilgrim); this is not the witches' shared kill vote. You lose if the pilgrims win.",
    votingNotes: [],
  },
  mourning_witch: {
    description: "Your kill cannot claim a mere Wayfarer.",
    votingNotes: [
      "Coven kill votes follow the same majority rules as other witches when you share the cauldron.",
    ],
  },
  mesmerist: {
    description: "Steer one player's day vote from the shadows.",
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
    description: "Investigate at night; if you find Coven, they are bound and cannot vote or act.",
    votingNotes: [],
  },
  confessor: {
    description: "At night you may softly question one soul — they receive a hint and glimpse your teen face.",
    votingNotes: [],
  },
  constable: {
    description:
      "Once per match you may accuse one soul at night. If they are Coven, they burn at dawn; if not, only you receive a private note.",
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
  two_witness: {
    description: "Point at two seats at night; the sanctum nods if they share a faction.",
    votingNotes: [],
  },
  pretender: {
    description:
      "You are the False Convert — Coven's +1 specialty seat. You win when Coven wins; you do not see which players are the witches.",
    votingNotes: [
      "Night: read the witches' private coven chat; you cannot send or join the real kill vote.",
      "Day: burn-vote with the circle to blend in (your alignment is Coven for win checks and Minister).",
    ],
  },
  lone_heretic: {
    description: "Neutral omen-seeker with your own parity win.",
    votingNotes: [],
  },
  rival: {
    description: "A rival cult with a hidden kill and its own reckoning.",
    votingNotes: [],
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

export function roleJournalLinesOnHagCastOpen(): string[] {
  return [
    "Cast-out step: tap one living player to send beyond the threshold tonight, or pass for no exile.",
  ];
}

export function roleJournalLinesOnCovenKillStep(roleId: RoleId): string[] {
  if (roleId === "pretender") {
    return [
      "False Convert — listen on coven chat; you cannot join the kill vote.",
    ];
  }
  if (roleId === "black_scribe" || roleId === "mad_prophet") {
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
export function roleJournalLinesOnNightBegin(roleId: RoleId): string[] {
  const lines: string[] = [];
  if (roleId === "black_scribe") {
    lines.push(
      "Ledger: tap one player for a hint (gibberish if they are Coven), then join the coven kill vote if you choose."
    );
  }
  if (roleId === "mad_prophet") {
    lines.push(
      "Wild stroke: tap anyone living (witch or pilgrim) for your solo kill — separate from the coven majority vote."
    );
  }
  lines.push(...roleJournalLinesOnCovenKillStep(roleId));
  return lines;
}

export function roleJournalLinesOnHagCastBlocked(): string[] {
  return ["Circle vote ended — the Village Hag is choosing cast-out (or pass). You cannot vote until the next day."];
}