import "./witch-hunt.css";

import {
  installPlaytestDebug,
  playtestDebug,
  playtestDebugError,
} from "./debug-playtest.js";
import { CLIENT_VERSION, validateDisplayName } from "@witch-hunt/shared";
import { context, requestExpandedMode } from "@devvit/web/client";
import { useEffect, useState } from "react";
import { DevvitSettingsDialog } from "./components/DevvitSettingsDialog.js";
import { mountShell } from "./mount-shell.js";
import { displayNameErrorHint } from "./display-name-hint.js";
import {
  readStoredDisplayName,
  resolveSplashDisplayName,
} from "./display-name-storage.js";
import { playMenuClick } from "./match-audio.js";
import type { InitResponse } from "../shared/api.js";

const DEFAULT_FEEDBACK_URL =
  "https://github.com/n0social/Witch_Hunt_Game/issues/new/choose";

installPlaytestDebug("splash");

function Splash() {
  useEffect(() => {
    document.getElementById("boot-fallback")?.remove();
  }, []);

  const redditUser = context?.username ?? "pilgrim";
  const [initLoading, setInitLoading] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState(() => readStoredDisplayName() ?? "");
  const [nameError, setNameError] = useState<string | null>(null);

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
        setInitError(null);
      } catch (e) {
        if (cancelled) return;
        const message = e instanceof Error ? e.message : "Could not load profile";
        playtestDebug("api.init.failed", { message });
        setInitError(message);
        if (!readStoredDisplayName()) {
          const fallback = validateDisplayName(redditUser);
          if (fallback.ok) setDisplayName(fallback.name);
        }
      } finally {
        if (!cancelled) setInitLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [redditUser]);

  const enterGame = (ev: React.MouseEvent<HTMLButtonElement>) => {
    playMenuClick();
    const parsed = validateDisplayName(displayName.trim());
    if (!parsed.ok) {
      setNameError(displayNameErrorHint(parsed.code));
      return;
    }
    setNameError(null);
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

  const nameOk = validateDisplayName(displayName.trim()).ok;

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
          {nameOk ? (
            <>
              Playing as <strong>{displayName}</strong>
            </>
          ) : (
            <>Set a display name in Settings</>
          )}
        </p>
        {nameError && (
          <p className="settings-name-error" role="alert">
            {nameError}
          </p>
        )}
        <nav className="devvit-intro-menu" aria-label="Splash menu">
          <button
            type="button"
            className="kit-btn kit-btn--gold devvit-screen-primary"
            disabled={initLoading || !nameOk}
            onClick={enterGame}
          >
            Enter the circle
          </button>
          <DevvitSettingsDialog displayName={displayName} onDisplayNameChange={setDisplayName} />
        </nav>
      </div>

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