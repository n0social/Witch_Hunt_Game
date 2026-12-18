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
  onJoin: () => void;
};

export function GameArrivalScreen({
  init,
  displayName,
  loading,
  error,
  onJoin,
}: Props) {
  const parsed = validateDisplayName(displayName.trim());
  const nameHint = !parsed.ok && displayName.trim() ? displayNameErrorHint(parsed.code) : null;

  return (
    <section className="devvit-screen devvit-screen--arrival" aria-label="Join circle">
      <p className="devvit-screen-kicker">This post · {init.seatsFilled} / {init.seatsMax} seats</p>
      <h2 className="devvit-screen-title">Take a seat</h2>
      <p className="muted devvit-screen-lead">
        Playing as <strong>{displayName}</strong>. Change your name in Settings, then take a seat in
        this post&apos;s circle (not the website lobby list).
      </p>

      <DevvitPanel>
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