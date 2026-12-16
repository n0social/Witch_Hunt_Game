import type {
  ChatChannel,
  ChatLineMessage,
  PrivateEnvelope,
  PublicEnvelope,
  ServerMessage,
  TeenId,
} from "@witch-hunt/shared";
import {
  isLobbyMusicMuted,
  setLobbyMusicMuted,
  syncLobbyMusicForShell,
  unlockLobbyMusic,
} from "./lobby-music.js";
import { installShellButtonClickSounds } from "./menu-sfx.js";
import {
  DISPLAY_NAME_MAX,
  type Faction,
  ROLE_DISPLAY,
  type RoleId,
  TEEN_DISPLAY_NAMES,
  stageBackgroundCoverRect,
  displaySeatIndex,
  stageSeatPixel,
  teenPortraitKey,
  teenSpriteKey,
  teenSilhouetteKey,
  validateDisplayName,
  validateChatText,
  type DisplayNameErrorCode,
} from "@witch-hunt/shared";

const params = new URLSearchParams(location.search);
const embedDev = params.get("embed") === "dev";
const devMode = params.get("dev") === "1";
const legacyMatchId = params.get("matchId");
const stored = loadLobbySession();

const lobbyId =
  params.get("lobbyId") ?? stored?.lobbyId ?? legacyMatchId ?? null;
const playerToken = params.get("playerToken") ?? stored?.playerToken ?? null;
const PLAYER_ID_STORAGE_KEY = "playerId";
const DISPLAY_NAME_STORAGE_KEY = "displayName";
const LEGACY_DISPLAY_NAME_KEY = "wh_display_name";

function ensureStoredPlayerId(): string {
  const fromQuery = params.get("playerId")?.trim();
  if (fromQuery) {
    try {
      sessionStorage.setItem(PLAYER_ID_STORAGE_KEY, fromQuery);
    } catch {
      /* ignore */
    }
    return fromQuery;
  }
  try {
    const existing = sessionStorage.getItem(PLAYER_ID_STORAGE_KEY)?.trim();
    if (existing) return existing;
    if (stored?.playerId?.trim()) {
      sessionStorage.setItem(PLAYER_ID_STORAGE_KEY, stored.playerId);
      return stored.playerId;
    }
    const id = crypto.randomUUID();
    sessionStorage.setItem(PLAYER_ID_STORAGE_KEY, id);
    return id;
  } catch {
    return `dev-${Math.random().toString(36).slice(2, 10)}`;
  }
}

const playerId = ensureStoredPlayerId();

function loadStoredDisplayName(): string | null {
  try {
    const keys = [DISPLAY_NAME_STORAGE_KEY, LEGACY_DISPLAY_NAME_KEY];
    for (const key of keys) {
      const v = sessionStorage.getItem(key)?.trim();
      if (!v) continue;
      const p = validateDisplayName(v);
      if (p.ok) return p.name;
    }
    if (stored?.displayName) {
      const p = validateDisplayName(stored.displayName);
      if (p.ok) return p.name;
    }
  } catch {
    /* ignore */
  }
  const fromQuery = params.get("name") ?? params.get("displayName");
  if (fromQuery) {
    const p = validateDisplayName(fromQuery);
    if (p.ok) return p.name;
  }
  return null;
}

function resolveInitialDisplayName(): string | null {
  return loadStoredDisplayName();
}

const displayName = resolveInitialDisplayName();

const apiBase = (import.meta.env.VITE_API_URL as string | undefined) ?? "";

const phaseBannerText = document.getElementById("phase-banner-text")!;
const countdownEl = document.getElementById("countdown")!;
const chatStatusRound = document.getElementById("chat-status-round")!;
const chatStatusRole = document.getElementById("chat-status-role")!;
const readyBtn = document.getElementById("ready-btn") as HTMLButtonElement;
const nightActions = document.getElementById("night-actions")!;
const canvas = document.getElementById("room") as HTMLCanvasElement;
const shellIntro = document.getElementById("shell-intro")!;
const shellOpenBackdrop = document.getElementById("shell-open-backdrop")!;
const shellMatch = document.getElementById("shell-match")!;
const introPlayBtn = document.getElementById("intro-play-btn") as HTMLButtonElement;
const introSettingsBtn = document.getElementById("intro-settings-btn") as HTMLButtonElement;
const introQuitBtn = document.getElementById("intro-quit-btn") as HTMLButtonElement;
const shellName = document.getElementById("shell-name")!;
const nameEntryInput = document.getElementById("name-entry-input") as HTMLInputElement;
const nameEntryError = document.getElementById("name-entry-error")!;
const nameEntryContinueBtn = document.getElementById("name-entry-continue-btn") as HTMLButtonElement;
const settingsDialog = document.getElementById("settings-dialog") as HTMLDialogElement;
const settingsForm = document.getElementById("settings-form") as HTMLFormElement;
const settingsDisplayNameInput = document.getElementById("settings-display-name") as HTMLInputElement;
const settingsNameError = document.getElementById("settings-name-error")!;
const settingsCancelBtn = document.getElementById("settings-cancel-btn") as HTMLButtonElement;
const settingsLobbyMusicMuted = document.getElementById(
  "settings-lobby-music-muted"
) as HTMLInputElement | null;
const matchMenuBtn = document.getElementById("match-menu-btn") as HTMLButtonElement;
const matchMenuDialog = document.getElementById("match-menu-dialog") as HTMLDialogElement;
const matchMenuResumeBtn = document.getElementById("match-menu-resume-btn") as HTMLButtonElement;
const matchMenuLeaveBtn = document.getElementById("match-menu-leave-btn") as HTMLButtonElement;
const matchLeaveDialog = document.getElementById("match-leave-dialog") as HTMLDialogElement;
const matchLeaveCancelBtn = document.getElementById("match-leave-cancel-btn") as HTMLButtonElement;
const matchLeaveConfirmBtn = document.getElementById("match-leave-confirm-btn") as HTMLButtonElement;
const shellLobby = document.getElementById("shell-lobby")!;
const shellChatStack = document.getElementById("shell-chat-stack")!;
const shellChatPanel = document.getElementById("shell-chat-panel")!;
const shellChatToggle = document.getElementById("shell-chat-toggle") as HTMLButtonElement;
const shellChatClose = document.getElementById("shell-chat-close") as HTMLButtonElement;
const shellChatLog = document.getElementById("shell-chat-log")!;
const shellChatInput = document.getElementById("shell-chat-input") as HTMLInputElement;
const shellChatNameHint = document.getElementById("shell-chat-name-hint")!;
const shellChatChannel = document.getElementById("shell-chat-channel")!;
const shellBackBtn = document.getElementById("shell-back-btn") as HTMLButtonElement;
const introPortraitFill = document.getElementById("intro-portrait-fill")!;
const matchChatStack = document.getElementById("match-chat-stack")!;
const matchChatToggle = document.getElementById("match-chat-toggle") as HTMLButtonElement;
const matchChatLog = document.getElementById("match-chat-log")!;
const matchLiveChatPane = document.getElementById("match-live-chat-pane")!;
const matchGraveyardPane = document.getElementById("match-graveyard-pane")!;
const matchGraveyardLog = document.getElementById("match-graveyard-log")!;
const matchChatInput = document.getElementById("match-chat-input") as HTMLInputElement;
const matchChatChannel = document.getElementById("match-chat-channel")!;
const matchChatStatus = document.getElementById("match-chat-status")!;
const voteRail = document.getElementById("vote-rail")!;
const hagCastRail = document.getElementById("hag-cast-rail")!;
const hagCastGrid = document.getElementById("hag-cast-grid")!;
const hagCastPassBtn = document.getElementById("hag-cast-pass-btn") as HTMLButtonElement;
const hagCastStatus = document.getElementById("hag-cast-status")!;
const witchHunterRail = document.getElementById("witch-hunter-rail")!;
const witchHunterGrid = document.getElementById("witch-hunter-grid")!;
const witchHunterStatus = document.getElementById("witch-hunter-status")!;

const lobbyList = document.getElementById("lobby-list")!;
const lobbyListMsg = document.getElementById("lobby-list-msg")!;
const lobbyPlayBtn = document.getElementById("lobby-play-btn") as HTMLButtonElement;
const lobbyCancelBtn = document.getElementById("lobby-cancel-btn") as HTMLButtonElement;
const lobbyCreateBtn = document.getElementById("lobby-create-btn") as HTMLButtonElement;
const lobbyWaitingPanel = document.getElementById("lobby-waiting-panel")!;
const lobbyWaitingCount = document.getElementById("lobby-waiting-count")!;
const matchStage = document.querySelector(".match-stage") as HTMLElement;

const voteSeatGrid = document.getElementById("vote-seat-grid")!;
const voteProgress = document.getElementById("vote-progress")!;
const voteProgressCount = document.getElementById("vote-progress-count")!;
const voteProgressTotal = document.getElementById("vote-progress-total")!;
const voteStatus = document.getElementById("vote-status")!;
const voteTallyPanel = document.getElementById("vote-tally")!;
const voteTallyList = document.getElementById("vote-tally-list")!;

let publicState: PublicEnvelope | null = null;
let privateState: PrivateEnvelope | null = null;
let socket: WebSocket | undefined;
let universalChatSocket: WebSocket | undefined;
let chatChannel: ChatChannel = "universal";
let activeLobbyId = lobbyId;
let activePlayerToken = playerToken;
let activePlayerId = playerId;
let activeDisplayName = displayName ?? "";
let matchPlayerWasAlive = true;

let countdownTimer: ReturnType<typeof setInterval> | null = null;
let lastCantorLen = 0;
let lastPlayerJournalLen = 0;
let matchEndReturnTimer: ReturnType<typeof setTimeout> | null = null;
/** Avoid re-scheduling return while viewing the same finished match */
let matchEndScheduledForId: string | null = null;

let currentShell: ShellView = "intro";

const roomStageBg = new Image();
roomStageBg.src = "/ui-kit/intro-room-bg.jpg";
roomStageBg.addEventListener("load", () => {
  if (publicState) render();
});

const TEEN_COLORS: Record<TeenId, string> = {
  T01: "#6b8cce",
  T02: "#e8a4c4",
  T03: "#a8d4a0",
  T04: "#f0c060",
  T05: "#c9a0dc",
  T06: "#80d0e0",
  T07: "#9080a8",
  T08: "#d08060",
  T09: "#e0b0d0",
  T10: "#a0a0a0",
  T11: "#b0c8e8",
  T12: "#606878",
};

type LobbySession = {
  lobbyId: string;
  playerToken: string;
  playerId: string;
  displayName: string;
};

function loadLobbySession(): LobbySession | null {
  try {
    const raw = sessionStorage.getItem("wh-lobby");
    if (!raw) return null;
    return JSON.parse(raw) as LobbySession;
  } catch {
    return null;
  }
}

function saveLobbySession(session: LobbySession): void {
  sessionStorage.setItem("wh-lobby", JSON.stringify(session));
}

function syncDisplayNameInputs(value: string): void {
  nameEntryInput.value = value;
  settingsDisplayNameInput.value = value;
}

function hasValidDisplayName(): boolean {
  return validateDisplayName(activeDisplayName).ok;
}

function persistDisplayName(name: string): void {
  try {
    sessionStorage.setItem(DISPLAY_NAME_STORAGE_KEY, name);
    sessionStorage.removeItem(LEGACY_DISPLAY_NAME_KEY);
  } catch {
    /* ignore */
  }
  const session = loadLobbySession();
  if (session) {
    saveLobbySession({ ...session, displayName: name });
  }
  updateShellChatCompose();
}

function reconnectUniversalChat(): void {
  if (activePlayerToken && activeLobbyId) return;
  disconnectUniversalChat();
  ensureUniversalChat();
}

function sendUniversalProfileUpdate(name: string): boolean {
  if (universalChatSocket?.readyState !== WebSocket.OPEN) return false;
  universalChatSocket.send(
    JSON.stringify({ type: "profile_update", displayName: name } satisfies {
      type: "profile_update";
      displayName: string;
    })
  );
  return true;
}

function sendMatchProfileUpdate(name: string): void {
  if (socket?.readyState === WebSocket.OPEN && publicState?.phase === "lobby") {
    socket.send(JSON.stringify({ type: "profile_update", displayName: name }));
  }
}

async function pushDisplayNameToServer(name: string): Promise<void> {
  try {
    await apiPost<{ ok: boolean }>("/api/profile/display-name", {
      displayName: name,
      playerId: activePlayerId,
    });
  } catch {
    /* moderated names are blocked client-side; network failures are non-fatal */
  }
}

/** Returns validated name or null */
function readAndCommitDisplayNameFrom(raw: string): string | null {
  const parsed = validateDisplayName(raw);
  if (!parsed.ok) return null;
  activeDisplayName = parsed.name;
  persistDisplayName(parsed.name);
  syncDisplayNameInputs(parsed.name);
  if (!sendUniversalProfileUpdate(parsed.name)) {
    reconnectUniversalChat();
  }
  sendMatchProfileUpdate(parsed.name);
  void pushDisplayNameToServer(parsed.name);
  return parsed.name;
}

function displayNameErrorHint(code: DisplayNameErrorCode | string): string {
  switch (code) {
    case "too_short":
      return "Name must be at least 2 characters.";
    case "too_long":
      return `Name must be at most ${DISPLAY_NAME_MAX} characters.`;
    case "invalid_chars":
      return "Use letters, numbers, spaces, hyphen, or underscore.";
    case "moderated":
      return "That name isn’t allowed. Choose another.";
    default:
      return `Enter a display name (2–${DISPLAY_NAME_MAX} characters).`;
  }
}

function updateShellChatCompose(): void {
  const canChat = hasValidDisplayName();
  shellChatInput.disabled = !canChat;
  shellChatNameHint.hidden = canChat;
  shellChatInput.placeholder = canChat ? "Global chat…" : "Set a name to chat…";
}

function wsOrigin(): string {
  const explicit = import.meta.env.VITE_WS_URL as string | undefined;
  if (explicit) {
    const u = new URL(explicit);
    return `${u.protocol}//${u.host}`;
  }
  const proto = location.protocol === "https:" ? "wss" : "ws";
  return `${proto}://${location.host}`;
}

function buildWsUrl(): string {
  const explicit = import.meta.env.VITE_WS_URL as string | undefined;
  const q = new URLSearchParams();
  if (!activeLobbyId) throw new Error("lobbyId missing");
  q.set("lobbyId", activeLobbyId);
  if (activePlayerToken) q.set("playerToken", activePlayerToken);
  else if (embedDev && legacyMatchId) q.set("playerId", activePlayerId);
  if (explicit) return `${explicit}?${q.toString()}`;
  return `${wsOrigin()}/ws?${q.toString()}`;
}

function buildUniversalChatUrl(): string {
  const explicit = import.meta.env.VITE_WS_URL as string | undefined;
  const q = new URLSearchParams();
  q.set("channel", "universal");
  q.set("playerId", activePlayerId);
  if (hasValidDisplayName()) {
    q.set("displayName", activeDisplayName);
  }
  if (explicit) return `${explicit}?${q.toString()}`;
  return `${wsOrigin()}/ws?${q.toString()}`;
}

function startCountdown(): void {
  if (countdownTimer) clearInterval(countdownTimer);
  countdownTimer = setInterval(updateCountdown, 250);
  updateCountdown();
}

function phaseEndsAtMs(): number | null {
  if (!publicState) return null;
  if (publicState.phase === "day") {
    return (
      publicState.day.voteEndsAtMs ??
      publicState.day.discussionEndsAtMs ??
      null
    );
  }
  return null;
}

function formatCountdown(msLeft: number): string {
  const totalSec = Math.max(0, Math.ceil(msLeft / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function updateCountdown(): void {
  const ends = phaseEndsAtMs();
  if (ends === null) {
    countdownEl.hidden = true;
    return;
  }
  const left = ends - Date.now();
  if (left <= 0) {
    countdownEl.textContent = "0:00";
    countdownEl.hidden = false;
    return;
  }
  countdownEl.textContent = formatCountdown(left);
  countdownEl.hidden = false;
}

function bannerForPhase(): string {
  if (!publicState) return "Connecting…";
  switch (publicState.phase) {
    case "lobby":
      return "Lobby";
    case "deal":
      return "Assigning the WITCH!";
    case "dawn":
      return "Dawn";
    case "night":
      return "NIGHT";
    case "day":
      if (publicState.day.subphase === "vote") return "VOTING";
      return "DAY";
    case "ended":
      return publicState.winner
        ? `Game over — ${publicState.winner.winner} win`
        : "Game over";
    default:
      return String(publicState.phase);
  }
}

type ShellView = "intro" | "name" | "lobby" | "match";

function updateShellBackButton(): void {
  shellBackBtn.disabled = false;
  switch (currentShell) {
    case "intro":
      shellBackBtn.title = "Leave Witch Hunt";
      break;
    case "name":
      shellBackBtn.title = "Back to title";
      break;
    case "lobby":
      shellBackBtn.title = "Edit display name";
      break;
    default:
      break;
  }
}

function showShell(view: ShellView): void {
  currentShell = view;
  shellIntro.hidden = view !== "intro";
  shellName.hidden = view !== "name";
  shellLobby.hidden = view !== "lobby";
  shellMatch.hidden = view !== "match";
  shellOpenBackdrop.hidden = view === "match";
  shellChatStack.hidden = view === "match";
  const hash =
    view === "intro"
      ? "#shell-intro"
      : view === "name"
        ? "#shell-name"
        : view === "lobby"
          ? "#shell-lobby"
          : "#shell-match";
  if (location.hash !== hash) {
    history.replaceState(null, "", `${location.pathname}${location.search}${hash}`);
  }
  updateShellChatCompose();
  updateShellBackButton();
  syncLobbyMusicForShell(view);
}

function showIntroShell(): void {
  showShell("intro");
  ensureUniversalChat();
}

function showNameShell(): void {
  showShell("name");
  nameEntryError.hidden = true;
  nameEntryInput.value = activeDisplayName;
  nameEntryInput.classList.remove("invalid");
  ensureUniversalChat();
  nameEntryInput.focus();
}

function showLobbyShell(): void {
  showShell("lobby");
  ensureUniversalChat();
  void refreshLobbyList();
}

function showMatchShell(): void {
  showShell("match");
  disconnectUniversalChat();
  matchPlayerWasAlive = true;
  setChatChannel("lobby");
  matchChatStack.classList.remove("chat-collapsed");
}

function toggleShellChat(open?: boolean): void {
  const wantOpen =
    open ?? !shellChatStack.classList.contains("chat-open");
  shellChatPanel.hidden = !wantOpen;
  shellChatStack.classList.toggle("chat-open", wantOpen);
}

function toggleMatchChat(open?: boolean): void {
  const wantOpen =
    open ?? matchChatStack.classList.contains("chat-collapsed");
  matchChatStack.classList.toggle("chat-collapsed", !wantOpen);
}

function setChatChannel(channel: ChatChannel): void {
  chatChannel = channel;
  const label =
    channel === "universal" ? "Global" : channel === "graveyard" ? "Graveyard" : "Lobby";
  shellChatChannel.textContent = label;
  if (currentShell === "match") {
    matchChatChannel.textContent = channel === "graveyard" ? "Graveyard" : "Chat";
  }
  shellChatInput.placeholder = channel === "universal" ? "Global chat…" : "Lobby chat…";
}

function clearShellChatLog(): void {
  shellChatLog.innerHTML = "";
}

function clearMatchChatLog(): void {
  matchChatLog.innerHTML = "";
  matchGraveyardLog.innerHTML = "";
  matchPlayerWasAlive = true;
  lastPlayerJournalLen = 0;
}

function amAliveInMatch(): boolean {
  if (privateState && privateState.seatIndex !== null) {
    return privateState.alive;
  }
  const idx = privateState?.seatIndex;
  if (idx === null || idx === undefined || !publicState) return true;
  return publicState.seats[idx]?.alive ?? true;
}

function updateMatchGraveyardShell(): void {
  const alive = amAliveInMatch();
  matchLiveChatPane.hidden = !alive;
  matchGraveyardPane.hidden = alive;
  if (!alive) voteRail.hidden = true;
  matchChatStatus.hidden = !alive;
  matchStage.classList.toggle("match-stage--spectator", !alive);
  matchChatInput.placeholder = alive ? "Say something…" : "Graveyard chat…";
  setChatChannel(alive ? "lobby" : "graveyard");
  if (matchPlayerWasAlive && !alive) {
    appendGraveyardLine({
      senderName: "Sanctum",
      text: "You died! You're in the graveyard.",
    });
  }
  matchPlayerWasAlive = alive;
}

function appendGraveyardLine(line: Pick<ChatLineMessage, "senderName" | "text">): void {
  const li = document.createElement("li");
  li.className = "chat-line chat-line--player chat-line--graveyard pixel-text";
  li.textContent = `${line.senderName}: ${line.text}`;
  matchGraveyardLog.appendChild(li);
  matchGraveyardLog.scrollTop = matchGraveyardLog.scrollHeight;
}

function appendChatLine(
  target: "shell" | "match" | "graveyard",
  line: Pick<ChatLineMessage, "senderName" | "text">
): void {
  const log =
    target === "shell"
      ? shellChatLog
      : target === "graveyard"
        ? matchGraveyardLog
        : matchChatLog;
  const li = document.createElement("li");
  li.className =
    target === "graveyard"
      ? "chat-line chat-line--player chat-line--graveyard pixel-text"
      : "chat-line chat-line--player pixel-text";
  li.textContent = `${line.senderName}: ${line.text}`;
  log.appendChild(li);
  log.scrollTop = log.scrollHeight;
}

function disconnectUniversalChat(): void {
  universalChatSocket?.close();
  universalChatSocket = undefined;
}

function ensureUniversalChat(): void {
  if (activePlayerToken && activeLobbyId) return;
  if (universalChatSocket && universalChatSocket.readyState <= WebSocket.OPEN) return;
  setChatChannel("universal");
  universalChatSocket = new WebSocket(buildUniversalChatUrl());
  universalChatSocket.addEventListener("message", (ev) => {
    const msg = JSON.parse(ev.data as string) as ServerMessage;
    if (msg.type === "chat_line" && msg.channel === "universal") {
      appendChatLine("shell", msg);
    } else if (msg.type === "error" && msg.code === "moderated_chat") {
      showChatBlockedFeedback();
    }
  });
}

function showChatBlockedFeedback(): void {
  const message = "Message blocked — keep the circle civil.";
  if (currentShell === "match") {
    appendLog(message);
    return;
  }
  const li = document.createElement("li");
  li.className = "chat-line chat-line--sanctum pixel-text";
  li.textContent = message;
  shellChatLog.appendChild(li);
  shellChatLog.scrollTop = shellChatLog.scrollHeight;
}

function sendChat(text: string): void {
  const parsed = validateChatText(text);
  if (!parsed.ok) {
    if (parsed.code === "moderated") {
      showChatBlockedFeedback();
    }
    return;
  }
  if (chatChannel === "universal" && !hasValidDisplayName()) return;
  const payload = JSON.stringify({ type: "chat", text: parsed.text });
  if (chatChannel === "universal" && universalChatSocket?.readyState === WebSocket.OPEN) {
    universalChatSocket.send(payload);
  } else if (
    (chatChannel === "lobby" || chatChannel === "graveyard") &&
    socket?.readyState === WebSocket.OPEN
  ) {
    socket.send(payload);
  }
}

type LobbyListRow = {
  lobbyId: string;
  label: string;
  fillCount: number;
  required: number;
};

let selectedLobbyId: string | null = null;

async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${apiBase}${path}`);
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) throw new Error(data.error ?? res.statusText);
  return data;
}

async function refreshLobbyList(preferredLobbyId?: string | null): Promise<void> {
  const preferId = preferredLobbyId ?? selectedLobbyId;
  lobbyListMsg.textContent = "Loading lobbies…";
  lobbyList.innerHTML = "";
  selectedLobbyId = null;
  try {
    const data = await apiGet<{ lobbies: LobbyListRow[] }>("/api/lobbies");
    if (!data.lobbies.length) {
      lobbyListMsg.textContent = "No open lobbies — check back soon or use Quick match when available.";
      return;
    }
    lobbyListMsg.textContent = "";
    for (const row of data.lobbies) {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lobby-row";
      btn.setAttribute("role", "option");
      btn.dataset.lobbyId = row.lobbyId;
      const bg = document.createElement("img");
      bg.className = "pixel-art lobby-row-bg";
      bg.src = "/ui-kit/title-plaque.png";
      bg.alt = "";
      bg.width = 166;
      bg.height = 22;
      const label = document.createElement("span");
      label.className = "lobby-row-label";
      label.textContent = row.label;
      const fill = document.createElement("span");
      fill.className = "lobby-row-fill";
      fill.textContent = `${row.fillCount}/${row.required} players`;
      btn.append(bg, label, fill);
      btn.addEventListener("click", () => {
        selectedLobbyId = row.lobbyId;
        lobbyList.querySelectorAll(".lobby-row").forEach((el) => el.classList.remove("selected"));
        btn.classList.add("selected");
      });
      li.appendChild(btn);
      lobbyList.appendChild(li);
    }
    const preferred = preferId
      ? lobbyList.querySelector<HTMLButtonElement>(
          `.lobby-row[data-lobby-id="${CSS.escape(preferId)}"]`
        )
      : null;
    const rowToSelect = preferred ?? lobbyList.querySelector<HTMLButtonElement>(".lobby-row");
    rowToSelect?.click();
  } catch (e) {
    lobbyListMsg.textContent = String(e);
  }
}

function cancelMatchEndReturnTimer(): void {
  if (matchEndReturnTimer !== null) {
    clearTimeout(matchEndReturnTimer);
    matchEndReturnTimer = null;
  }
}

function cancelMatchEndReturn(): void {
  cancelMatchEndReturnTimer();
  matchEndScheduledForId = null;
}

const MATCH_END_RETURN_MS = 6_000;

function scheduleReturnToLobbyBrowserAfterMatchEnd(): void {
  if (!publicState || publicState.phase !== "ended") return;
  if (matchEndScheduledForId === publicState.matchId) return;
  cancelMatchEndReturnTimer();
  matchEndScheduledForId = publicState.matchId;
  appendLog("Returning to the lobby browser soon — pick another circle.");
  matchEndReturnTimer = setTimeout(() => {
    matchEndReturnTimer = null;
    returnToLobbyBrowserAfterMatchEnd();
  }, MATCH_END_RETURN_MS);
}

function returnToLobbyBrowserAfterMatchEnd(): void {
  cancelMatchEndReturn();
  const winner = publicState?.winner?.winner ?? null;
  if (socket?.readyState === WebSocket.OPEN) {
    send({ type: "leave_match" });
  }
  leaveMatchToLobbyBrowser();
  lobbyListMsg.textContent = winner
    ? `Game over — ${winner} win. Choose a lobby to play again.`
  : "Choose a lobby to play again.";
}

function leaveMatchExplicit(): void {
  matchMenuDialog.close();
  cancelMatchEndReturn();
  send({ type: "leave_match" });
  leaveMatchToLobbyBrowser();
}

function leaveMatchToLobbyBrowser(): void {
  cancelMatchEndReturn();
  if (socket) {
    socket.close();
    socket = undefined;
  }
  publicState = null;
  privateState = null;
  lastCantorLen = 0;
  lastPlayerJournalLen = 0;
  activeLobbyId = null;
  activePlayerToken = null;
  try {
    sessionStorage.removeItem("wh-lobby");
  } catch {
    /* ignore */
  }
  const next = new URL(location.href);
  next.searchParams.delete("lobbyId");
  next.searchParams.delete("playerToken");
  next.searchParams.delete("matchId");
  history.replaceState(null, "", next.toString());
  clearMatchChatLog();
  showLobbyShell();
}

function connect(): void {
  if (socket && socket.readyState !== WebSocket.CLOSED) {
    socket.close();
  }
  if (!activeLobbyId) {
    showIntroShell();
    phaseBannerText.textContent = "Lobby";
    updateChatStatus();
    return;
  }
  if (!activePlayerToken && !(embedDev && legacyMatchId)) {
    showLobbyShell();
    phaseBannerText.textContent = "Lobby";
    updateChatStatus();
    selectedLobbyId = activeLobbyId;
    return;
  }

  showMatchShell();
  socket = new WebSocket(buildWsUrl());
  socket.addEventListener("open", () => {
    phaseBannerText.textContent = "Lobby";
    updateChatStatus("Waiting for players…");
    readyBtn.hidden = true;
    send({
      type: "join",
      matchId: activeLobbyId,
      playerToken: activePlayerToken ?? activePlayerId,
      displayName: activeDisplayName,
    });
  });
  socket.addEventListener("message", (ev) => {
    const msg = JSON.parse(ev.data as string) as ServerMessage;
    if (msg.type === "state_snapshot") {
      publicState = msg;
      syncCantorFromSnapshot(msg);
      updateMatchGraveyardShell();
      render();
      if (msg.phase === "ended") {
        scheduleReturnToLobbyBrowserAfterMatchEnd();
      }
    } else if (msg.type === "private_state") {
      privateState = msg;
      syncPlayerJournalFromPrivate(msg);
      updateChatStatus();
      updateMatchGraveyardShell();
      renderNight();
      renderDayVote();
      renderWitchHunterShot();
      renderHagCastOut();
    } else if (msg.type === "cantor_line") {
      appendLog(msg.text);
    } else if (msg.type === "phase_tick") {
      if (publicState && publicState.phase === msg.phase) {
        if (msg.endsAtMs !== null && publicState.phase === "day") {
          if (publicState.day.subphase === "vote") {
            publicState.day.voteEndsAtMs = msg.endsAtMs;
          } else if (publicState.day.subphase === "hag_cast") {
            publicState.day.hagCastEndsAtMs = msg.endsAtMs;
          } else {
            publicState.day.discussionEndsAtMs = msg.endsAtMs;
          }
        }
        updateCountdown();
        updatePhaseBanner();
      }
    } else if (msg.type === "chat_line" && msg.channel === "lobby") {
      appendChatLine("match", msg);
    } else if (msg.type === "chat_line" && msg.channel === "graveyard") {
      appendChatLine("graveyard", msg);
    } else if (msg.type === "error") {
      if (msg.code === "moderated_chat") {
        showChatBlockedFeedback();
      } else {
        appendLog(`Error: ${msg.message}`);
      }
    }
  });
  socket.addEventListener("close", () => {
    appendLog("Disconnected from server");
  });
}

function syncCantorFromSnapshot(msg: PublicEnvelope): void {
  if (msg.cantorLog.length > lastCantorLen) {
    for (let i = lastCantorLen; i < msg.cantorLog.length; i++) {
      const line = msg.cantorLog[i];
      if (shouldShowCantorLine(line)) appendLog(line, false);
    }
    lastCantorLen = msg.cantorLog.length;
  }
}

async function apiPost<T>(path: string, body?: object): Promise<T> {
  const res = await fetch(`${apiBase}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) throw new Error(data.error ?? res.statusText);
  return data;
}

async function joinLobbyById(id: string, name: string): Promise<void> {
  const joined = await apiPost<{
    lobbyId: string;
    playerId: string;
    playerToken: string;
    seatIndex: number;
  }>(`/api/lobbies/${encodeURIComponent(id)}/join`, { displayName: name });
  activeLobbyId = joined.lobbyId;
  activePlayerId = joined.playerId;
  activePlayerToken = joined.playerToken;
  activeDisplayName = name;
  saveLobbySession({
    lobbyId: joined.lobbyId,
    playerId: joined.playerId,
    playerToken: joined.playerToken,
    displayName: name,
  });
  const next = new URL(location.href);
  next.searchParams.set("lobbyId", joined.lobbyId);
  next.searchParams.set("playerToken", joined.playerToken);
  next.searchParams.delete("matchId");
  history.replaceState(null, "", next.toString());
  clearShellChatLog();
  clearMatchChatLog();
  setChatChannel("lobby");
  disconnectUniversalChat();
  showMatchShell();
  connect();
}

if (devMode) {
  lobbyCreateBtn.hidden = false;
}

lobbyCreateBtn.addEventListener("click", async () => {
  if (!devMode) return;
  lobbyListMsg.textContent = "Creating…";
  try {
    const created = await apiPost<{ lobbyId: string }>("/api/lobbies");
    await refreshLobbyList(created.lobbyId);
    lobbyListMsg.textContent = "Created — tap Play to join.";
  } catch (e) {
    lobbyListMsg.textContent = String(e);
  }
});

introPlayBtn.addEventListener("click", () => {
  unlockLobbyMusic();
  if (hasValidDisplayName()) {
    showLobbyShell();
  } else {
    showNameShell();
  }
});

function commitNameEntry(): void {
  const parsed = validateDisplayName(nameEntryInput.value);
  if (!parsed.ok) {
    nameEntryInput.classList.add("invalid");
    nameEntryError.textContent = displayNameErrorHint(parsed.code);
    nameEntryError.hidden = false;
    nameEntryInput.focus();
    return;
  }
  nameEntryInput.classList.remove("invalid");
  nameEntryError.hidden = true;
  readAndCommitDisplayNameFrom(parsed.name);
  showLobbyShell();
}

nameEntryContinueBtn.addEventListener("click", () => commitNameEntry());
nameEntryInput.addEventListener("keydown", (ev) => {
  if (ev.key === "Enter") commitNameEntry();
});
nameEntryInput.addEventListener("input", () => {
  nameEntryInput.classList.remove("invalid");
  nameEntryError.hidden = true;
});

lobbyCancelBtn.addEventListener("click", () => {
  showIntroShell();
});

shellBackBtn.addEventListener("click", () => {
  switch (currentShell) {
    case "lobby":
      showNameShell();
      break;
    case "name":
      showIntroShell();
      break;
    case "intro":
      if (window.confirm("Leave Witch Hunt?")) {
        window.close();
        location.href = "about:blank";
      }
      break;
    default:
      break;
  }
});

lobbyPlayBtn.addEventListener("click", async () => {
  const id = selectedLobbyId;
  if (!id) {
    lobbyListMsg.textContent = "Select a lobby first.";
    return;
  }
  if (!hasValidDisplayName()) {
    lobbyListMsg.textContent = "Set a display name first.";
    showNameShell();
    return;
  }
  const name = activeDisplayName;
  lobbyListMsg.textContent = "Joining…";
  try {
    await joinLobbyById(id, name);
  } catch (e) {
    lobbyListMsg.textContent = String(e);
  }
});

matchMenuBtn.addEventListener("click", () => {
  matchMenuDialog.showModal();
});

matchMenuResumeBtn.addEventListener("click", () => {
  matchMenuDialog.close();
});

matchMenuLeaveBtn.addEventListener("click", () => {
  matchMenuDialog.close();
  matchLeaveDialog.showModal();
});

matchLeaveCancelBtn.addEventListener("click", () => {
  matchLeaveDialog.close();
  matchMenuDialog.showModal();
});

matchLeaveConfirmBtn.addEventListener("click", () => {
  matchLeaveDialog.close();
  leaveMatchExplicit();
});

introSettingsBtn.addEventListener("click", () => {
  settingsNameError.hidden = true;
  settingsDisplayNameInput.value = activeDisplayName;
  if (settingsLobbyMusicMuted) {
    settingsLobbyMusicMuted.checked = isLobbyMusicMuted();
  }
  settingsDialog.showModal();
});

settingsLobbyMusicMuted?.addEventListener("change", () => {
  setLobbyMusicMuted(settingsLobbyMusicMuted.checked);
});

settingsCancelBtn.addEventListener("click", () => {
  settingsDialog.close();
});

settingsForm.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const parsed = validateDisplayName(settingsDisplayNameInput.value);
  if (!parsed.ok) {
    settingsNameError.textContent = displayNameErrorHint(parsed.code);
    settingsNameError.hidden = false;
    return;
  }
  readAndCommitDisplayNameFrom(parsed.name);
  settingsNameError.hidden = true;
  settingsDialog.close();
});

introQuitBtn.addEventListener("click", () => {
  if (window.confirm("Quit Witch Hunt?")) {
    window.close();
    location.href = "about:blank";
  }
});

shellChatToggle.addEventListener("click", () => toggleShellChat());
shellChatClose.addEventListener("click", () => toggleShellChat(false));

shellChatInput.addEventListener("keydown", (ev) => {
  if (ev.key === "Enter") {
    sendChat(shellChatInput.value);
    shellChatInput.value = "";
  }
});

matchChatInput.addEventListener("keydown", (ev) => {
  if (ev.key === "Enter") {
    sendChat(matchChatInput.value);
    matchChatInput.value = "";
  }
});

matchChatToggle.addEventListener("click", () => toggleMatchChat());

function send(msg: object): void {
  if (socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(msg));
  }
}

readyBtn.addEventListener("click", () => {
  send({ type: "ready" });
  readyBtn.disabled = true;
});


const SUPPRESSED_CANTOR_LINES = new Set(
  ["Speak your conscience.", "Speak your conscience"].map((s) => s.toLowerCase())
);

function shouldShowCantorLine(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  if (SUPPRESSED_CANTOR_LINES.has(t.toLowerCase())) return false;
  return true;
}

/** Phase narration + errors — same feed as player chat in-match (v1 unified window). */
function appendLog(text: string, scroll = true): void {
  if (!shouldShowCantorLine(text)) return;
  const li = document.createElement("li");
  li.className = "chat-line chat-line--sanctum pixel-text";
  li.textContent = text;
  matchChatLog.appendChild(li);
  if (scroll) {
    matchChatLog.scrollTop = matchChatLog.scrollHeight;
  }
}

/** Role briefings + voting reminders — only you see these in the match chat. */
function appendJournalLine(text: string, scroll = true): void {
  const li = document.createElement("li");
  li.className = "chat-line chat-line--journal pixel-text";
  li.textContent = text;
  matchChatLog.appendChild(li);
  if (scroll) {
    matchChatLog.scrollTop = matchChatLog.scrollHeight;
  }
}

function syncPlayerJournalFromPrivate(msg: PrivateEnvelope): void {
  const lines = msg.playerJournal ?? [];
  if (lines.length < lastPlayerJournalLen) {
    lastPlayerJournalLen = 0;
  }
  for (let i = lastPlayerJournalLen; i < lines.length; i++) {
    appendJournalLine(lines[i]!);
  }
  lastPlayerJournalLen = lines.length;
}

/** Power roles / “deputies” — light brown in chat (v1). */
const DEPUTY_ROLE_IDS = new Set<RoleId>([
  "herbalist",
  "seer",
  "constable",
  "witchfinder",
  "elder",
  "bulwark",
  "confessor",
  "binder",
  "two_witness",
  "nymph",
]);

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function roleChatToneClass(roleId: RoleId, faction: Faction): string {
  if (faction === "coven") return "chat-role--killer";
  if (faction === "neutral") return "chat-role--neutral";
  if (DEPUTY_ROLE_IDS.has(roleId)) return "chat-role--deputy";
  return "chat-role--pilgrim";
}

function updateChatStatus(lobbyHint?: string): void {
  if (!publicState || publicState.phase === "lobby") {
    chatStatusRound.textContent = lobbyHint ?? "";
    chatStatusRound.hidden = !chatStatusRound.textContent;
    chatStatusRole.textContent = publicState?.lobby.semiOpenHint ?? "";
    chatStatusRole.hidden = !chatStatusRole.textContent;
    chatStatusRole.className = "chat-line chat-line--status pixel-text";
    return;
  }

  let roundLine: string;
  if (publicState.phase === "day") {
    const dayNum = publicState.voteDayNumber <= 1 ? 1 : publicState.voteDayNumber;
    if (publicState.day.subphase === "discussion" && publicState.voteDayNumber === 0) {
      roundLine = "Day 1 — Introduction";
    } else if (publicState.day.subphase === "vote") {
      roundLine = `Day ${dayNum} — Vote`;
    } else {
      roundLine = `Day ${dayNum}`;
    }
  } else if (publicState.phase === "night") {
    roundLine = `Night ${publicState.nightNumber}`;
  } else {
    roundLine = `Round ${publicState.round}`;
  }
  if (publicState.winner) {
    roundLine += ` — ${publicState.winner.winner} win`;
  }
  chatStatusRound.textContent = roundLine;
  chatStatusRound.hidden = false;
  chatStatusRound.className = "chat-line chat-line--status pixel-text";

  if (!privateState?.roleId || !privateState.faction) {
    chatStatusRole.textContent = "";
    chatStatusRole.hidden = true;
    return;
  }

  const label = ROLE_DISPLAY[privateState.roleId] ?? privateState.roleId;
  const tone = roleChatToneClass(privateState.roleId, privateState.faction);
  let roleHtml = `Your role is <span class="${tone}">${escapeHtml(label)}</span>`;
  if (privateState.night.seerResult) {
    const t = privateState.night.seerResult;
    roleHtml += ` · Seer hint (${seatLabel(t.targetSeatIndex)}): ${escapeHtml(t.hint)}`;
  }
  chatStatusRole.innerHTML = roleHtml;
  chatStatusRole.hidden = false;
  chatStatusRole.className = "chat-line chat-line--status pixel-text";
}

function nightActionTitle(roleId: string, stepId: string | null): string {
  if (stepId?.includes("coven_kill") || stepId?.includes("kill")) {
    return "Coven kill vote";
  }
  switch (roleId) {
    case "herbalist":
      return "Heal a pilgrim";
    case "seer":
      return "Inspect a soul";
    case "witch":
      return "Coven action";
    case "constable":
      return "Accuse a witch";
    case "confessor":
      return "Confess toward one soul";
    case "bulwark":
      return "Shield a seat";
    default:
      return "Night action";
  }
}

function renderNight(): void {
  nightActions.innerHTML = "";
  nightActions.hidden = true;
  if (!amAliveInMatch()) return;
  if (!publicState || publicState.phase !== "night" || !privateState?.night.stepId) return;

  const { roleId, night } = privateState;
  if (!roleId) return;

  const covenKillUi =
    roleId === "witch" &&
    publicState.night?.covenKillActive &&
    night.legalTargets.length > 0;

  if (night.legalTargets.length === 0 && !night.canPass && !covenKillUi) {
    if (night.covenAllySeatIndices.length) {
      nightActions.hidden = false;
      const h = document.createElement("h3");
      h.className = "pixel-text";
      h.textContent = "Coven meet";
      nightActions.appendChild(h);
      const p = document.createElement("p");
      p.className = "muted pixel-text";
      const names = night.covenAllySeatIndices.map((i) => seatLabel(i)).join(", ");
      p.textContent = `Allies: ${names}`;
      nightActions.appendChild(p);
    }
    return;
  }

  nightActions.hidden = false;

  if (covenKillUi) {
    const title = document.createElement("h3");
    title.className = "vote-burn-title pixel-text";
    title.textContent = "COVEN KILL VOTE";
    nightActions.appendChild(title);

    const layout = document.createElement("div");
    layout.className = "vote-burn-layout";

    const grid = document.createElement("div");
    grid.className = "vote-seat-grid";
    const voteLocked = night.covenKillVoteLocked;
    const myVote = night.myCovenKillTarget;

    for (const seatIndex of night.legalTargets) {
      const seat = publicState.seats[seatIndex];
      if (!seat?.alive || !seat.teenId) continue;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vote-tile";
      const displaySeat = displaySeatIndex(seatIndex);
      const teenId = seat.teenId as TeenId;
      const img = document.createElement("img");
      img.className = "pixel-art vote-tile-face";
      img.alt = seatLabel(seatIndex);
      img.src = `/${teenSpriteKey(teenId, displaySeat)}`;
      btn.appendChild(img);
      if (voteLocked && myVote === seatIndex) {
        btn.classList.add("vote-tile--mine");
        btn.setAttribute("aria-pressed", "true");
      }
      if (voteLocked) {
        btn.disabled = true;
      } else {
        btn.onclick = () =>
          send({
            type: "night_action",
            stepId: night.stepId!,
            action: { kind: "target", seatIndex },
          });
      }
      grid.appendChild(btn);
    }
    layout.appendChild(grid);

    const prog = document.createElement("div");
    prog.className = "vote-progress pixel-text";
    const submitted = publicState.night?.covenVotesSubmitted ?? 0;
    const eligible = publicState.night?.covenVotesEligible ?? 0;
    prog.innerHTML = `<span class="vote-progress-count">${submitted}</span><span class="vote-progress-meta">/ <span>${eligible}</span> Coven voted</span>`;
    layout.appendChild(prog);
    nightActions.appendChild(layout);

    const status = document.createElement("p");
    status.className = "vote-status muted pixel-text";
    status.textContent = voteLocked
      ? myVote !== null
        ? `Your mark: ${seatLabel(myVote)}`
        : "Vote locked."
      : "Tap a face — witches must agree on one victim.";
    nightActions.appendChild(status);
  } else {
    const title = document.createElement("h3");
    title.className = "pixel-text";
    title.textContent = nightActionTitle(roleId, night.stepId);
    nightActions.appendChild(title);

    const grid = document.createElement("div");
    grid.className = "action-grid";

    if (night.ministerNote) {
      const note = document.createElement("p");
      note.className = "muted pixel-text";
      note.textContent = night.ministerNote;
      nightActions.appendChild(note);
    }

    if (night.canPass) {
      const pass = document.createElement("button");
      pass.type = "button";
      pass.textContent = roleId === "herbalist" ? "Skip heal" : "Pass";
      pass.onclick = () =>
        send({ type: "night_action", stepId: night.stepId!, action: { kind: "pass" } });
      grid.appendChild(pass);
    }

    const verb =
      roleId === "herbalist"
        ? "Heal"
        : roleId === "seer"
          ? "Inspect"
          : roleId === "constable"
            ? "Accuse"
            : roleId === "confessor"
              ? "Question"
              : "Target";

    for (const seatIndex of night.legalTargets) {
      const btn = document.createElement("button");
      btn.type = "button";
      const seat = publicState.seats[seatIndex];
      const teen = seat?.teenId ?? "";
      const name = seatLabel(seatIndex);
      btn.innerHTML = `<span>${verb} ${name}</span><span class="seat-teen">${teen}</span>`;
      btn.onclick = () =>
        send({
          type: "night_action",
          stepId: night.stepId!,
          action: { kind: "target", seatIndex },
        });
      grid.appendChild(btn);
    }
    nightActions.appendChild(grid);
  }

  if (night.seerResult) {
    const reveal = document.createElement("p");
    reveal.className = "muted pixel-text";
    reveal.textContent = `Vision (${seatLabel(night.seerResult.targetSeatIndex)}): ${night.seerResult.hint}`;
    nightActions.appendChild(reveal);
  }
  if (privateState.confessor?.hintResult) {
    const c = privateState.confessor.hintResult;
    const reveal = document.createElement("p");
    reveal.className = "muted pixel-text";
    reveal.textContent = `Confession (${seatLabel(c.targetSeatIndex)}): ${c.hint}`;
    nightActions.appendChild(reveal);
  }
  if (privateState.confessor?.revealedConfessor) {
    const r = privateState.confessor.revealedConfessor;
    const teen = TEEN_DISPLAY_NAMES[r.teenId] ?? r.teenId;
    const reveal = document.createElement("p");
    reveal.className = "muted pixel-text";
    reveal.textContent = `Someone confessed to you — face: ${teen} (${seatLabel(r.confessorSeatIndex)}).`;
    nightActions.appendChild(reveal);
  }
}

function renderHagCastOut(): void {
  hagCastGrid.innerHTML = "";
  hagCastRail.hidden = true;
  hagCastStatus.textContent = "";
  hagCastPassBtn.hidden = true;
  hagCastPassBtn.onclick = null;
  if (!publicState || !privateState) return;

  if (publicState.phase === "day" && publicState.day.subphase === "hag_cast") {
    if (
      privateState.villageHag?.canCastOut &&
      !privateState.villageHag.castConsumed &&
      privateState.roleId === "village_hag"
    ) {
      hagCastRail.hidden = false;
      hagCastPassBtn.hidden = false;
      hagCastStatus.textContent = "Choose who crosses the threshold until dawn.";
      hagCastPassBtn.onclick = () => send({ type: "hag_cast_out", targetSeatIndex: null });
      for (const idx of privateState.villageHag.legalTargets) {
        const seat = publicState.seats[idx];
        if (!seat?.alive || !seat.teenId) continue;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "vote-tile";
        const teenId = seat.teenId as TeenId;
        const img = document.createElement("img");
        img.className = "pixel-art vote-tile-face";
        img.alt = seatLabel(idx);
        img.src = `/${teenSpriteKey(teenId, displaySeatIndex(idx))}`;
        btn.appendChild(img);
        btn.onclick = () => send({ type: "hag_cast_out", targetSeatIndex: idx });
        hagCastGrid.appendChild(btn);
      }
    } else {
      hagCastRail.hidden = false;
      hagCastStatus.textContent = "The Village Hag decides who crosses the threshold…";
    }
  }
}

function renderWitchHunterShot(): void {
  witchHunterGrid.innerHTML = "";
  witchHunterRail.hidden = true;
  witchHunterStatus.textContent = "";
  if (!amAliveInMatch() || !publicState || !privateState) return;
  const open =
    publicState.day?.witchHunterVoteOpen && privateState.witchHunter?.canTakeShot;
  if (!open) return;
  witchHunterRail.hidden = false;
  witchHunterStatus.textContent =
    "Tap one face — wrong accusation costs your life.";
  const meIdx = privateState.seatIndex;
  const seats = [...publicState.seats].sort((a, b) => a.seatIndex - b.seatIndex);
  for (const seat of seats) {
    if (!seat.alive || !seat.teenId || !seat.playerId) continue;
    if (seat.seatIndex === meIdx) continue;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "vote-tile";
    const teenId = seat.teenId as TeenId;
    const img = document.createElement("img");
    img.className = "pixel-art vote-tile-face";
    img.alt = seatLabel(seat.seatIndex);
    img.src = `/${teenSpriteKey(teenId, displaySeatIndex(seat.seatIndex))}`;
    btn.appendChild(img);
    btn.onclick = () =>
      send({ type: "witch_hunter_vote", targetSeatIndex: seat.seatIndex });
    witchHunterGrid.appendChild(btn);
  }
}

function renderDayVote(): void {
  voteSeatGrid.innerHTML = "";
  voteRail.hidden = true;
  if (!amAliveInMatch()) return;
  voteTallyPanel.hidden = true;
  voteTallyList.innerHTML = "";
  voteStatus.textContent = "";

  if (!publicState || publicState.phase !== "day" || publicState.day.subphase !== "vote") {
    return;
  }

  const tally = publicState.day.lastVoteTally;
  if (tally && Object.keys(tally).length > 0) {
    voteTallyPanel.hidden = false;
    for (const [seatStr, count] of Object.entries(tally)) {
      const idx = Number(seatStr);
      const li = document.createElement("li");
      li.textContent = `${seatLabel(idx)}: ${count} vote${count === 1 ? "" : "s"}`;
      voteTallyList.appendChild(li);
    }
  }

  const voteTotal = publicState.lobby.required;
  const { votesSubmitted } = publicState.day;
  voteProgressCount.textContent = String(votesSubmitted);
  voteProgressTotal.textContent = String(voteTotal);
  voteProgress.setAttribute(
    "aria-label",
    `${votesSubmitted} of ${voteTotal} voted`
  );

  const meIdx = privateState?.seatIndex;
  const me = meIdx !== null && meIdx !== undefined ? publicState.seats[meIdx] : null;
  const voteLocked = privateState?.day.voteLocked ?? false;
  const myVote = privateState?.day.myVoteTarget;

  voteRail.hidden = false;

  if (!me?.alive) {
    voteStatus.textContent = "You cannot vote.";
    voteSeatGrid.setAttribute("aria-disabled", "true");
  } else if (voteLocked) {
    voteStatus.textContent =
      myVote !== undefined && myVote !== null
        ? `Your vote: ${seatLabel(myVote)}`
        : "Vote locked in.";
    voteSeatGrid.setAttribute("aria-disabled", "true");
  } else {
    voteStatus.textContent = "Tap a face to cast your vote.";
    voteSeatGrid.removeAttribute("aria-disabled");
  }

  const seats = [...publicState.seats].sort((a, b) => a.seatIndex - b.seatIndex);
  for (const seat of seats) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "vote-tile";
    const canTarget =
      seat.alive &&
      seat.playerId &&
      seat.teenId &&
      seat.seatIndex !== meIdx &&
      !voteLocked &&
      !!me?.alive;

    const displaySeat = displaySeatIndex(seat.seatIndex);
    const teenId = seat.teenId as TeenId | null;
    if (teenId && seat.alive && seat.playerId) {
      const img = document.createElement("img");
      img.className = "pixel-art vote-tile-face";
      img.alt = seatLabel(seat.seatIndex);
      img.src = `/${teenSpriteKey(teenId, displaySeat)}`;
      img.loading = "lazy";
      btn.appendChild(img);
    }

    if (!seat.alive || !seat.playerId || !seat.teenId) {
      btn.classList.add("vote-tile--empty");
      btn.disabled = true;
      btn.setAttribute("aria-hidden", "true");
    } else if (seat.seatIndex === meIdx) {
      btn.classList.add("vote-tile--self");
      btn.disabled = true;
      btn.title = "That's you";
    } else if (voteLocked && myVote === seat.seatIndex) {
      btn.classList.add("vote-tile--chosen");
      btn.disabled = true;
    } else if (!canTarget) {
      btn.disabled = true;
    } else {
      btn.onclick = () => {
        send({ type: "day_vote", targetSeatIndex: seat.seatIndex });
      };
    }

    voteSeatGrid.appendChild(btn);
  }
}

function seatLabel(seatIndex: number): string {
  const s = publicState?.seats[seatIndex];
  if (!s?.teenId) return `#${seatIndex}`;
  const name = TEEN_DISPLAY_NAMES[s.teenId] ?? s.teenId;
  return s.displayName ? `${name} (${s.displayName})` : name;
}

function defaultDisplayNameForSeat(pid: string): string {
  const p = validateDisplayName(`Pilgrim ${pid.slice(-4)}`);
  return p.ok ? p.name : "Pilgrim";
}

const teenSpriteCache = new Map<string, HTMLImageElement>();

function loadTeenSpriteAsset(path: string): HTMLImageElement {
  let img = teenSpriteCache.get(path);
  if (!img) {
    img = new Image();
    img.decoding = "async";
    img.src = `/${path}`;
    img.onload = () => renderCircle();
    teenSpriteCache.set(path, img);
  }
  return img;
}

function drawCanvasNametag(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  alive: boolean
): void {
  const fontSize = 11;
  ctx.font = `bold ${fontSize}px "Courier New", ui-monospace, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#120c18";
  ctx.fillStyle = alive ? "#f5ebe0" : "#7a7380";
  ctx.strokeText(text, x, y);
  ctx.fillText(text, x, y);
}

function renderCircle(): void {
  const ctx = canvas.getContext("2d");
  if (!ctx || !publicState) return;
  const w = canvas.width;
  const h = canvas.height;
  if (roomStageBg.complete && roomStageBg.naturalWidth > 0) {
    const iw = roomStageBg.naturalWidth;
    const ih = roomStageBg.naturalHeight;
    const bg = stageBackgroundCoverRect(w, h, iw, ih);
    ctx.drawImage(
      roomStageBg,
      bg.sx,
      bg.sy,
      bg.sw,
      bg.sh,
      bg.dx,
      bg.dy,
      bg.dw,
      bg.dh,
    );
  } else {
    ctx.fillStyle = "#0f0c14";
    ctx.fillRect(0, 0, w, h);
  }
  const isNight = publicState.phase === "night";
  const iw = roomStageBg.naturalWidth > 0 ? roomStageBg.naturalWidth : w;
  const ih = roomStageBg.naturalHeight > 0 ? roomStageBg.naturalHeight : h;
  const spriteH = Math.round(h * 0.132);

  let drewSprites = false;

  const inLobby = publicState.phase === "lobby";

  for (let i = 0; i < publicState.seats.length; i++) {
    const seat = publicState.seats[i];
    if (inLobby) {
      if (!seat?.teenId && !seat?.playerId) continue;
    } else if (!seat?.playerId) {
      continue;
    }
    const engineSeat = seat.seatIndex ?? i;
    const { x, y, displaySeat } = stageSeatPixel(engineSeat, w, h, iw, ih);
    const teenId = (seat.teenId ?? "T01") as TeenId;
    const isMe = seat.seatIndex === privateState?.seatIndex;
    const spritePath =
      isNight && !isMe
        ? teenSilhouetteKey(teenId, displaySeat)
        : teenSpriteKey(teenId, displaySeat);
    const sprite = loadTeenSpriteAsset(spritePath);
    const useDaySprite = !isNight || isMe;
    const spriteReady =
      useDaySprite && sprite.complete && sprite.naturalWidth > 0;

    let sh = spriteH;
    let spriteTopY = y - sh;
    if (spriteReady) {
      drewSprites = true;
      const ratio = spriteH / sprite.naturalHeight;
      const sw = Math.round(sprite.naturalWidth * ratio);
      sh = spriteH;
      const drawX = x - sw / 2;
      const drawY = y - sh;
      spriteTopY = drawY;
      ctx.drawImage(sprite, drawX, drawY, sw, sh);
      if (!seat.alive) {
        ctx.fillStyle = "rgba(0,0,0,0.55)";
        ctx.fillRect(drawX, drawY, sw, sh);
      }
    } else {
      let fill = TEEN_COLORS[teenId] ?? "#888";
      if (!seat.alive) fill = "#444";
      else if (isNight && !isMe) fill = "#1a1a1a";
      ctx.beginPath();
      ctx.arc(x, y - spriteH * 0.45, 22, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.fillStyle = seat.alive ? "#eee" : "#666";
      ctx.font = "10px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(seat.teenId ?? "", x, y - spriteH * 0.45 + 4);
    }
    const nametag =
      seat.displayName?.trim() ||
      (seat.playerId ? defaultDisplayNameForSeat(seat.playerId) : "");
    if (nametag) {
      const tagY = spriteTopY - 6;
      drawCanvasNametag(ctx, nametag.slice(0, DISPLAY_NAME_MAX), x, tagY, seat.alive);
    }
  }

  if (!drewSprites) {
    ctx.fillStyle = "#9a8fa8";
    ctx.font = "12px sans-serif";
    ctx.fillText("Stub room — Pixel Lab sprites replace circles", w / 2, h - 12);
  }
}

function updatePhaseBanner(): void {
  phaseBannerText.textContent = bannerForPhase();
}

function portraitClassesForPhase(): string[] {
  const classes: string[] = [];
  if (!publicState) return classes;

  const meIdx = privateState?.seatIndex;
  const me =
    meIdx !== null && meIdx !== undefined ? publicState.seats[meIdx] : null;
  const teenId = (me?.teenId ?? privateState?.teenId ?? "T01") as TeenId;

  if (me && !me.alive) {
    classes.push("is-ghost");
    return classes;
  }

  if (publicState.phase === "night" && privateState?.night.stepId) {
    classes.push("is-role");
  } else if (publicState.phase === "night") {
    classes.push("is-night-silhouette");
  } else {
    // day / dawn / lobby — full teen color
    classes.push(`teen-${teenId}`);
  }
  return classes;
}

function applyPortraitFill(el: HTMLElement): void {
  const seatIdx = privateState?.seatIndex;
  const me =
    seatIdx !== null && seatIdx !== undefined
      ? publicState?.seats[seatIdx]
      : undefined;
  const teenId = (privateState?.teenId ?? me?.teenId ?? null) as TeenId | null;
  const img = el.querySelector<HTMLImageElement>(".portrait-teen-img");

  el.className = "intro-portrait-fill";
  for (const c of portraitClassesForPhase()) {
    el.classList.add(c);
  }

  if (!teenId || !img) {
    el.style.background = "#2a2233";
    if (img) {
      img.removeAttribute("src");
      img.hidden = true;
    }
    return;
  }

  img.hidden = false;
  const displaySeat =
    seatIdx !== null && seatIdx !== undefined
      ? displaySeatIndex(seatIdx)
      : 1;
  const portraitPath = `/${teenPortraitKey(teenId)}`;
  const fallbackPath = `/${teenSpriteKey(teenId, displaySeat)}`;
  img.onerror = () => {
    if (img.dataset.fallbackApplied === "1") return;
    img.dataset.fallbackApplied = "1";
    img.src = fallbackPath;
  };
  img.dataset.fallbackApplied = "0";
  img.src = portraitPath;
  img.alt = TEEN_DISPLAY_NAMES[teenId] ?? teenId;

  if (
    !el.classList.contains("is-ghost") &&
    !el.classList.contains("is-role") &&
    !el.classList.contains("is-night-silhouette")
  ) {
    el.style.background = TEEN_COLORS[teenId] ?? "#6b8cce";
  } else {
    el.style.background = "#1a1420";
  }
}

function renderPortraitSlots(): void {
  applyPortraitFill(introPortraitFill);
}

function renderWaitingLobby(): void {
  if (!publicState || publicState.phase !== "lobby") {
    lobbyWaitingPanel.hidden = true;
    matchStage.classList.remove("match-stage--dimmed");
    return;
  }
  const { fillCount, required } = publicState.lobby;
  lobbyWaitingPanel.hidden = false;
  matchStage.classList.add("match-stage--dimmed");
  lobbyWaitingCount.textContent = `${fillCount} / ${required}`;
  phaseBannerText.textContent = "WAITING";
  updateChatStatus(
    fillCount < required
      ? `${required - fillCount} more to start`
      : "Assigning the WITCH!"
  );
}

function render(): void {
  if (!publicState) return;
  updatePhaseBanner();
  startCountdown();
  renderWaitingLobby();
  if (publicState.phase === "lobby") {
    readyBtn.hidden = true;
    updateChatStatus();
    renderCircle();
    renderPortraitSlots();
    return;
  }
  readyBtn.hidden = true;
  updateChatStatus();
  renderNight();
  renderDayVote();
  renderWitchHunterShot();
  renderHagCastOut();
  renderCircle();
  renderPortraitSlots();
}

introPortraitFill.style.background = TEEN_COLORS.T01;
matchChatInput.disabled = false;
if (hasValidDisplayName()) {
  syncDisplayNameInputs(activeDisplayName);
} else {
  syncDisplayNameInputs("");
}
updateShellChatCompose();
try {
  sessionStorage.setItem(PLAYER_ID_STORAGE_KEY, activePlayerId);
} catch {
  /* ignore */
}
function runVoteUiPreview(): boolean {
  if (!devMode || params.get("previewVote") !== "1") return false;
  const previewTeens: TeenId[] = [
    "T01",
    "T02",
    "T03",
    "T04",
    "T05",
    "T06",
    "T07",
    "T08",
  ];
  publicState = {
    type: "state_snapshot",
    matchId: "preview",
    phase: "day",
    round: 2,
    voteDayNumber: 2,
    nightNumber: 1,
    nightStepId: null,
    seats: previewTeens.map((teenId, seatIndex) => ({
      seatIndex,
      playerId: `preview-${seatIndex}`,
      displayName: TEEN_DISPLAY_NAMES[teenId],
      teenId,
      alive: true,
      castOutBeyondThreshold: false,
      revealedRoleId: null,
      ready: true,
    })),
    cantorLog: ["Everyone is seated."],
    winner: null,
    lobby: {
      fillCount: 8,
      readyCount: 8,
      required: 8,
      semiOpenHint: "",
    },
    day: {
      subphase: "vote",
      discussionEndsAtMs: null,
      voteEndsAtMs: Date.now() + 45_000,
      votesSubmitted: 3,
      votesEligible: 8,
      lastVoteTally: null,
      witchHunterVoteOpen: false,
      hagCastOpen: false,
      hagCastEndsAtMs: null,
    },
    night: {
      covenKillActive: false,
      covenVotesSubmitted: 0,
      covenVotesEligible: 0,
    },
  };
  privateState = {
    type: "private_state",
    seatIndex: 0,
    alive: true,
    roleId: "wayfarer",
    faction: "pilgrim",
    teenId: "T01",
    night: {
      stepId: null,
      legalTargets: [],
      canPass: false,
      covenAllySeatIndices: [],
      seerResult: null,
      ministerNote: null,
      covenKillVoteLocked: false,
      myCovenKillTarget: null,
    },
    day: { voteLocked: false, myVoteTarget: null },
    witchHunter: { canTakeShot: false, shotUsed: false },
    villageHag: {
      canCastOut: false,
      castLocked: false,
      castConsumed: false,
      legalTargets: [],
      myCastTarget: null,
    },
    playerJournal: [],
    confessor: { hintResult: null, revealedConfessor: null },
  };
  activeDisplayName = "Preview";
  showShell("match");
  matchChatStack.classList.remove("chat-collapsed");
  clearMatchChatLog();
  lastCantorLen = 0;
  lastPlayerJournalLen = 0;
  render();
  syncCantorFromSnapshot(publicState);
  return true;
}

installShellButtonClickSounds();

if (playerToken && lobbyId) {
  connect();
} else if (runVoteUiPreview()) {
  /* dev vote UI preview */
} else {
  showIntroShell();
  ensureUniversalChat();
}