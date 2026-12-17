/** Pre-match shell background music (intro / name / lobby). */

import { LOBBY_THEME_VOLUME } from "./audio-volumes.js";

const LOBBY_THEME_SRC = "/audio/lobby-theme.mp3";
const LOBBY_AUDIO_ID = "lobby-theme-audio";
const LOBBY_MUSIC_MUTE_KEY = "wh-lobby-music-muted";

type PreMatchShell = "intro" | "name" | "lobby";

let lobbyAudio: HTMLAudioElement | null = null;
let removeGestureFallback: (() => void) | null = null;
/** Playing muted because the browser blocked audible autoplay. */
let awaitingGestureUnmute = false;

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

/** Call from a click handler so play() stays on the user-gesture stack. */
export function unlockLobbyMusic(): void {
  if (isLobbyMusicMuted() || musicShell === null || musicShell === "match") return;
  const el = lobbyAudioEl();
  el.muted = false;
  el.volume = LOBBY_THEME_VOLUME;
  const started = el.play();
  if (started !== undefined) {
    void started
      .then(() => {
        awaitingGestureUnmute = false;
        removeGestureFallback?.();
      })
      .catch(() => {
        void playLobbyMusic();
      });
  }
}

function lobbyAudioEl(): HTMLAudioElement {
  if (!lobbyAudio) {
    const existing = document.getElementById(LOBBY_AUDIO_ID);
    lobbyAudio =
      existing instanceof HTMLAudioElement ? existing : new Audio(LOBBY_THEME_SRC);
    lobbyAudio.loop = true;
    lobbyAudio.volume = LOBBY_THEME_VOLUME;
    if (!existing) {
      lobbyAudio.preload = "auto";
    }
  }
  return lobbyAudio;
}

export function pauseLobbyMusic(): void {
  lobbyAudio?.pause();
}

async function playLobbyMusic(): Promise<boolean> {
  if (isLobbyMusicMuted()) return false;
  const el = lobbyAudioEl();
  el.muted = false;
  el.volume = LOBBY_THEME_VOLUME;
  try {
    await el.play();
    awaitingGestureUnmute = false;
    removeGestureFallback?.();
    return true;
  } catch {
    try {
      el.muted = true;
      await el.play();
      awaitingGestureUnmute = true;
      return false;
    } catch {
      return false;
    }
  }
}

async function ensureAudibleLobbyMusic(): Promise<boolean> {
  if (isLobbyMusicMuted() || musicShell === null || musicShell === "match") return false;
  const el = lobbyAudioEl();
  if (!awaitingGestureUnmute && !el.paused && !el.muted) {
    removeGestureFallback?.();
    return true;
  }
  el.muted = false;
  el.volume = LOBBY_THEME_VOLUME;
  try {
    await el.play();
    awaitingGestureUnmute = false;
    removeGestureFallback?.();
    return true;
  } catch {
    return playLobbyMusic();
  }
}

let musicShell: PreMatchShell | "match" | null = null;

export function resumeLobbyMusicForPreMatch(): Promise<void> {
  if (!musicShell) return Promise.resolve();
  return ensureAudibleLobbyMusic().then(() => undefined);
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
    const el = lobbyAudioEl();
    el.muted = false;
    el.volume = LOBBY_THEME_VOLUME;
    // Must call play() synchronously inside the gesture stack or the browser keeps blocking.
    const started = el.play();
    if (started !== undefined) {
      void started
        .then(() => {
          awaitingGestureUnmute = false;
          removeGestureFallback?.();
        })
        .catch(() => {
          void playLobbyMusic();
        });
    }
  };

  const opts: AddEventListenerOptions = { capture: true, passive: true };
  document.addEventListener("pointerdown", tryResume, opts);
  document.addEventListener("pointerup", tryResume, opts);
  document.addEventListener("touchend", tryResume, opts);
  document.addEventListener("keydown", tryResume, { capture: true });

  removeGestureFallback = (): void => {
    document.removeEventListener("pointerdown", tryResume, true);
    document.removeEventListener("pointerup", tryResume, true);
    document.removeEventListener("touchend", tryResume, true);
    document.removeEventListener("keydown", tryResume, true);
    removeGestureFallback = null;
  };
}

/** Wire DOM audio, gesture unmute, and extra play attempts after the bundle loads. */
export function installLobbyMusicGestureUnlock(): void {
  const el = lobbyAudioEl();
  installLobbyMusicGestureFallback();
  const retry = (): void => {
    if (musicShell !== null && musicShell !== "match") void playLobbyMusic();
  };
  el.addEventListener("canplaythrough", retry, { once: true });
  void playLobbyMusic();
}