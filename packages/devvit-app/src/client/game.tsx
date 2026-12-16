import "./witch-hunt.css";

import { CLIENT_VERSION } from "@witch-hunt/shared";
import { renderApp } from "./bootstrap-dom.js";
import { SeatRing } from "./SeatRing.js";
import { useWitchHuntSession } from "./hooks/useWitchHuntSession.js";

function cantorTailPreview(publicState: NonNullable<ReturnType<typeof useWitchHuntSession>["match"]>) {
  const lines = publicState.cantorLog;
  if (!lines.length) return null;
  return lines.slice(-4);
}

function Game() {
  const {
    loading,
    error,
    init,
    match,
    displayName,
    joined,
    setDisplayName,
    join,
    ready,
  } = useWitchHuntSession();

  const seatsMax = init?.seatsMax ?? match?.lobby.required ?? 8;
  const seatsFilled = match?.lobby.fillCount ?? init?.seatsFilled ?? 0;
  const lobbyReady = match?.phase === "lobby";
  const readyCount = match?.lobby.readyCount ?? 0;
  const cantorLines = match ? cantorTailPreview(match) : null;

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
            Seats {seatsFilled} / {seatsMax}
            {init.subredditName ? ` · r/${init.subredditName}` : null}
          </p>
          {match && (
            <SeatRing
              seats={match.seats}
              seatsMax={seatsMax}
              selfName={joined ? displayName : null}
            />
          )}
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
            <>
              <p className="muted">
                You are in the circle as <strong>{displayName}</strong>.
              </p>
              {lobbyReady && (
                <button
                  type="button"
                  className="kit-btn kit-btn--gold"
                  disabled={loading}
                  onClick={() => void ready()}
                >
                  Ready ({readyCount}/{seatsMax})
                </button>
              )}
            </>
          )}
          {match && (
            <p className="muted">
              Phase: <strong>{match.phase}</strong>
              {match.day.subphase ? ` · ${match.day.subphase}` : null}
            </p>
          )}
          {cantorLines && cantorLines.length > 0 && (
            <ul className="devvit-cantor-tail muted">
              {cantorLines.map((line, i) => (
                <li key={`${i}-${line.slice(0, 12)}`}>{line}</li>
              ))}
            </ul>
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