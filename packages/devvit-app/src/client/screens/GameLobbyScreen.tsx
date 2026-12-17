import type { PrivateEnvelope, PublicEnvelope } from "@witch-hunt/shared";
import type { InitResponse } from "../../shared/api.js";
import { SeatRing } from "../SeatRing.js";
import { GlobalChatPanel } from "../components/GlobalChatPanel.js";
import { playMenuClick } from "../match-audio.js";

type GlobalChatSlice = {
  lines: import("@witch-hunt/shared").ChatLineMessage[];
  draft: string;
  error: string | null;
  sending: boolean;
  onDraftChange: (v: string) => void;
  onSend: () => void;
  canChat: boolean;
};

type Props = {
  init: InitResponse;
  match: PublicEnvelope;
  privateState: PrivateEnvelope;
  displayName: string;
  seatsMax: number;
  readyCount: number;
  loading: boolean;
  globalChatEnabled: boolean;
  globalChat: GlobalChatSlice;
  onReady: () => void;
  onLeave: () => void;
};

export function GameLobbyScreen({
  init,
  match,
  privateState,
  displayName,
  seatsMax,
  readyCount,
  loading,
  globalChatEnabled,
  globalChat,
  onReady,
  onLeave,
}: Props) {
  return (
    <section className="devvit-screen devvit-screen--lobby" aria-label="Circle">
      <p className="devvit-screen-kicker">
        This circle · {match.lobby.fillCount} / {seatsMax} seated · {readyCount} ready
      </p>
      <h2 className="devvit-screen-title">Pick your seat</h2>
      <p className="muted devvit-screen-lead">
        You are <strong className="devvit-accent-name">{displayName}</strong>. Tap{" "}
        <strong>Ready</strong> to fill empty seats with travelers and start the match (playtest).
      </p>

      <SeatRing
        seats={match.seats}
        selfName={displayName}
        selfSeatIndex={privateState.seatIndex}
        seatsMax={seatsMax}
        publicState={match}
        privateState={privateState}
        abilityArmed={false}
      />

      <div className="devvit-lobby-actions">
        <button
          type="button"
          className="kit-btn kit-btn--gold devvit-screen-primary"
          disabled={loading}
          onClick={() => {
            playMenuClick();
            onReady();
          }}
        >
          Ready
        </button>
        <button type="button" className="kit-btn kit-btn--compact" onClick={() => {
          playMenuClick();
          onLeave();
        }}>
          Leave seat
        </button>
      </div>

      {globalChatEnabled && globalChat.error && (
        <p className="muted devvit-global-chat-bridge-hint">{globalChat.error}</p>
      )}
      {globalChatEnabled && !globalChat.error && (
        <details className="devvit-optional-block">
          <summary className="devvit-optional-summary">Global chat</summary>
          <GlobalChatPanel
            lines={globalChat.lines}
            draft={globalChat.draft}
            error={globalChat.error}
            disabled={!globalChat.canChat || globalChat.sending}
            onDraftChange={globalChat.onDraftChange}
            onSend={globalChat.onSend}
          />
        </details>
      )}

      {init.subredditName && <p className="muted devvit-screen-foot">r/{init.subredditName}</p>}
    </section>
  );
}