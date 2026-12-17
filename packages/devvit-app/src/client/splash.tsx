import "./witch-hunt.css";

import {
  installPlaytestDebug,
  playtestDebug,
  playtestDebugError,
} from "./debug-playtest.js";
import { CLIENT_VERSION, validateDisplayName } from "@witch-hunt/shared";

installPlaytestDebug("splash");
import { context, requestExpandedMode } from "@devvit/web/client";
import { useEffect, useRef, useState } from "react";
import { mountShell } from "./mount-shell.js";
import { displayNameErrorHint } from "./display-name-hint.js";
import {
  readStoredDisplayName,
  resolveSplashDisplayName,
  writeStoredDisplayName,
} from "./display-name-storage.js";
import {
  isAudioMuted,
  playMenuClick,
  setAudioMuted,
} from "./match-audio.js";
import type { InitResponse } from "../shared/api.js";

const DEFAULT_FEEDBACK_URL =
  "https://github.com/n0social/Witch_Hunt_Game/issues/new/choose";

function Splash() {
  useEffect(() => {
    document.getElementById("boot-fallback")?.remove();
  }, []);

  const redditUser = context?.username ?? "pilgrim";
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [initLoading, setInitLoading] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState(() => readStoredDisplayName() ?? "");
  const [settingsName, setSettingsName] = useState(displayName);
  const [settingsNameError, setSettingsNameError] = useState<string | null>(null);
  const [audioMuted, setAudioMutedState] = useState(isAudioMuted);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/init");
        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as { message?: string };
          throw new Error(err.message ?? `HTTP ${res.status}`);
        }
        const init = (await res.json()) as InitResponse;
        if (cancelled) return;
        const resolved = resolveSplashDisplayName(init.displayName);
        setDisplayName(resolved);
        setSettingsName(resolved);
        setInitError(null);
      } catch (e) {
        if (cancelled) return;
        const message = e instanceof Error ? e.message : "Could not load profile";
        playtestDebug("api.init.failed", { message });
        setInitError(message);
        if (!readStoredDisplayName()) {
          const fallback = validateDisplayName(redditUser);
          if (fallback.ok) {
            setDisplayName(fallback.name);
            setSettingsName(fallback.name);
          }
        }
      } finally {
        if (!cancelled) setInitLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [redditUser]);

  const openSettings = () => {
    playMenuClick();
    setSettingsNameError(null);
    setSettingsName(displayName);
    setAudioMutedState(isAudioMuted());
    dialogRef.current?.showModal();
  };

  const closeSettings = () => {
    dialogRef.current?.close();
  };

  const saveSettings = (ev: React.FormEvent) => {
    ev.preventDefault();
    const parsed = validateDisplayName(settingsName);
    if (!parsed.ok) {
      setSettingsNameError(displayNameErrorHint(parsed.code));
      return;
    }
    setSettingsNameError(null);
    writeStoredDisplayName(parsed.name);
    setDisplayName(parsed.name);
    playMenuClick();
    closeSettings();
  };

  const enterGame = (ev: React.MouseEvent<HTMLButtonElement>) => {
    playMenuClick();
    const parsed = validateDisplayName(settingsName.trim());
    if (!parsed.ok) {
      setSettingsNameError(displayNameErrorHint(parsed.code));
      return;
    }
    writeStoredDisplayName(parsed.name);
    setDisplayName(parsed.name);
    playtestDebug("expanded.request", { entry: "game", displayName: parsed.name });
    try {
      requestExpandedMode(ev.nativeEvent, "game");
      playtestDebug("expanded.request.sent", { entry: "game" });
    } catch (e) {
      playtestDebugError("expanded.request.fail", {
        message: e instanceof Error ? e.message : String(e),
      });
      throw e;
    }
  };

  return (
    <div className="shell pixel-text devvit-splash-shell">
      <a
        className="devvit-splash-feedback"
        href={DEFAULT_FEEDBACK_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        Feedback
      </a>

      <div className="plaque">
        <h1 className="title">WITCH HUNT ONLINE</h1>
      </div>
      <p className="muted devvit-splash-lead">Eight pilgrims. One circle. Tap below to open the board.</p>
      {initLoading && <p className="muted">Loading…</p>}
      {initError && <p className="muted devvit-splash-init-error">{initError}</p>}

      <div className="devvit-panel devvit-splash-panel pixel-text">
        <p className="muted devvit-splash-signed">
          Reddit: <strong>{redditUser}</strong>
        </p>
        <label className="devvit-field">
          <span className="devvit-field-label">Display name (saved for this device)</span>
          <input
            className="display-name devvit-field-input"
            type="text"
            maxLength={20}
            autoComplete="nickname"
            spellCheck={false}
            disabled={initLoading}
            value={settingsName}
            onChange={(e) => {
              setSettingsName(e.target.value);
              setSettingsNameError(null);
            }}
            onBlur={() => {
              const parsed = validateDisplayName(settingsName);
              if (parsed.ok) {
                writeStoredDisplayName(parsed.name);
                setDisplayName(parsed.name);
              }
            }}
          />
        </label>
        {settingsNameError && (
          <p className="settings-name-error" role="alert">
            {settingsNameError}
          </p>
        )}
        <nav className="devvit-intro-menu" aria-label="Splash menu">
          <button
            type="button"
            className="kit-btn kit-btn--gold devvit-screen-primary"
            disabled={initLoading || !validateDisplayName(settingsName.trim()).ok}
            onClick={enterGame}
          >
            Enter the circle
          </button>
          <button type="button" className="kit-btn" onClick={openSettings}>
            Audio &amp; name
          </button>
        </nav>
      </div>

      <dialog
        ref={dialogRef}
        className="settings-dialog pixel-text"
        aria-labelledby="splash-settings-title"
        onCancel={closeSettings}
      >
        <form className="settings-form" onSubmit={saveSettings}>
          <h2 id="splash-settings-title">Settings</h2>
          <label className="settings-audio-row">
            <input
              type="checkbox"
              checked={audioMuted}
              onChange={(e) => {
                const next = e.target.checked;
                setAudioMuted(next);
                setAudioMutedState(next);
              }}
            />
            Mute menu &amp; chat sounds
          </label>
          <label className="settings-name-row">
            Display name
            <input
              className="display-name"
              type="text"
              maxLength={20}
              autoComplete="nickname"
              spellCheck={false}
              value={settingsName}
              onChange={(e) => setSettingsName(e.target.value)}
            />
          </label>
          {settingsNameError && (
            <p className="settings-name-error" role="alert">
              {settingsNameError}
            </p>
          )}
          <div className="settings-actions">
            <button type="button" className="kit-btn kit-btn--compact" onClick={closeSettings}>
              Close
            </button>
            <button type="submit" className="kit-btn kit-btn--compact kit-btn--gold">
              Save
            </button>
          </div>
        </form>
      </dialog>

      <p className="intro-version-code" aria-label="Game version">
        v{CLIENT_VERSION}
      </p>
    </div>
  );
}

const shell = document.getElementById("app-mount");
if (shell) {
  try {
    mountShell(shell, <Splash />);
    playtestDebug("react.mount.ok", { target: "app-mount" });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Could not start splash";
    playtestDebug("react.mount.failed", { message: msg });
    shell.innerHTML = `<p style="color:#ffb0b0;font-family:ui-monospace,monospace;padding:1rem">${msg}</p>`;
  }
} else {
  playtestDebug("react.mount.failed", { message: "missing #app-mount" });
}