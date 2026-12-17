import type { ReactNode } from "react";
import { validateDisplayName } from "@witch-hunt/shared";
import type { InitResponse } from "../../shared/api.js";
import { playMenuClick } from "../match-audio.js";
import { displayNameErrorHint } from "../display-name-hint.js";

type Props = {
  init: InitResponse;
  displayName: string;
  loading: boolean;
  error: string | null;
  onDisplayNameChange: (value: string) => void;
  onJoin: () => void;
};

export function GameArrivalScreen({
  init,
  displayName,
  loading,
  error,
  onDisplayNameChange,
  onJoin,
}: Props) {
  const parsed = validateDisplayName(displayName.trim());
  const nameHint = !parsed.ok && displayName.trim() ? displayNameErrorHint(parsed.code) : null;

  return (
    <section className="devvit-screen devvit-screen--arrival" aria-label="Join circle">
      <p className="devvit-screen-kicker">This post · {init.seatsFilled} / {init.seatsMax} seats</p>
      <h2 className="devvit-screen-title">Take your seat</h2>
      <p className="muted devvit-screen-lead">
        Pick a display name, then join this circle. In-game board and chat appear after you sit down.
      </p>

      <DevvitPanel>
        <label className="devvit-field">
          <span className="devvit-field-label">Display name</span>
          <input
            className="display-name devvit-field-input"
            value={displayName}
            maxLength={20}
            autoComplete="nickname"
            spellCheck={false}
            onChange={(e) => onDisplayNameChange(e.target.value)}
          />
        </label>
        {nameHint && (
          <p className="settings-name-error" role="alert">
            {nameHint}
          </p>
        )}
        {error && <p className="devvit-screen-error">{error}</p>}
        <button
          type="button"
          className="kit-btn kit-btn--gold devvit-screen-primary"
          disabled={loading || !parsed.ok}
          onClick={() => {
            playMenuClick();
            onJoin();
          }}
        >
          {loading ? "Joining…" : "Take a seat"}
        </button>
      </DevvitPanel>
    </section>
  );
}

function DevvitPanel({ children }: { children: ReactNode }) {
  return <div className="devvit-panel pixel-text">{children}</div>;
}