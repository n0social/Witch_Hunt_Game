import "../src/client/witch-hunt.css";

import { useMemo, useState, type ReactNode } from "react";
import { DevvitSettingsDialog } from "../src/client/components/DevvitSettingsDialog.js";
import { GameArrivalScreen } from "../src/client/screens/GameArrivalScreen.js";
import { GameLobbyScreen } from "../src/client/screens/GameLobbyScreen.js";
import { GameMatchScreen } from "../src/client/screens/GameMatchScreen.js";
import { mountShell } from "../src/client/mount-shell.js";
import { LadderTeaserScreen } from "./LadderTeaserScreen.js";
import {
  LAB_CLIENT_VERSION,
  LAB_DISPLAY_NAME,
  LAB_INIT,
  LAB_LOBBY_PUBLIC,
  LAB_PRIVATE_DISCUSSION,
  labMatchFixture,
  type LabMatchPhase,
} from "./ui-lab-fixtures.js";

type LabPage = "splash" | "arrival" | "lobby" | "match" | "ladder";

const noop = () => {};
const noopSend = async () => ({ ok: true as const });

function SplashLab({ displayName }: { displayName: string }) {
  return (
    <div className="shell pixel-text devvit-splash-shell">
      <p className="devvit-ui-lab-badge">UI lab — splash</p>
      <div className="plaque">
        <h1 className="title">WITCH HUNT ONLINE</h1>
      </div>
      <p className="muted devvit-splash-lead">Eight pilgrims. One circle. Tap below to open the board.</p>
      <div className="devvit-panel devvit-splash-panel pixel-text">
        <p className="muted devvit-splash-signed">
          Playing as <strong>{displayName}</strong>
        </p>
        <nav className="devvit-intro-menu" aria-label="Splash menu">
          <button type="button" className="kit-btn kit-btn--gold devvit-screen-primary">
            Enter the circle
          </button>
          <DevvitSettingsDialog displayName={displayName} onDisplayNameChange={noop} />
        </nav>
      </div>
      <p className="intro-version-code" aria-label="Game version">
        v{LAB_CLIENT_VERSION}
      </p>
    </div>
  );
}

function UiLabApp() {
  const [page, setPage] = useState<LabPage>("ladder");
  const [matchPhase, setMatchPhase] = useState<LabMatchPhase>("vote");
  const [frameWidth, setFrameWidth] = useState(390);
  const [displayName, setDisplayName] = useState(LAB_DISPLAY_NAME);
  const [chatDraft, setChatDraft] = useState("");

  const globalChat = useMemo(
    () => ({
      lines: [],
      draft: "",
      error: "Global chat preview (bridge off in lab).",
      sending: false,
      onDraftChange: noop,
      onSend: noop,
      canChat: false,
    }),
    []
  );

  const matchBundle = labMatchFixture(matchPhase);

  let screen: ReactNode;
  if (page === "splash") {
    screen = <SplashLab displayName={displayName} />;
  } else if (page === "arrival") {
    screen = (
      <GameArrivalScreen
        init={LAB_INIT}
        displayName={displayName}
        loading={false}
        error={null}
        onJoin={noop}
      />
    );
  } else if (page === "lobby") {
    screen = (
      <GameLobbyScreen
        init={LAB_INIT}
        match={LAB_LOBBY_PUBLIC}
        privateState={LAB_PRIVATE_DISCUSSION}
        displayName={displayName}
        seatsMax={8}
        readyCount={3}
        loading={false}
        globalChatEnabled
        globalChat={globalChat}
        onReady={noop}
        onLeave={noop}
      />
    );
  } else if (page === "ladder") {
    screen = <LadderTeaserScreen displayName={displayName} />;
  } else {
    screen = (
      <>
        {matchPhase === "discussion" && (
          <p className="devvit-ui-lab-note muted pixel-text">
            Devvit hides the seat ring during day discussion (<code>voteAbility.panelVisible</code>). Web client keeps
            the canvas visible — ladder mode may not need parity here.
          </p>
        )}
        <GameMatchScreen
          match={matchBundle.match}
          privateState={matchBundle.privateState}
          displayName={displayName}
          seatsMax={8}
          abilityArmed={matchPhase === "vote"}
          countdownText={matchBundle.countdownText}
          chatLines={[
            {
              type: "chat_line",
              channel: "match",
              atMs: Date.now(),
              senderName: "Ada",
              text: "Who felt the draft at midnight?",
            },
          ]}
          chatDraft={chatDraft}
          onChatDraftChange={setChatDraft}
          onSendChat={noop}
          onLeave={noop}
          onToggleAbilityArm={noop}
          onDisarmAbility={noop}
          sendClientMessage={noopSend}
        />
      </>
    );
  }

  return (
    <div className="devvit-ui-lab">
      <header className="devvit-ui-lab-chrome">
        <h1 className="devvit-ui-lab-title">Devvit UI lab</h1>
        <p className="devvit-ui-lab-lead">
          Compose post-sized layouts at Devvit width. Product direction:{" "}
          <strong>ladder → full game on the web</strong> (see <code>LADDER_CLIENT.md</code>). Edit{" "}
          <code>witch-hunt.css</code> and <code>screens/*.tsx</code>; hot-reload locally or redeploy{" "}
          <code>/devvit-ui-lab/</code> only.
        </p>
        <nav className="devvit-ui-lab-nav" aria-label="Preview page">
          {(
            [
              ["ladder", "Ladder (draft)"],
              ["splash", "Splash"],
              ["arrival", "Arrival"],
              ["lobby", "Pick seat"],
              ["match", "In match"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`kit-btn kit-btn--compact${page === id ? " devvit-ui-lab-nav--active" : ""}`}
              onClick={() => setPage(id)}
            >
              {label}
            </button>
          ))}
        </nav>
        {page === "match" && (
          <nav className="devvit-ui-lab-nav devvit-ui-lab-nav--sub" aria-label="Match phase">
            {(
              [
                ["discussion", "Discussion"],
                ["vote", "Vote (ring)"],
                ["night", "Night"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`kit-btn kit-btn--compact${matchPhase === id ? " devvit-ui-lab-nav--active" : ""}`}
                onClick={() => setMatchPhase(id)}
              >
                {label}
              </button>
            ))}
          </nav>
        )}
        <label className="devvit-ui-lab-name">
          Frame width ({frameWidth}px) — Devvit embed
          <input
            type="range"
            min={320}
            max={480}
            step={10}
            value={frameWidth}
            onChange={(e) => setFrameWidth(Number(e.target.value))}
          />
        </label>
        <label className="devvit-ui-lab-name">
          Preview name{" "}
          <input
            className="devvit-field-input"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            spellCheck={false}
          />
        </label>
      </header>
      <div
        className="devvit-ui-lab-frame"
        style={{ maxWidth: frameWidth }}
        aria-label="Reddit WebView width"
      >
        <div className="shell pixel-text devvit-game-shell">{screen}</div>
      </div>
    </div>
  );
}

const mount = document.getElementById("app-mount");
if (mount) {
  mountShell(mount, <UiLabApp />);
}