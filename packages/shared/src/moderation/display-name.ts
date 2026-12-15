import { parseDisplayName, type ParseDisplayNameError } from "../display-name.js";

export type DisplayNameErrorCode = ParseDisplayNameError | "moderated";

export type ValidateDisplayNameResult =
  | { ok: true; name: string }
  | { ok: false; code: DisplayNameErrorCode };

/** Small v1 blocklist — slurs / harassment stems (not exhaustive). */
const BLOCKED_STEMS = [
  "nigger",
  "nigga",
  "faggot",
  "fag",
  "retard",
  "kike",
  "chink",
  "spic",
  "tranny",
  "rape",
  "hitler",
  "nazi",
];

const LEET_MAP: Record<string, string> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "@": "a",
  $: "s",
  "!": "i",
};

export function normalizeForModeration(name: string): string {
  let s = name.toLowerCase();
  s = s.replace(/[\s_.-]+/g, "");
  let out = "";
  for (const ch of s) {
    out += LEET_MAP[ch] ?? ch;
  }
  return out.replace(/[^a-z0-9]/g, "");
}

function matchesBlockedStem(normalized: string): boolean {
  for (const stem of BLOCKED_STEMS) {
    if (normalized.includes(stem)) return true;
  }
  return false;
}

export function isModeratedDisplayName(name: string): boolean {
  const normalized = normalizeForModeration(name);
  if (!normalized) return false;
  return matchesBlockedStem(normalized);
}

/** Trim, length, charset, and v1 harassment blocklist. */
export function validateDisplayName(raw: unknown): ValidateDisplayNameResult {
  const parsed = parseDisplayName(raw);
  if (!parsed.ok) return parsed;
  if (isModeratedDisplayName(parsed.name)) {
    return { ok: false, code: "moderated" };
  }
  return { ok: true, name: parsed.name };
}