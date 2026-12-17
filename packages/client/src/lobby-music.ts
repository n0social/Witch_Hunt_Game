/** Pre-match shell background music (intro / name / lobby). */

import { LOBBY_THEME_VOLUME } from "./audio-volumes.js";

const LOBBY_THEME_SRC = "/audio/lobby-theme.mp3";
const LOBBY_MUSIC_MUTE_KEY = "wh-lobby-music-muted";

type PreMatchShell = "intro" | "name" | "lobby";

let lobbyAudio: HTMLAudioElement | null = null;
let removeGestureFallback: (() => void) | null = null;

export function isLobbyMusicMuted(): boolean {
  try {
    return localStorage.getItem(LOBBY_MUSIC_MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function setLobbyMusicMuted(muted: boolean): void {
  try {
    localStorage.setItem(LOBBY_MUSIC_MUTE_KEY, muted ? "1" : "0");
  } catch {
    /* ignore */
  }
  if (muted) {
    pauseLobbyMusic();
  } else {
    void resumeLobbyMusicForPreMatch();
  }
}

/** Retry playback after a gesture when autoplay was blocked. */
export function unlockLobbyMusic(): void {
  void resumeLobbyMusicForPreMatch();
}

function lobbyAudioEl(): HTMLAudioElement {
  if (!lobbyAudio) {
    lobbyAudio = new Audio(LOBBY_THEME_SRC);
    lobbyAudio.loop = true;
    lobbyAudio.volume = LOBBY_THEME_VOLUME;
    lobbyAudio.preload = "auto";
  }
  return lobbyAudio;
}

export function pauseLobbyMusic(): void {
  lobbyAudio?.pause();
}

async function playLobbyMusic(): Promise<boolean> {
  if (isLobbyMusicMuted()) return false;
  const el = lobbyAudioEl();
  try {
    await el.play();
    removeGestureFallback?.();
    return true;
  } catch {
    /* Autoplay policy or missing file — gesture fallback may retry */
    return false;
  }
}

let musicShell: PreMatchShell | "match" | null = null;

export function resumeLobbyMusicForPreMatch(): Promise<void> {
  if (!musicShell) return Promise.resolve();
  return playLobbyMusic().then(() => undefined);
}

/** Intro / name / lobby only — match has no background loop for now. */
export function syncLobbyMusicForShell(view: PreMatchShell | "match"): void {
  if (view === "match") {
    musicShell = null;
    pauseLobbyMusic();
    return;
  }
  musicShell = view;
  void playLobbyMusic();
}

function installLobbyMusicGestureFallback(): void {
  if (removeGestureFallback) return;

  const tryResume = (): void => {
    if (isLobbyMusicMuted() || musicShell === null || musicShell === "match") return;
    void playLobbyMusic();
  };

  const opts: AddEventListenerOptions = { capture: true, passive: true };
  document.addEventListener("pointerdown", tryResume, opts);
  document.addEventListener("keydown", tryResume, { capture: true });

  removeGestureFallback = (): void => {
    document.removeEventListener("pointerdown", tryResume, true);
    document.removeEventListener("keydown", tryResume, true);
    removeGestureFallback = null;
  };
}

/** Preload theme and attempt autoplay; keep gesture fallback if the browser blocks sound. */
export function installLobbyMusicGestureUnlock(): void {
  lobbyAudioEl();
  installLobbyMusicGestureFallback();
}