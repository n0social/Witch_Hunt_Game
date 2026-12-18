import { validateDisplayName } from "@witch-hunt/shared";

/** One browser record for this player. Older keys are read once, then removed. */
const RECORD_KEY = "wh.player";

const LEGACY_PLAYER_ID = "playerId";
const LEGACY_SESSION = "sessionToken";
const LEGACY_NAME = "displayName";
const LEGACY_NAME_ALT = "wh_display_name";
const LEGACY_LOBBY = "wh-lobby";

export type PlayerRecord = {
  playerId: string;
  displayName: string | null;
  sessionToken: string | null;
  lobbyId: string | null;
  playerToken: string | null;
};

export type PlayerRecordOverrides = {
  playerId?: string | null;
  displayName?: string | null;
  lobbyId?: string | null;
  playerToken?: string | null;
};

function readStore(store: Storage, key: string): string | null {
  try {
    const value = store.getItem(key)?.trim();
    return value || null;
  } catch {
    return null;
  }
}

function validName(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const parsed = validateDisplayName(raw);
  return parsed.ok ? parsed.name : null;
}

function newPlayerId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `web-${Math.random().toString(36).slice(2, 12)}`;
  }
}

function readLegacy(): Partial<PlayerRecord> {
  const lobbyRaw = readStore(sessionStorage, LEGACY_LOBBY);
  let lobby: Partial<PlayerRecord> = {};
  if (lobbyRaw) {
    try {
      const parsed = JSON.parse(lobbyRaw) as Partial<PlayerRecord>;
      lobby = {
        playerId: typeof parsed.playerId === "string" ? parsed.playerId : undefined,
        displayName: validName(parsed.displayName),
        lobbyId: typeof parsed.lobbyId === "string" ? parsed.lobbyId : undefined,
        playerToken: typeof parsed.playerToken === "string" ? parsed.playerToken : undefined,
      };
    } catch {
      lobby = {};
    }
  }
  const playerId =
    readStore(localStorage, LEGACY_PLAYER_ID) ??
    readStore(sessionStorage, LEGACY_PLAYER_ID) ??
    lobby.playerId;
  const displayName =
    validName(readStore(localStorage, LEGACY_NAME)) ??
    validName(readStore(localStorage, LEGACY_NAME_ALT)) ??
    validName(readStore(sessionStorage, LEGACY_NAME)) ??
    validName(readStore(sessionStorage, LEGACY_NAME_ALT)) ??
    lobby.displayName ??
    null;
  return {
    playerId: playerId ?? undefined,
    displayName,
    sessionToken: readStore(sessionStorage, LEGACY_SESSION),
    lobbyId: lobby.lobbyId ?? null,
    playerToken: lobby.playerToken ?? null,
  };
}

function clearLegacy(): void {
  for (const store of [localStorage, sessionStorage]) {
    for (const key of [LEGACY_PLAYER_ID, LEGACY_SESSION, LEGACY_NAME, LEGACY_NAME_ALT, LEGACY_LOBBY]) {
      try {
        store.removeItem(key);
      } catch {
        /* private mode */
      }
    }
  }
}

function normalize(partial: Partial<PlayerRecord>, overrides?: PlayerRecordOverrides): PlayerRecord {
  const playerId = overrides?.playerId?.trim() || partial.playerId?.trim() || newPlayerId();
  const displayName =
    validName(overrides?.displayName) ?? validName(partial.displayName) ?? null;
  return {
    playerId,
    displayName,
    sessionToken: partial.sessionToken?.trim() || null,
    lobbyId: overrides?.lobbyId?.trim() || partial.lobbyId?.trim() || null,
    playerToken: overrides?.playerToken?.trim() || partial.playerToken?.trim() || null,
  };
}

export function loadPlayerRecord(overrides?: PlayerRecordOverrides): PlayerRecord {
  let stored: Partial<PlayerRecord> | null = null;
  const raw = readStore(localStorage, RECORD_KEY);
  if (raw) {
    try {
      stored = JSON.parse(raw) as Partial<PlayerRecord>;
    } catch {
      stored = null;
    }
  }
  const record = normalize(stored ?? readLegacy(), overrides);
  writePlayerRecord(record);
  return record;
}

export function writePlayerRecord(record: PlayerRecord): void {
  try {
    localStorage.setItem(RECORD_KEY, JSON.stringify(record));
  } catch {
    /* private mode */
  }
  clearLegacy();
}
