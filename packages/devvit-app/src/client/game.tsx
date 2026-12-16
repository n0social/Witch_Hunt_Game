import "./witch-hunt.css";

import { CLIENT_VERSION } from "@witch-hunt/shared";
import { renderApp } from "./bootstrap-dom.js";
import { useState } from "react";
import type { SeatRingMode } from "./SeatRing.js";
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
    privateState,
    displayName,
    joined,
    setDisplayName,
    join,
    ready,
    sendClientMessage,
    sendChat,
    leaveMatch,
    chatLines,
  } = useWitchHuntSession();

  const [chatDraft, setChatDraft] = useState("");
  const [nameDraft, setNameDraft] = useState("");

  const nameDraftDirty = joined && nameDraft !== "" && nameDraft !== displayName;

  const seatsMax = init?.seatsMax ?? match?.lobby.required ?? 8;
  const seatsFilled = match?.lobby.fillCount ?? init?.seatsFilled ?? 0;
  const lobbyReady = match?.phase === "lobby";
  const readyCount = match?.lobby.readyCount ?? 0;
  const cantorLines = match ? cantorTailPreview(match) : null;

  let ringMode: SeatRingMode = "view";
  let legalTargets: number[] = [];
  let chosenTarget: number | null = null;
  let actionHint: string | null = null;

  if (privateState?.voteAbility) {
    const cv = privateState.voteAbility.circleVote;
    if (cv.active && !cv.locked) {
      ringMode = "circle_vote";
      legalTargets = cv.legalTargets;
      chosenTarget = cv.myTarget;
      actionHint = "Tap a portrait to cast your circle vote.";
    } else if (privateState.villageHag.canCastOut) {
      ringMode = "hag_cast";
      legalTargets = privateState.villageHag.legalTargets;
      chosenTarget = privateState.villageHag.myCastTarget;
      actionHint = "Village Hag — choose who to cast out (or Pass).";
    } else if (privateState.witchHunter.canTakeShot) {
      ringMode = "witch_hunter";
      legalTargets = match
        ? match.seats
            .filter((s) => s.alive && s.seatIndex !== privateState.seatIndex)
            .map((s) => s.seatIndex)
        : [];
      actionHint = "Witchfinder — take your shot.";
    } else if (
      privateState.night.stepId &&
      privateState.night.legalTargets.length > 0 &&
      !privateState.night.covenKillVoteLocked
    ) {
      ringMode = "night_target";
      legalTargets = privateState.night.legalTargets;
      chosenTarget = privateState.night.myCovenKillTarget;
      actionHint = "Night action — choose a target.";
    }
  }

  const handleSeatSelect = (seatIndex: number) => {
    if (ringMode === "circle_vote") {
      void sendClientMessage({ type: "day_vote", targetSeatIndex: seatIndex });
    } else if (ringMode === "hag_cast") {
      void sendClientMessage({ type: "hag_cast_out", targetSeatIndex: seatIndex });
    } else if (ringMode === "witch_hunter") {
      void sendClientMessage({ type: "witch_hunter_vote", targetSeatIndex: seatIndex });
    } else if (ringMode === "night_target" && privateState?.night.stepId) {
      void sendClientMessage({
        type: "night_action",
        stepId: privateState.night.stepId,
        action: { kind: "target", seatIndex },
      });
    }
  };

  const handlePass = () => {
    if (ringMode === "hag_cast") {
      void sendClientMessage({ type: "hag_cast_out", targetSeatIndex: null });
      return;
    }
    if (ringMode === "night_target" && privateState?.night.stepId && privateState.night.canPass) {
      void sendClientMessage({
        type: "night_action",
        stepId: privateState.night.stepId,
        action: { kind: "pass" },
      });
    }
  };

  const showPass =
    ringMode === "hag_cast" ||
    (ringMode === "night_target" && privateState?.night.canPass);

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
            <>
              {actionHint && <p className="muted">{actionHint}</p>}
              <SeatRing
                seats={match.seats}
                seatsMax={seatsMax}
                selfName={joined ? displayName : null}
                selfSeatIndex={privateState?.seatIndex ?? null}
                mode={ringMode}
                legalTargets={legalTargets}
                chosenTarget={chosenTarget}
                onSelectSeat={joined && ringMode !== "view" ? handleSeatSelect : undefined}
              />
              {showPass && (
                <button type="button" className="kit-btn" onClick={handlePass}>
                  Pass
                </button>
              )}
              {privateState?.voteAbility?.ability.available && (
                <button
                  type="button"
                  className="kit-btn kit-btn--gold"
                  onClick={() => void sendClientMessage({ type: "ability_arm" })}
                >
                  {privateState.voteAbility.ability.label}
                </button>
              )}
            </>
          )}
          {joined && (
            <div className="devvit-chat">
              <ul className="devvit-chat-log muted" aria-live="polite">
                {chatLines.map((line) => (
                  <li key={`${line.atMs}-${line.senderName}`}>
                    <strong>{line.senderName}</strong>: {line.text}
                  </li>
                ))}
              </ul>
              <form
                className="devvit-chat-compose"
                onSubmit={(e) => {
                  e.preventDefault();
                  const text = chatDraft.trim();
                  if (!text) return;
                  setChatDraft("");
                  void sendChat(text);
                }}
              >
                <input
                  className="display-name devvit-chat-input"
                  value={chatDraft}
                  maxLength={240}
                  placeholder="Whisper to the circle…"
                  onChange={(e) => setChatDraft(e.target.value)}
                />
                <button type="submit" className="kit-btn">
                  Send
                </button>
              </form>
              <button
                type="button"
                className="kit-btn devvit-leave-btn"
                onClick={() => void leaveMatch()}
              >
                Leave circle
              </button>
            </div>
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
              <label className="muted">
                Your name in the circle
                <br />
                <input
                  className="display-name"
                  value={nameDraft || displayName}
                  maxLength={20}
                  disabled={!lobbyReady}
                  title={lobbyReady ? undefined : "Names lock when the match deals"}
                  onChange={(e) => setNameDraft(e.target.value)}
                />
              </label>
              {lobbyReady && nameDraftDirty && (
                <button
                  type="button"
                  className="kit-btn"
                  onClick={() => {
                    const next = (nameDraft || displayName).trim();
                    void sendClientMessage({ type: "profile_update", displayName: next }).then(
                      (res) => {
                        if (res.ok) setNameDraft("");
                      }
                    );
                  }}
                >
                  Save name
                </button>
              )}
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