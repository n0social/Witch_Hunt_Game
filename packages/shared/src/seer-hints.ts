import type { RoleId } from "./constants.js";
import { factionOf } from "./win.js";

/** Hints are misleading or unreadable for these roles. */
export const SEER_GARBLED_ROLE_IDS = new Set<RoleId>(["herbalist", "witch", "nymph"]);

const GARBLED_HINT_CYCLES: Record<"herbalist" | "witch" | "nymph", readonly [string, string, string]> = {
  herbalist: [
    "░▒▓█▓▒░ … vials hum sideways … ░▒▓",
    "⌇⌇ the salves spell nothing you can read ⌇⌇",
    "¤¤¤ sister-of-??? ¤¤¤",
  ],
  witch: [
    "✦✧✦ cauldron static ✦✧✦ not even the moon knows ✦✧✦",
    "⟨⟨⟨ forbidden syllables ⟨⟨⟨",
    "▓▒░ … green fire eats the name … ░▒▓",
  ],
  nymph: [
    "~*~ glamour tangled ~*~",
    "☽…☾ the circle laughs in perfume ☾…☽",
    "∿∿∿ siren scrape ∿∿∿",
  ],
};

/** Three rotating hints per role (readable roles only). */
const ROLE_HINT_CYCLES: Partial<Record<RoleId, readonly [string, string, string]>> = {
  wayfarer: [
    "Dust on their boots — a pilgrim road, nothing sharper.",
    "They watch the fire like everyone else.",
    "No omen clings to them; ordinary conscience.",
  ],
  doubter: [
    "They flinch when the Cantor speaks — still, only road dust.",
    "A skeptic's glare, not a hex.",
    "They swear this is only a story. Believe the swear, not the storm.",
  ],
  constable: [
    "Iron prayer on their breath — law, not craft.",
    "The Minister hunts; the night does not name them witch.",
    "A badge's weight; justice walks with them.",
  ],
  seer: [
    "Eyes that have already looked elsewhere.",
    "Crystal-breath; another mirror in the circle.",
    "Vision washes over them — reader, not read.",
  ],
  bulwark: [
    "Broad shoulders; ward-stones in their stance.",
    "They stand as if the room leaned on them.",
    "Shield-heart — protector, not predator.",
  ],
  two_witness: [
    "Two threads in their fingers; they compare whispers.",
    "Gossip-saint; truth by pairs.",
    "They point twice before they trust once.",
  ],
  witchfinder: [
    "A Witch Hunter's stare — hunter, not hunted.",
    "Relic iron; one shot in the dark.",
    "Their vote will ride alone when the second sun rises.",
  ],
  elder: [
    "Scales in their sleeves; judgment counts double.",
    "Gray patience; the vote bends toward them.",
    "An old road knows which way guilt runs.",
  ],
  binder: [
    "Manacles click in their shadow.",
    "Stockade ink on their cuffs.",
    "They measure chains, not cauldrons.",
  ],
  confessor: [
    "Gold-quiet aura; truth asked, not taken.",
    "They lean close — and show their own face.",
    "Confession door ajar; secrets trade both ways.",
  ],
  hex_thief: [
    "A hand closes over someone else's prayer — stolen mid-breath.",
    "Shadow-hooks from the knuckles; another's working goes slack.",
    "They snatch at charms like purse-strings; the night skips a beat.",
  ],
  matriarch: [
    "A veil speaks before they do — silence rides their blessing.",
    "Regal patience with thorns beneath; your voice would kneel.",
    "The ring stills when their glance lands — mother of quiet.",
  ],
  black_scribe: [
    "Ink runs backward from their fingertips; secrets already filed.",
    "A ledger only they can read; your name is scored in it.",
    "Floating script curls behind their eyes — archivist of guilt.",
  ],
  false_witness: [
    "Their testimony wears a mask — smudged at the edges.",
    "They point with a borrowed outrage; the story is costume.",
    "Bookshelf shadow; oaths bend when they swear them.",
  ],
  mad_prophet: [
    "Prophecy with teeth — not the choir you expect.",
    "Jagged halo; slaughter without consensus.",
    "They answer to a different thunder; the knife moves alone.",
  ],
  mourning_witch: [
    "Grief like barbed wire; they spare only the simplest heart.",
    "Veil and thorn — mercy for road dust, none for brocade.",
    "Hearth-smoke mourns through them; wrath with a filter.",
  ],
  mesmerist: [
    "Spiral patience; tomorrow's tally may not be yours.",
    "Rug-deep gaze; strings tied to the ballot.",
    "Eyes that count twice — perfume and puppet-thread.",
  ],
  pretender: [
    "Coven-shaped dreams that aren't quite yours.",
    "A pilgrim mask with wax at the edges.",
    "They almost smell like the cauldron.",
  ],
  lone_heretic: [
    "A third creed stitched in private — neither pew nor inner ring.",
    "They hunger for the cliff edge: half the town ash, half spared.",
    "Lonely heresy; victory in the wreckage between banners.",
  ],
  rival: [
    "Another altar's ash on their cuffs — hunger beside hunger.",
    "Second sigil; a cult that does not share your candle.",
    "They plot a rival extinguishing; the dark may strike twice.",
  ],
};

/** Per-seer seat: how many times they have consulted hints for each role bucket (cycles 0..2). */
export type SeerHintRotation = Map<RoleId, number>;

const GENERIC_GARBLED_HINTS: readonly [string, string, string] = [
  "░▒▓█▓▒░ the vision refuses a name ░▒▓",
  "⌇⌇⌇ static where truth should be ⌇⌇⌇",
  "∿∿∿ wrong-side omen ∿∿∿",
];

/** Pilgrim investigators: non-pilgrim targets garble. Scribe: Coven targets garble. */
export function shouldGarbleInvestigationTarget(
  investigatorRoleId: RoleId,
  targetRoleId: RoleId
): boolean {
  const targetFaction = factionOf(targetRoleId);
  if (investigatorRoleId === "black_scribe") {
    return targetFaction === "coven";
  }
  if (
    investigatorRoleId === "seer" ||
    investigatorRoleId === "confessor" ||
    investigatorRoleId === "binder"
  ) {
    return targetFaction !== "pilgrim";
  }
  return SEER_GARBLED_ROLE_IDS.has(targetRoleId);
}

export function nextInvestigationHint(
  investigatorRoleId: RoleId,
  targetRoleId: RoleId,
  rotation: SeerHintRotation
): { hint: string; rotation: SeerHintRotation } {
  if (shouldGarbleInvestigationTarget(investigatorRoleId, targetRoleId)) {
    const cycleIndex = rotation.get(targetRoleId) ?? 0;
    const next = new Map(rotation);
    next.set(targetRoleId, (cycleIndex + 1) % 3);
    if (SEER_GARBLED_ROLE_IDS.has(targetRoleId)) {
      const key = targetRoleId as "herbalist" | "witch" | "nymph";
      return {
        hint: GARBLED_HINT_CYCLES[key][cycleIndex % 3]!,
        rotation: next,
      };
    }
    return {
      hint: GENERIC_GARBLED_HINTS[cycleIndex % 3]!,
      rotation: next,
    };
  }
  return nextSeerHint(targetRoleId, rotation);
}

export function nextSeerHint(
  targetRoleId: RoleId,
  rotation: SeerHintRotation
): { hint: string; rotation: SeerHintRotation } {
  const cycleIndex = rotation.get(targetRoleId) ?? 0;
  const next = new Map(rotation);
  next.set(targetRoleId, (cycleIndex + 1) % 3);

  if (SEER_GARBLED_ROLE_IDS.has(targetRoleId)) {
    const key = targetRoleId as "herbalist" | "witch" | "nymph";
    const line = GARBLED_HINT_CYCLES[key][cycleIndex % 3]!;
    return { hint: line, rotation: next };
  }

  const cycle = ROLE_HINT_CYCLES[targetRoleId];
  const hint =
    cycle?.[cycleIndex % 3] ??
    "The vision dissolves before a name forms.";
  return { hint, rotation: next };
}