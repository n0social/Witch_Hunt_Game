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

const phaseLabel = document.getElementById("phase-label")!;
const roleHint = document.getElementById("role-hint")!;
const readyBtn = document.getElementById("ready-btn") as HTMLButtonElement;
const cantorLog = document.getElementById("cantor-log")!;
const nightActions = document.getElementById("night-actions")!;
const dayVote = document.getElementById("day-vote")!;
const canvas = document.getElementById("room") as HTMLCanvasElement;
const lobbyDev = document.getElementById("lobby-dev")!;
const createLobbyBtn = document.getElementById("create-lobby-btn") as HTMLButtonElement;
const joinLobbyBtn = document.getElementById("join-lobby-btn") as HTMLButtonElement;
const lobbyIdInput = document.getElementById("lobby-id-input") as HTMLInputElement;
const displayNameInput = document.getElementById("display-name-input") as HTMLInputElement;
const lobbyDevMsg = document.getElementById("lobby-dev-msg")!;

let publicState: PublicEnvelope | null = null;
let privateState: PrivateEnvelope | null = null;
let socket: WebSocket | undefined;
let activeLobbyId = lobbyId;
let activePlayerToken = playerToken;
let activePlayerId = playerId;
let activeDisplayName = displayName;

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

function connect(): void {
  if (socket && socket.readyState !== WebSocket.CLOSED) {
    socket.close();
  }
  if (!activeLobbyId) {
    phaseLabel.textContent = "Create or join a lobby to play";
    lobbyDev.hidden = false;
    displayNameInput.value = activeDisplayName;
    return;
  }
  if (!activePlayerToken && !(embedDev && legacyMatchId)) {
    phaseLabel.textContent = "Join via API to get a player token";
    lobbyDev.hidden = false;
    lobbyIdInput.value = activeLobbyId;
    displayNameInput.value = activeDisplayName;
    return;
  }

  lobbyDev.hidden = true;
  socket = new WebSocket(buildWsUrl());
  socket.addEventListener("open", () => {
    phaseLabel.textContent = "Lobby — tap Ready";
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
      render();
    } else if (msg.type === "private_state") {
      privateState = msg;
      renderRole();
      renderNight();
    } else if (msg.type === "cantor_line") {
      appendLog(msg.text);
    } else if (msg.type === "error") {
      appendLog(`Error: ${msg.message}`);
    }
  });
  socket.addEventListener("close", () => {
    appendLog("Disconnected from server");
  });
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

function appendLog(text: string): void {
  const li = document.createElement("li");
  li.textContent = text;
  cantorLog.appendChild(li);
  cantorLog.scrollTop = cantorLog.scrollHeight;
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

function renderNight(): void {
  nightActions.innerHTML = "";
  nightActions.hidden = true;
  if (!publicState || publicState.phase !== "night" || !privateState?.night.stepId) return;
  if (privateState.night.legalTargets.length === 0 && !privateState.night.canPass) {
    if (privateState.night.covenAllySeatIndices.length) {
      const p = document.createElement("p");
      p.textContent = `Coven allies at seats: ${privateState.night.covenAllySeatIndices.join(", ")}`;
      nightActions.appendChild(p);
      nightActions.hidden = false;
    }
    return;
  }
  nightActions.hidden = false;
  const stepId = privateState.night.stepId;
  if (privateState.night.canPass) {
    const pass = document.createElement("button");
    pass.textContent = "Pass";
    pass.onclick = () => send({ type: "night_action", stepId, action: { kind: "pass" } });
    nightActions.appendChild(pass);
  }
  for (const seatIndex of privateState.night.legalTargets) {
    const btn = document.createElement("button");
    const name = seatLabel(seatIndex);
    btn.textContent = `Target ${name}`;
    btn.onclick = () =>
      send({ type: "night_action", stepId, action: { kind: "target", seatIndex } });
    nightActions.appendChild(btn);
  }
}

function renderDayVote(): void {
  dayVote.innerHTML = "";
  dayVote.hidden = publicState?.phase !== "day";
  if (!publicState || publicState.phase !== "day" || !privateState?.seatIndex) return;
  const me = publicState.seats[privateState.seatIndex];
  if (!me?.alive) return;
  for (const seat of publicState.seats) {
    if (!seat.alive || seat.seatIndex === privateState.seatIndex) continue;
    const btn = document.createElement("button");
    btn.textContent = `Vote ${seatLabel(seat.seatIndex)}`;
    btn.onclick = () => send({ type: "day_vote", targetSeatIndex: seat.seatIndex });
    dayVote.appendChild(btn);
  }
}

function seatLabel(seatIndex: number): string {
  const s = publicState?.seats[seatIndex];
  if (!s?.teenId) return `#${seatIndex}`;
  return TEEN_DISPLAY_NAMES[s.teenId] ?? s.teenId;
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

function render(): void {
  if (!publicState) return;
  phaseLabel.textContent = `Phase: ${publicState.phase} · Round ${publicState.round}`;
  if (publicState.winner) {
    phaseLabel.textContent += ` · Winner: ${publicState.winner.winner}`;
  }
  readyBtn.hidden = publicState.phase !== "lobby";
  renderRole();
  renderNight();
  renderDayVote();
  renderCircle();
}

connect();