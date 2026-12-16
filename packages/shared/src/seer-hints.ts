import type { RoleId } from "./constants.js";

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
    "… interference …",
    "… static …",
    "… stolen syllable …",
  ],
  matriarch: [
    "…",
    "…",
    "…",
  ],
  black_scribe: [
    "…",
    "…",
    "…",
  ],
  false_witness: [
    "…",
    "…",
    "…",
  ],
  mad_prophet: [
    "…",
    "…",
    "…",
  ],
  mourning_witch: [
    "…",
    "…",
    "…",
  ],
  mesmerist: [
    "…",
    "…",
    "…",
  ],
  pretender: [
    "Coven-shaped dreams that aren't quite yours.",
    "A pilgrim mask with wax at the edges.",
    "They almost smell like the cauldron.",
  ],
  lone_heretic: [
    "…",
    "…",
    "…",
  ],
  rival: [
    "…",
    "…",
    "…",
  ],
};

/** Per-seer seat: how many times they have consulted hints for each role bucket (cycles 0..2). */
export type SeerHintRotation = Map<RoleId, number>;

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