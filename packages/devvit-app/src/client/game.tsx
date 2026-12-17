import "./witch-hunt.css";

import {
  CLIENT_VERSION,
  displaySeatIndex,
  teenSpriteKey,
  validateDisplayName,
} from "@witch-hunt/shared";
import { useEffect, useRef, useState } from "react";
import {
  installPlaytestDebug,
  playtestDebug,
  playtestDebugWarn,
  playtestProbeImage,
} from "./debug-playtest.js";
import { mountShell } from "./mount-shell.js";
import { useGlobalChat } from "./hooks/useGlobalChat.js";
import { useAbilityArm } from "./hooks/useAbilityArm.js";
import { usePhaseCountdown } from "./hooks/usePhaseCountdown.js";
import { useWitchHuntSession } from "./hooks/useWitchHuntSession.js";
import { isAudioMuted, setAudioMuted } from "./match-audio.js";
import { GameArrivalScreen } from "./screens/GameArrivalScreen.js";
import { GameLobbyScreen } from "./screens/GameLobbyScreen.js";
import { GameMatchScreen } from "./screens/GameMatchScreen.js";

installPlaytestDebug("game");

type Flow = "loading" | "arrival" | "lobby" | "match";

function flowFromSession(
  loading: boolean,
  init: unknown,
  joined: boolean,
  match: { phase: string } | null,
  privateState: unknown
): Flow {
  if (loading && !init) return "loading";
  if (!init) return "loading";
  if (!joined) return "arrival";
  if (match && privateState && match.phase !== "lobby") return "match";
  if (joined && match && privateState) return "lobby";
  return "arrival";
}

function Game() {
  const session = useWitchHuntSession();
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
  } = session;

  const [chatDraft, setChatDraft] = useState("");
  const [globalDraft, setGlobalDraft] = useState("");
  const [muted, setMuted] = useState(isAudioMuted);

  const globalChatEnabled = Boolean(init?.globalChatAvailable);
  const globalChat = useGlobalChat(globalChatEnabled, displayName);
  const canGlobalChat = validateDisplayName(displayName.trim()).ok;

  const seatsMax = init?.seatsMax ?? match?.lobby.required ?? 8;
  const readyCount = match?.lobby.readyCount ?? 0;

  const { abilityArmed, toggleArm, disarm } = useAbilityArm(match, privateState ?? null);
  const countdown = usePhaseCountdown(match);

  const flow = flowFromSession(loading, init, joined, match, privateState);
  const prevFlow = useRef<Flow | null>(null);
  const prevPhase = useRef<string | null>(null);

  useEffect(() => {
    if (prevFlow.current !== flow) {
      playtestDebug("flow.screen", {
        from: prevFlow.current,
        to: flow,
        joined,
        phase: match?.phase ?? null,
      });
      prevFlow.current = flow;
    }
  }, [flow, joined, match?.phase]);

  useEffect(() => {
    const phase = match?.phase ?? null;
    if (phase && phase !== prevPhase.current) {
      playtestDebug("match.phase", {
        phase,
        round: match?.round,
        winner: match?.winner ?? null,
        daySubphase: match?.day.subphase,
        voteDayNumber: match?.voteDayNumber,
      });
      if (match?.winner) {
        playtestDebug("match.win", {
          winner: match.winner,
          cantorTail: match.cantorLog.slice(-2),
        });
      }
      prevPhase.current = phase;
    }
  }, [match]);

  useEffect(() => {
    if (flow !== "lobby" || !match || privateState?.seatIndex == null) return;
    const seat = match.seats.find((s) => s.seatIndex === privateState.seatIndex);
    if (!seat?.teenId) {
      playtestDebugWarn("sprite.lobby.no_teen", {
        displayName,
        seatIndex: privateState.seatIndex,
        seatCount: match.seats.length,
      });
      return;
    }
    const probeUrl = `./${teenSpriteKey(seat.teenId, displaySeatIndex(seat.seatIndex))}`;
    void playtestProbeImage(probeUrl);
  }, [flow, match, displayName, privateState?.seatIndex]);

  return (
    <div className="shell pixel-text devvit-match-shell devvit-game-layout">
      <header className="devvit-flow-header">
        <div className="plaque devvit-flow-plaque">
          <h1 className="title">WITCH HUNT ONLINE</h1>
        </div>
        <button
          type="button"
          className="kit-btn kit-btn--compact devvit-mute-btn"
          aria-pressed={muted}
          title={muted ? "Unmute sounds" : "Mute sounds"}
          onClick={() => {
            const next = !muted;
            setAudioMuted(next);
            setMuted(next);
          }}
        >
          {muted ? "Sound off" : "Sound on"}
        </button>
      </header>

      {flow === "loading" && <p className="muted devvit-flow-loading">Summoning the circle…</p>}

      {flow === "arrival" && init && (
        <GameArrivalScreen
          init={init}
          displayName={displayName}
          loading={loading}
          error={error}
          onDisplayNameChange={setDisplayName}
          onJoin={() => void join()}
        />
      )}

      {flow === "lobby" && init && match && privateState && (
        <GameLobbyScreen
          init={init}
          match={match}
          privateState={privateState}
          displayName={displayName}
          seatsMax={seatsMax}
          readyCount={readyCount}
          loading={loading}
          globalChatEnabled={globalChatEnabled}
          globalChat={{
            lines: globalChat.lines,
            draft: globalDraft,
            error: globalChat.error,
            sending: globalChat.sending,
            onDraftChange: setGlobalDraft,
            onSend: () => {
              const text = globalDraft.trim();
              if (!text) return;
              void globalChat.send(text).then((ok) => {
                if (ok) setGlobalDraft("");
              });
            },
            canChat: canGlobalChat,
          }}
          onReady={() => void ready()}
          onLeave={() => void leaveMatch()}
        />
      )}

      {flow === "match" && match && privateState && (
        <GameMatchScreen
          match={match}
          privateState={privateState}
          displayName={displayName}
          seatsMax={seatsMax}
          abilityArmed={abilityArmed}
          countdownText={countdown.visible ? countdown.text : null}
          chatLines={chatLines}
          chatDraft={chatDraft}
          onChatDraftChange={setChatDraft}
          onSendChat={(text) => void sendChat(text)}
          onLeave={() => void leaveMatch()}
          onToggleAbilityArm={toggleArm}
          onDisarmAbility={disarm}
          sendClientMessage={sendClientMessage}
        />
      )}

      <p className="intro-version-code" aria-label="Game version">
        v{CLIENT_VERSION}
      </p>
    </div>
  );
}

const shell = document.getElementById("app-mount");
if (shell) {
  try {
    mountShell(shell, <Game />);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Could not start game";
    shell.innerHTML = `<p style="color:#ffb0b0;font-family:ui-monospace,monospace;padding:1rem">${msg}</p>`;
  }
}