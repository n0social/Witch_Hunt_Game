import type {
  PrivateEnvelope,
  PublicEnvelope,
  ServerMessage,
  TeenId,
} from "@witch-hunt/shared";
import { TEEN_DISPLAY_NAMES } from "@witch-hunt/shared";

const params = new URLSearchParams(location.search);
const playerId = params.get("playerId") ?? `dev-${Math.random().toString(36).slice(2, 8)}`;
const displayName = params.get("name") ?? `Pilgrim ${playerId.slice(-4)}`;
const matchId = params.get("matchId") ?? "dev-lobby";

const wsUrl =
  (import.meta.env.VITE_WS_URL as string | undefined) ??
  `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws?matchId=${encodeURIComponent(matchId)}&playerId=${encodeURIComponent(playerId)}`;

const phaseLabel = document.getElementById("phase-label")!;
const roleHint = document.getElementById("role-hint")!;
const readyBtn = document.getElementById("ready-btn") as HTMLButtonElement;
const cantorLog = document.getElementById("cantor-log")!;
const nightActions = document.getElementById("night-actions")!;
const dayVote = document.getElementById("day-vote")!;
const canvas = document.getElementById("room") as HTMLCanvasElement;

let publicState: PublicEnvelope | null = null;
let privateState: PrivateEnvelope | null = null;
let socket: WebSocket;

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

function connect(): void {
  socket = new WebSocket(wsUrl);
  socket.addEventListener("open", () => {
    phaseLabel.textContent = "Lobby — tap Ready";
    readyBtn.hidden = false;
    send({ type: "join", matchId, playerToken: playerId, displayName });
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
}

function send(msg: object): void {
  socket.send(JSON.stringify(msg));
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