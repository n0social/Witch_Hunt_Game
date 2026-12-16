/** Authoritative v1 constants — validated against docs/rules.md, docs/roles.md */

export const LOBBY_SIZE = 8;

export type Faction = "pilgrim" | "coven" | "neutral";

/** Fixed lobby for mechanics testing — always listed as "[Lobby dev]". */
export const DEV_MECHANICS_LOBBY_ID = "00000000-0000-4000-b000-00000000dev0";

export function isDevMechanicsLobby(lobbyId: string): boolean {
  return lobbyId === DEV_MECHANICS_LOBBY_ID;
}

export function isDevBotPlayerId(playerId: string): boolean {
  return playerId.startsWith("dev-bot-");
}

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
  | "village_hag"
  | "lone_heretic"
  | "rival";

/** Cycle order for the dev lobby "Role" button (after match has started). */
export const DEV_ROLE_PREVIEW_CYCLE: readonly RoleId[] = [
  "wayfarer",
  "doubter",
  "herbalist",
  "seer",
  "bulwark",
  "constable",
  "village_hag",
  "witchfinder",
  "elder",
  "binder",
  "confessor",
  "two_witness",
  "nymph",
  "pretender",
  "witch",
  "hex_thief",
  "matriarch",
  "black_scribe",
  "false_witness",
  "mad_prophet",
  "mourning_witch",
  "mesmerist",
] as const;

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

/** @deprecated use buildV1RoleDeck — fixed deck kept for legacy tests */
export const V1_ROLE_DECK: readonly RoleId[] = [
  "wayfarer",
  "wayfarer",
  "wayfarer",
  "herbalist",
  "seer",
  "constable",
  "witch",
  "witch",
];

/** Always in the 8-player deal (display: Minister). */
export const V1_MINISTER_ROLE_ID: RoleId = "constable";

/** Always in the 8-player deal — casts out one suspect each vote day after the circle vote. */
export const V1_VILLAGE_HAG_ROLE_ID: RoleId = "village_hag";

/**
 * Two roles drawn at random each match (remaining pilgrim slots are Wayfarers).
 * Night mechanics in code: herbalist, seer — others wake when implemented.
 */
export const V1_SPECIALTY_ROLE_POOL: readonly RoleId[] = [
  "herbalist",
  "seer",
  "bulwark",
  "witchfinder",
  "elder",
  "binder",
  "confessor",
  "two_witness",
  "nymph",
] as const;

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
  village_hag: "pilgrim",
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
  witchfinder: "Witch Hunter",
  elder: "Elder",
  binder: "Stockade Binder",
  confessor: "Confessor",
  constable: "Minister",
  village_hag: "Village Hag",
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
  { kind: "role_wake", roleId: "constable" },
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
  "The Minister rides with you. Two other callings are hidden in the fog.";

/** Attic circle — docs/design/character-seat-angles.md · design/references/room.md */
export const TILE_PX = 16;
export const CIRCLE_CENTER_TILES = { x: 10.0, y: 8.0 } as const;
export const CIRCLE_RADIUS_TILES = 4.0;

export type Facing8 =
  | "N"
  | "NE"
  | "E"
  | "SE"
  | "S"
  | "SW"
  | "W"
  | "NW";

export type CircleSlotDef = {
  /** 1–8, counter-clockwise from above; slot 1 = south-east */
  seatIndex: number;
  /** Cushion compass position on the ring */
  positionLabel: Facing8;
  /** Sprite look direction toward hub — 0° = north, clockwise */
  facingDeg: number;
  facing8: Facing8;
  /** Bearing from +east, CCW (placement math) */
  thetaPosDeg: number;
  xTiles: number;
  yTiles: number;
  feetPx: { x: number; y: number };
};

function compass8FromDeg(deg: number): Facing8 {
  const labels: Facing8[] = [
    "N",
    "NE",
    "E",
    "SE",
    "S",
    "SW",
    "W",
    "NW",
  ];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return labels[idx]!;
}

function buildCircleSlot(seatIndex: number): CircleSlotDef {
  const cx = CIRCLE_CENTER_TILES.x;
  const cy = CIRCLE_CENTER_TILES.y;
  const r = CIRCLE_RADIUS_TILES;
  const thetaPosDeg = -45 + (seatIndex - 1) * 45;
  const rad = (thetaPosDeg * Math.PI) / 180;
  const xTiles = cx + r * Math.cos(rad);
  const yTiles = cy - r * Math.sin(rad);
  const dx = cx - xTiles;
  const dyScreenDown = yTiles - cy;
  const facingDeg =
    ((Math.atan2(dx, dyScreenDown) * 180) / Math.PI + 360) % 360;
  const positionDeg = ((90 - thetaPosDeg) % 360 + 360) % 360;
  return {
    seatIndex,
    positionLabel: compass8FromDeg(positionDeg),
    facingDeg: Math.round(facingDeg),
    facing8: compass8FromDeg(facingDeg),
    thetaPosDeg,
    xTiles: Math.round(xTiles * 100) / 100,
    yTiles: Math.round(yTiles * 100) / 100,
    feetPx: {
      x: Math.round(xTiles * TILE_PX),
      y: Math.round(yTiles * TILE_PX),
    },
  };
}

export const CIRCLE_SLOTS: readonly CircleSlotDef[] = [1, 2, 3, 4, 5, 6, 7, 8].map(
  buildCircleSlot,
);

/**
 * Match engine + wire protocol use **0–7** array indices for seats.
 * Art, pillows, and `CIRCLE_SLOTS` use **1–8** (see character-seat-angles.md).
 */
export function displaySeatIndex(engineSeatIndex: number): number {
  return engineSeatIndex + 1;
}

/** Native pixels of `attic-sanctum-play.jpg` / `intro-room-bg.jpg` (canvas should match this aspect). */
export const STAGE_BACKGROUND_PX = { width: 1024, height: 576 } as const;

/**
 * Feet anchor on play background (normalized 0–1).
 * From `assets/reference/seating-pillow-anchor-guide.png` white markers
 * via `assets/pipeline/extract_pillow_anchors.py` → stage-seat-anchors.json.
 */
export const STAGE_SEAT_ANCHORS: Readonly<
  Record<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8, { readonly x: number; readonly y: number }>
> = {
  1: { x: 0.631, y: 0.7857 },
  2: { x: 0.6778, y: 0.6587 },
  3: { x: 0.6388, y: 0.5132 },
  4: { x: 0.5339, y: 0.4802 },
  5: { x: 0.4327, y: 0.5265 },
  6: { x: 0.3891, y: 0.6693 },
  7: { x: 0.4334, y: 0.8003 },
  8: { x: 0.5361, y: 0.8492 },
};

/** Map cushion anchor to canvas pixels (letterbox-safe when canvas matches STAGE_BACKGROUND_PX). */
export function stageSeatPixel(
  engineSeatIndex: number,
  canvasWidth: number,
  canvasHeight: number,
  imageWidth: number = STAGE_BACKGROUND_PX.width,
  imageHeight: number = STAGE_BACKGROUND_PX.height,
): { x: number; y: number; displaySeat: number } {
  const displaySeat = displaySeatIndex(engineSeatIndex) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  const a = STAGE_SEAT_ANCHORS[displaySeat];
  const scale = Math.max(canvasWidth / imageWidth, canvasHeight / imageHeight);
  const drawW = imageWidth * scale;
  const drawH = imageHeight * scale;
  const ox = (canvasWidth - drawW) / 2;
  const oy = (canvasHeight - drawH) / 2;
  return {
    x: ox + a.x * imageWidth * scale,
    y: oy + a.y * imageHeight * scale,
    displaySeat,
  };
}

/** Draw play background with `object-fit: cover` matching `stageSeatPixel`. */
export function stageBackgroundCoverRect(
  canvasWidth: number,
  canvasHeight: number,
  imageWidth: number = STAGE_BACKGROUND_PX.width,
  imageHeight: number = STAGE_BACKGROUND_PX.height,
): { sx: number; sy: number; sw: number; sh: number; dx: number; dy: number; dw: number; dh: number } {
  const scale = Math.max(canvasWidth / imageWidth, canvasHeight / imageHeight);
  const dw = imageWidth * scale;
  const dh = imageHeight * scale;
  return {
    sx: 0,
    sy: 0,
    sw: imageWidth,
    sh: imageHeight,
    dx: (canvasWidth - dw) / 2,
    dy: (canvasHeight - dh) / 2,
    dw,
    dh,
  };
}

function seatSuffix(seatIndex: number): string {
  return String(seatIndex).padStart(2, "0");
}

/** Pixel Lab / asset paths — pass **display** seat **1–8** (use `displaySeatIndex` on engine seat). */
export function teenSpriteKey(teenId: TeenId, seatIndex: number): string {
  return `assets/teens/${teenId.toLowerCase()}_seat${seatSuffix(seatIndex)}_day.png`;
}

/** Circle portrait slot — drop `assets/teens/t01_portrait.png` etc. when art is ready. */
export function teenPortraitKey(teenId: TeenId): string {
  return `assets/teens/${teenId.toLowerCase()}_portrait.png`;
}

export function teenSilhouetteKey(teenId: TeenId, seatIndex: number): string {
  return `assets/teens/${teenId.toLowerCase()}_seat${seatSuffix(seatIndex)}_silhouette.png`;
}

export function roleNightSkinKey(roleId: RoleId, seatIndex: number): string {
  return `assets/roles/${roleId}_seat${seatSuffix(seatIndex)}_night.png`;
}