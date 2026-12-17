import "../src/client/witch-hunt.css";

import { useMemo, useState, type ReactNode } from "react";
import { DevvitSettingsDialog } from "../src/client/components/DevvitSettingsDialog.js";
import { GameArrivalScreen } from "../src/client/screens/GameArrivalScreen.js";
import { GameLobbyScreen } from "../src/client/screens/GameLobbyScreen.js";
import { GameMatchScreen } from "../src/client/screens/GameMatchScreen.js";
import { mountShell } from "../src/client/mount-shell.js";
import {
  LAB_CLIENT_VERSION,
  LAB_DISPLAY_NAME,
  LAB_INIT,
  LAB_LOBBY_PUBLIC,
  LAB_MATCH_PUBLIC,
  LAB_PRIVATE,
} from "./ui-lab-fixtures.js";

type LabPage = "splash" | "arrival" | "lobby" | "match";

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
  const [page, setPage] = useState<LabPage>("lobby");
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
        privateState={LAB_PRIVATE}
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
  } else {
    screen = (
      <GameMatchScreen
        match={LAB_MATCH_PUBLIC}
        privateState={LAB_PRIVATE}
        displayName={displayName}
        seatsMax={8}
        abilityArmed={false}
        countdownText="Discussion · 1:32"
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
    );
  }

  return (
    <div className="devvit-ui-lab">
      <header className="devvit-ui-lab-chrome">
        <h1 className="devvit-ui-lab-title">Devvit UI lab</h1>
        <p className="devvit-ui-lab-lead">
          Edit <code>witch-hunt.css</code> and <code>screens/*.tsx</code> — saves hot-reload here. No Reddit or
          match engine required.
        </p>
        <nav className="devvit-ui-lab-nav" aria-label="Preview page">
          {(
            [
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
      <div className="devvit-ui-lab-frame" aria-label="Reddit WebView width">
        <div className="shell pixel-text devvit-game-shell">{screen}</div>
      </div>
    </div>
  );
}

const mount = document.getElementById("app-mount");
if (mount) {
  mountShell(mount, <UiLabApp />);
}