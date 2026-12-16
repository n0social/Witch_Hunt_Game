const DISPLAY_NAME_KEY = "wh-devvit-display-name";

export function readStoredDisplayName(): string | null {
  try {
    const raw = localStorage.getItem(DISPLAY_NAME_KEY);
    return raw?.trim() ? raw.trim() : null;
  } catch {
    return null;
  }
}

export function writeStoredDisplayName(name: string): void {
  try {
    localStorage.setItem(DISPLAY_NAME_KEY, name);
  } catch {
    /* ignore */
  }
}

export function resolveSplashDisplayName(serverName: string): string {
  return readStoredDisplayName() ?? serverName;
}