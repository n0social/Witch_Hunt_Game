import type {
  PrivateEnvelope,
  PublicEnvelope,
  ServerMessage,
  TeenId,
} from "@witch-hunt/shared";
import { TEEN_DISPLAY_NAMES } from "@witch-hunt/shared";

const params = new URLSearchParams(location.search);
const embedDev = params.get("embed") === "dev";
const legacyMatchId = params.get("matchId");
const stored = loadLobbySession();

const lobbyId =
  params.get("lobbyId") ?? stored?.lobbyId ?? legacyMatchId ?? null;
const playerToken = params.get("playerToken") ?? stored?.playerToken ?? null;
const playerId =
  params.get("playerId") ??
  stored?.playerId ??
  `dev-${Math.random().toString(36).slice(2, 8)}`;
const displayName =
  params.get("name") ?? stored?.displayName ?? `Pilgrim ${playerId.slice(-4)}`;

const apiBase = (import.meta.env.VITE_API_URL as string | undefined) ?? "";

const phaseBannerText = document.getElementById("phase-banner-text")!;
const countdownEl = document.getElementById("countdown")!;
const phaseLabel = document.getElementById("phase-label")!;
const roleHint = document.getElementById("role-hint")!;
const readyBtn = document.getElementById("ready-btn") as HTMLButtonElement;
const cantorLog = document.getElementById("cantor-log")!;
const nightActions = document.getElementById("night-actions")!;
const canvas = document.getElementById("room") as HTMLCanvasElement;
const shellIntro = document.getElementById("shell-intro")!;
const shellMatch = document.getElementById("shell-match")!;
const introPlayBtn = document.getElementById("intro-play-btn") as HTMLButtonElement;
const introSettingsBtn = document.getElementById("intro-settings-btn") as HTMLButtonElement;
const introQuitBtn = document.getElementById("intro-quit-btn") as HTMLButtonElement;
const introChatBtn = document.getElementById("intro-chat-btn") as HTMLButtonElement;
const introChatRail = document.getElementById("intro-chat-rail")!;
const introChatClose = document.getElementById("intro-chat-close") as HTMLButtonElement;
const introChatLog = document.getElementById("intro-chat-log")!;
const introPortraitFill = document.getElementById("intro-portrait-fill")!;
const matchPortraitFill = document.getElementById("match-portrait-fill")!;
const lobbyDevDialog = document.getElementById("lobby-dev-dialog") as HTMLDialogElement;
const matchRightRail = document.getElementById("match-right-rail")!;
const matchChatToggle = document.getElementById("match-chat-toggle") as HTMLButtonElement;
const matchChatCollapse = document.getElementById("match-chat-collapse") as HTMLButtonElement;
const voteRail = document.getElementById("vote-rail")!;

const createLobbyBtn = document.getElementById("create-lobby-btn") as HTMLButtonElement;
const joinLobbyBtn = document.getElementById("join-lobby-btn") as HTMLButtonElement;
const lobbyIdInput = document.getElementById("lobby-id-input") as HTMLInputElement;
const displayNameInput = document.getElementById("display-name-input") as HTMLInputElement;
const lobbyDevMsg = document.getElementById("lobby-dev-msg")!;

const voteSeatList = document.getElementById("vote-seat-list")!;
const voteStatus = document.getElementById("vote-status")!;
const voteSubmitBtn = document.getElementById("vote-submit-btn") as HTMLButtonElement;
const voteAbstainBtn = document.getElementById("vote-abstain-btn") as HTMLButtonElement;
const voteTallyPanel = document.getElementById("vote-tally")!;
const voteTallyList = document.getElementById("vote-tally-list")!;

let publicState: PublicEnvelope | null = null;
let privateState: PrivateEnvelope | null = null;
let socket: WebSocket | undefined;
let activeLobbyId = lobbyId;
let activePlayerToken = playerToken;
let activePlayerId = playerId;
let activeDisplayName = displayName;

/** Pending selection before confirm (vote subphase only) */
let pendingVoteTarget: number | null | undefined = undefined;

let countdownTimer: ReturnType<typeof setInterval> | null = null;
let lastCantorLen = 0;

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

function buildWsUrl(): string {
  const explicit = import.meta.env.VITE_WS_URL as string | undefined;
  if (explicit) return explicit;
  const q = new URLSearchParams();
  if (!activeLobbyId) throw new Error("lobbyId missing");
  q.set("lobbyId", activeLobbyId);
  if (activePlayerToken) q.set("playerToken", activePlayerToken);
  else if (embedDev && legacyMatchId) q.set("playerId", activePlayerId);
  const proto = location.protocol === "https:" ? "wss" : "ws";
  return `${proto}://${location.host}/ws?${q.toString()}`;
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
      return "Dealing roles";
    case "dawn":
      return "Dawn";
    case "night":
      return "Night";
    case "day":
      if (publicState.day.subphase === "vote") return "Voting";
      return "Day discussion";
    case "ended":
      return publicState.winner
        ? `Game over — ${publicState.winner.winner} win`
        : "Game over";
    default:
      return String(publicState.phase);
  }
}

function showIntroShell(): void {
  shellIntro.hidden = false;
  shellMatch.hidden = true;
}

function showMatchShell(): void {
  shellIntro.hidden = true;
  shellMatch.hidden = false;
}

function openLobbyDialog(): void {
  displayNameInput.value = activeDisplayName;
  if (activeLobbyId) lobbyIdInput.value = activeLobbyId;
  lobbyDevDialog.showModal();
}

function toggleIntroChat(open?: boolean): void {
  const next = open ?? introChatRail.hidden;
  introChatRail.hidden = !next;
}

function connect(): void {
  if (socket && socket.readyState !== WebSocket.CLOSED) {
    socket.close();
  }
  if (!activeLobbyId) {
    showIntroShell();
    phaseBannerText.textContent = "Lobby";
    phaseLabel.textContent = "Create or join a lobby to play";
    displayNameInput.value = activeDisplayName;
    return;
  }
  if (!activePlayerToken && !(embedDev && legacyMatchId)) {
    showIntroShell();
    phaseBannerText.textContent = "Lobby";
    phaseLabel.textContent = "Join via API to get a player token";
    lobbyIdInput.value = activeLobbyId;
    displayNameInput.value = activeDisplayName;
    openLobbyDialog();
    return;
  }

  showMatchShell();
  socket = new WebSocket(buildWsUrl());
  socket.addEventListener("open", () => {
    phaseBannerText.textContent = "Lobby";
    phaseLabel.textContent = `Round — tap Ready when seated`;
    readyBtn.hidden = false;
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
      render();
    } else if (msg.type === "private_state") {
      privateState = msg;
      renderRole();
      renderNight();
      renderDayVote();
    } else if (msg.type === "cantor_line") {
      appendLog(msg.text);
    } else if (msg.type === "phase_tick") {
      if (publicState && publicState.phase === msg.phase) {
        if (msg.endsAtMs !== null && publicState.phase === "day") {
          if (publicState.day.subphase === "vote") {
            publicState.day.voteEndsAtMs = msg.endsAtMs;
          } else {
            publicState.day.discussionEndsAtMs = msg.endsAtMs;
          }
        }
        updateCountdown();
        updatePhaseBanner();
      }
    } else if (msg.type === "error") {
      appendLog(`Error: ${msg.message}`);
    }
  });
  socket.addEventListener("close", () => {
    appendLog("Disconnected from server");
  });
}

function syncCantorFromSnapshot(msg: PublicEnvelope): void {
  if (msg.cantorLog.length > lastCantorLen) {
    for (let i = lastCantorLen; i < msg.cantorLog.length; i++) {
      appendLog(msg.cantorLog[i], false);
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

createLobbyBtn.addEventListener("click", async () => {
  lobbyDevMsg.textContent = "Creating…";
  try {
    const created = await apiPost<{ lobbyId: string }>("/api/lobbies");
    lobbyIdInput.value = created.lobbyId;
    lobbyDevMsg.textContent = `Lobby ${created.lobbyId} — tap Join`;
  } catch (e) {
    lobbyDevMsg.textContent = String(e);
  }
});

introPlayBtn.addEventListener("click", () => openLobbyDialog());

introSettingsBtn.addEventListener("click", () => {
  appendIntroChatLine("Settings — audio & controls coming soon.");
  toggleIntroChat(true);
});

introQuitBtn.addEventListener("click", () => {
  if (window.confirm("Quit Witch Hunt?")) {
    window.close();
    location.href = "about:blank";
  }
});

introChatBtn.addEventListener("click", () => toggleIntroChat(true));
introChatClose.addEventListener("click", () => toggleIntroChat(false));

matchChatToggle.addEventListener("click", () => {
  matchRightRail.classList.remove("chat-collapsed");
});
matchChatCollapse.addEventListener("click", () => {
  matchRightRail.classList.add("chat-collapsed");
});

function appendIntroChatLine(text: string): void {
  const li = document.createElement("li");
  li.textContent = text;
  introChatLog.appendChild(li);
  introChatLog.scrollTop = introChatLog.scrollHeight;
}

joinLobbyBtn.addEventListener("click", async () => {
  const id = lobbyIdInput.value.trim() || activeLobbyId;
  const name = displayNameInput.value.trim() || activeDisplayName;
  if (!id) {
    lobbyDevMsg.textContent = "Enter a lobby id";
    return;
  }
  lobbyDevMsg.textContent = "Joining…";
  try {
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
    lobbyDevMsg.textContent = `Seat ${joined.seatIndex} — connecting…`;
    lobbyDevDialog.close();
    connect();
  } catch (e) {
    lobbyDevMsg.textContent = String(e);
  }
});

function send(msg: object): void {
  socket?.send(JSON.stringify(msg));
}

readyBtn.addEventListener("click", () => {
  send({ type: "ready" });
  readyBtn.disabled = true;
});

voteSubmitBtn.addEventListener("click", () => {
  if (pendingVoteTarget === undefined || privateState?.day.voteLocked) return;
  send({ type: "day_vote", targetSeatIndex: pendingVoteTarget });
  pendingVoteTarget = undefined;
});

voteAbstainBtn.addEventListener("click", () => {
  if (privateState?.day.voteLocked) return;
  pendingVoteTarget = null;
  send({ type: "day_vote", targetSeatIndex: null });
  pendingVoteTarget = undefined;
});

function appendLog(text: string, scroll = true): void {
  const li = document.createElement("li");
  li.textContent = text;
  cantorLog.appendChild(li);
  if (scroll) {
    cantorLog.scrollTop = cantorLog.scrollHeight;
  }
}

function renderRole(): void {
  if (!privateState?.roleId) {
    roleHint.textContent = publicState?.lobby.semiOpenHint ?? "";
    return;
  }
  roleHint.textContent = `Your role: ${privateState.roleId} (${privateState.faction}) · ${privateState.teenId}`;
  if (privateState.night.seerResult) {
    const t = privateState.night.seerResult;
    roleHint.textContent += ` · Seer saw seat ${t.targetSeatIndex}: ${t.faction}`;
  }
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
    case "bulwark":
      return "Shield a seat";
    default:
      return "Night action";
  }
}

function renderNight(): void {
  nightActions.innerHTML = "";
  nightActions.hidden = true;
  if (!publicState || publicState.phase !== "night" || !privateState?.night.stepId) return;

  const { roleId, night } = privateState;
  if (!roleId) return;

  if (night.legalTargets.length === 0 && !night.canPass) {
    if (night.covenAllySeatIndices.length) {
      nightActions.hidden = false;
      const h = document.createElement("h3");
      h.textContent = "Coven meet";
      nightActions.appendChild(h);
      const p = document.createElement("p");
      p.className = "muted";
      const names = night.covenAllySeatIndices.map((i) => seatLabel(i)).join(", ");
      p.textContent = `Allies: ${names}`;
      nightActions.appendChild(p);
    }
    return;
  }

  nightActions.hidden = false;
  const title = document.createElement("h3");
  title.textContent = nightActionTitle(roleId, night.stepId);
  nightActions.appendChild(title);

  const grid = document.createElement("div");
  grid.className = "action-grid";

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
        : roleId === "witch"
          ? "Mark"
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

  if (night.seerResult) {
    const reveal = document.createElement("p");
    reveal.className = "muted";
    reveal.textContent = `Last vision: ${seatLabel(night.seerResult.targetSeatIndex)} is ${night.seerResult.faction}`;
    nightActions.appendChild(reveal);
  }
}

function renderDayVote(): void {
  voteSeatList.innerHTML = "";
  voteRail.hidden = true;
  voteTallyPanel.hidden = true;
  voteTallyList.innerHTML = "";

  if (!publicState || publicState.phase !== "day") {
    pendingVoteTarget = undefined;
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

  if (publicState.day.subphase !== "vote") return;

  const meIdx = privateState?.seatIndex;
  const me = meIdx !== null && meIdx !== undefined ? publicState.seats[meIdx] : null;
  const voteLocked = privateState?.day.voteLocked ?? false;
  const myVote = privateState?.day.myVoteTarget;

  if (!me?.alive) {
    voteRail.hidden = true;
    voteStatus.textContent = "You have been cast out — you cannot vote.";
    return;
  }

  voteRail.hidden = false;

  for (const seat of publicState.seats) {
    if (!seat.alive) continue;
    if (seat.seatIndex === meIdx) continue;

    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    const teen = seat.teenId ?? "—";
    const name = seat.displayName ?? seatLabel(seat.seatIndex);
    btn.innerHTML = `<span><span class="seat-teen">${teen}</span> ${name}</span>`;
    const selected =
      voteLocked && myVote === seat.seatIndex
        ? true
        : !voteLocked && pendingVoteTarget === seat.seatIndex;
    if (selected) btn.classList.add("selected");
    btn.disabled = voteLocked;
    btn.onclick = () => {
      pendingVoteTarget = seat.seatIndex;
      renderDayVote();
    };
    li.appendChild(btn);
    voteSeatList.appendChild(li);
  }

  voteSubmitBtn.disabled = voteLocked || typeof pendingVoteTarget !== "number";
  voteAbstainBtn.disabled = voteLocked;

  if (voteLocked) {
    const targetLabel =
      myVote === null
        ? "abstained"
        : myVote !== undefined
          ? seatLabel(myVote)
          : "submitted";
    const { votesSubmitted, votesEligible } = publicState.day;
    voteStatus.textContent =
      votesSubmitted >= votesEligible
        ? `You voted (${targetLabel}). Tally pending…`
        : `You voted (${targetLabel}). Waiting for others… (${votesSubmitted}/${votesEligible})`;
  } else if (pendingVoteTarget !== undefined && pendingVoteTarget !== null) {
    voteStatus.textContent = `Selected: ${seatLabel(pendingVoteTarget)} — confirm to lock in.`;
  } else {
    voteStatus.textContent = "Tap a pilgrim, then confirm — or abstain.";
  }
}

function seatLabel(seatIndex: number): string {
  const s = publicState?.seats[seatIndex];
  if (!s?.teenId) return `#${seatIndex}`;
  const name = TEEN_DISPLAY_NAMES[s.teenId] ?? s.teenId;
  return s.displayName ? `${name} (${s.displayName})` : name;
}

function renderCircle(): void {
  const ctx = canvas.getContext("2d");
  if (!ctx || !publicState) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = "#0f0c14";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#4a3d55";
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 140, 0, Math.PI * 2);
  ctx.stroke();

  const seats = publicState.seats.filter((s) => s.teenId);
  const n = seats.length || 8;
  const isNight = publicState.phase === "night";

  for (let i = 0; i < n; i++) {
    const seat = seats[i] ?? publicState.seats[i];
    if (!seat) continue;
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    const x = w / 2 + Math.cos(angle) * 140;
    const y = h / 2 + Math.sin(angle) * 140;
    const teenId = seat.teenId ?? "T01";
    const isMe = seat.seatIndex === privateState?.seatIndex;
    let fill = TEEN_COLORS[teenId as TeenId] ?? "#888";
    if (!seat.alive) fill = "#444";
    else if (isNight && !isMe) fill = "#1a1a1a";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (isMe) {
      ctx.strokeStyle = "#c9a86c";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.lineWidth = 1;
    }
    ctx.fillStyle = seat.alive ? "#eee" : "#666";
    ctx.font = "10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(seat.teenId ?? "", x, y + 4);
    if (seat.displayName) {
      ctx.fillText(seat.displayName.slice(0, 8), x, y + 36);
    }
  }

  ctx.fillStyle = "#9a8fa8";
  ctx.font = "12px sans-serif";
  ctx.fillText("Stub room — Pixel Lab sprites replace circles", w / 2, h - 12);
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
  const teenId = (privateState?.teenId ??
    publicState?.seats[privateState?.seatIndex ?? 0]?.teenId ??
    "T01") as TeenId;
  el.className = "intro-portrait-fill";
  for (const c of portraitClassesForPhase()) {
    el.classList.add(c);
  }
  if (!el.classList.contains("is-ghost") && !el.classList.contains("is-role") && !el.classList.contains("is-night-silhouette")) {
    el.style.background = TEEN_COLORS[teenId] ?? "#6b8cce";
  } else {
    el.style.background = "";
  }
}

function renderPortraitSlots(): void {
  applyPortraitFill(introPortraitFill);
  applyPortraitFill(matchPortraitFill);
}

function render(): void {
  if (!publicState) return;
  updatePhaseBanner();
  startCountdown();
  phaseLabel.textContent = `Round ${publicState.round}${
    publicState.winner ? ` · Winner: ${publicState.winner.winner}` : ""
  }`;
  readyBtn.hidden = publicState.phase !== "lobby";
  if (publicState.phase !== "day" || publicState.day.subphase !== "vote") {
    pendingVoteTarget = undefined;
  }
  renderRole();
  renderNight();
  renderDayVote();
  renderCircle();
  renderPortraitSlots();
}

introPortraitFill.style.background = TEEN_COLORS.T01;
showIntroShell();
connect();