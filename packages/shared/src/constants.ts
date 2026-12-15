/** Authoritative v1 constants — validated against docs/rules.md, docs/roles.md */

export const LOBBY_SIZE = 8;

export type Faction = "pilgrim" | "coven" | "neutral";

export type RoleId =
  | "wayfarer"
  | "doubter"
  | "herbalist"
  | "seer"
  | "witch"
  | "nymph"
  | "hex_thief"
  | "bulwark"
  | "matriarch"
  | "black_scribe"
  | "false_witness"
  | "mad_prophet"
  | "mourning_witch"
  | "mesmerist"
  | "witchfinder"
  | "elder"
  | "binder"
  | "confessor"
  | "constable"
  | "two_witness"
  | "pretender"
  | "lone_heretic"
  | "rival";

export type TeenId =
  | "T01"
  | "T02"
  | "T03"
  | "T04"
  | "T05"
  | "T06"
  | "T07"
  | "T08"
  | "T09"
  | "T10"
  | "T11"
  | "T12";

export const ALL_TEEN_IDS: readonly TeenId[] = [
  "T01",
  "T02",
  "T03",
  "T04",
  "T05",
  "T06",
  "T07",
  "T08",
  "T09",
  "T10",
  "T11",
  "T12",
] as const;

export const TEEN_DISPLAY_NAMES: Record<TeenId, string> = {
  T01: "Marcus",
  T02: "Courtney",
  T03: "Brian",
  T04: "Keisha",
  T05: "Priya",
  T06: "Brett",
  T07: "Marissa",
  T08: "Miguel",
  T09: "Aisha",
  T10: "David",
  T11: "Stephanie",
  T12: "Derek",
};

/** Fixed 8-player deck — docs/roles.md#default-deck-v1--8-players-only */
export const V1_ROLE_DECK: readonly RoleId[] = [
  "wayfarer",
  "wayfarer",
  "wayfarer",
  "wayfarer",
  "herbalist",
  "seer",
  "witch",
  "witch",
];

export const ROLE_FACTION: Record<RoleId, Faction> = {
  wayfarer: "pilgrim",
  doubter: "pilgrim",
  herbalist: "pilgrim",
  seer: "pilgrim",
  nymph: "pilgrim",
  bulwark: "pilgrim",
  constable: "pilgrim",
  two_witness: "pilgrim",
  witchfinder: "pilgrim",
  elder: "pilgrim",
  binder: "pilgrim",
  confessor: "pilgrim",
  witch: "coven",
  hex_thief: "coven",
  matriarch: "coven",
  black_scribe: "coven",
  false_witness: "coven",
  mad_prophet: "coven",
  mourning_witch: "coven",
  mesmerist: "coven",
  pretender: "pilgrim",
  lone_heretic: "neutral",
  rival: "neutral",
};

export const ROLE_DISPLAY: Record<RoleId, string> = {
  wayfarer: "Wayfarer",
  doubter: "Doubter",
  herbalist: "Sister of Salves",
  seer: "Seer",
  witch: "Witch",
  nymph: "Nymph",
  hex_thief: "Hex Snatcher",
  bulwark: "Bulwark",
  matriarch: "Coven Mother",
  black_scribe: "Black Ledger Scribe",
  false_witness: "False Witness",
  mad_prophet: "Mad Prophet",
  mourning_witch: "Mourning Witch",
  mesmerist: "Circle Mesmerist",
  witchfinder: "Witch-Finder",
  elder: "Elder",
  binder: "Stockade Binder",
  confessor: "Confessor",
  constable: "Constable",
  two_witness: "Two-by-Two Witness",
  pretender: "False Convert",
  lone_heretic: "Lone Heretic",
  rival: "Rival Cultist",
};

/**
 * Night wake order — docs/gameplay.md#night-sequence
 * v1 deck only uses subset: herbalist, coven_kill, seer (leader wake).
 */
export type NightStepKind =
  | "role_wake"
  | "coven_meet"
  | "coven_kill";

export type NightWakeRoleStep = {
  kind: "role_wake";
  roleId: RoleId;
};

export type NightCovenStep = {
  kind: "coven_meet" | "coven_kill";
};

export type NightStep = NightWakeRoleStep | NightCovenStep;

/** Full documented order; filter by roles present in match deck. */
export const NIGHT_ORDER_TEMPLATE: readonly NightStep[] = [
  { kind: "role_wake", roleId: "nymph" },
  { kind: "role_wake", roleId: "hex_thief" },
  { kind: "role_wake", roleId: "false_witness" },
  { kind: "role_wake", roleId: "herbalist" },
  { kind: "role_wake", roleId: "bulwark" },
  { kind: "role_wake", roleId: "black_scribe" },
  { kind: "coven_kill" },
  { kind: "role_wake", roleId: "rival" },
  { kind: "role_wake", roleId: "seer" },
  { kind: "role_wake", roleId: "witchfinder" },
  { kind: "role_wake", roleId: "elder" },
  { kind: "role_wake", roleId: "binder" },
  { kind: "role_wake", roleId: "confessor" },
  { kind: "role_wake", roleId: "mad_prophet" },
  { kind: "role_wake", roleId: "mourning_witch" },
  { kind: "role_wake", roleId: "two_witness" },
  { kind: "role_wake", roleId: "matriarch" },
  { kind: "role_wake", roleId: "mesmerist" },
];

export const SEMI_OPEN_LOBBY_HINT =
  "This circle includes a Seer and Sister of Salves.";

/** Pixel Lab / asset paths — cosmetic only */
export function teenSpriteKey(teenId: TeenId): string {
  return `assets/teens/${teenId.toLowerCase()}_day.png`;
}

export function teenSilhouetteKey(teenId: TeenId): string {
  return `assets/teens/${teenId.toLowerCase()}_night.png`;
}

export function roleNightSkinKey(roleId: RoleId): string {
  return `assets/roles/${roleId}_night.png`;
}