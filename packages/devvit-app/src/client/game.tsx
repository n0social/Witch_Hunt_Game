import "./witch-hunt.css";

import { CLIENT_VERSION } from "@witch-hunt/shared";
import { renderApp } from "./bootstrap-dom.js";
import { useWitchHuntSession } from "./hooks/useWitchHuntSession.js";

function Game() {
  const { loading, error, init, match, displayName, joined, setDisplayName, join } =
    useWitchHuntSession();

  return (
    <div className="shell pixel-text">
      <div className="plaque">
        <h1 className="title">WITCH HUNT</h1>
      </div>
      {loading && !init && <p className="muted">Summoning the circle…</p>}
      {error && <p className="muted">{error}</p>}
      {init && (
        <>
          <p className="seats">
            Seats {match?.seatsFilled ?? init.seatsFilled} / {init.seatsMax}
            {init.subredditName ? ` · r/${init.subredditName}` : null}
          </p>
          {!joined ? (
            <>
              <label className="muted">
                Display name
                <br />
                <input
                  className="display-name"
                  value={displayName}
                  maxLength={20}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </label>
              <button
                type="button"
                className="kit-btn kit-btn--gold"
                disabled={loading}
                onClick={() => void join()}
              >
                Take a seat
              </button>
            </>
          ) : (
            <p className="muted">
              You are in the circle as <strong>{displayName}</strong>. Full match engine +
              @witch-hunt/client mount is the next port step (Devvit transport).
            </p>
          )}
          {match && (
            <p className="muted">
              Phase: {match.phase} · polling /api/match/state every 2s
            </p>
          )}
        </>
      )}
      <p className="intro-version-code" aria-label="Game version">
        v{CLIENT_VERSION}
      </p>
    </div>
  );
}

const shell = document.getElementById("app-mount");
if (shell) {
  renderApp(shell, <Game />);
}