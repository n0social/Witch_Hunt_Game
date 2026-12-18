const canvas = document.getElementById("view");
const witch = document.getElementById("witch");
if (!canvas || !witch) throw new Error("missing stage");

const ctx = canvas.getContext("2d");

const GROUND = 430;
const DISPLAY_H = 132;
const RUN = 150;
const GRAV = 520;
const JUMP_V = -280;

const PLAY = ["idle", "run", "jump", "cast"];

const keys = new Set();
let facing = 1;
let x = 220;
let footY = GROUND;
let vy = 0;
let grounded = true;
let mode = "idle";

window.addEventListener("keydown", (e) => {
  if ([" ", "ArrowUp", "ArrowLeft", "ArrowRight", "e", "E"].includes(e.key)) e.preventDefault();
  keys.add(e.key.toLowerCase());
  if (e.code === "Space") keys.add(" ");
});
window.addEventListener("keyup", (e) => {
  keys.delete(e.key.toLowerCase());
  if (e.code === "Space") keys.delete(" ");
});

function wantsLeft() {
  return keys.has("a") || keys.has("arrowleft");
}
function wantsRight() {
  return keys.has("d") || keys.has("arrowright");
}
function wantsJump() {
  return keys.has(" ") || keys.has("w") || keys.has("arrowup");
}
function wantsCast() {
  return keys.has("e");
}

async function sha256(buf) {
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function loadVerifiedGif(spec) {
  const res = await fetch(`./gifs/${spec.file}?h=${spec.sha256.slice(0, 12)}`);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${spec.file}`);
  const buf = await res.arrayBuffer();
  const got = await sha256(buf);
  if (got !== spec.sha256 || (spec.bytes && buf.byteLength !== spec.bytes)) {
    throw new Error(`${spec.file} is not the v2 file`);
  }
  const url = URL.createObjectURL(new Blob([buf], { type: "image/gif" }));
  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = () => reject(new Error(`decode ${spec.file}`));
    img.src = url;
  });
  return { img, url };
}

const clips = {};
try {
  const manifest = await (await fetch("./gifs/manifest.json?v=10")).json();
  for (const key of PLAY) {
    const spec = manifest.animations[key];
    if (!spec) throw new Error(`manifest missing ${key}`);
    clips[key] = await loadVerifiedGif(spec);
  }
} catch (err) {
  ctx.fillStyle = "#1a1424";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#e8a0a0";
  ctx.font = "15px ui-monospace, monospace";
  ctx.fillText(String(err.message), 16, 40);
  throw err;
}

let lastMode = "";

function show(name) {
  mode = name;
  if (lastMode === name) return;
  lastMode = name;
  witch.src = clips[name].url;
}

function drawBg() {
  ctx.fillStyle = "#1a1424";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const g = ctx.createLinearGradient(0, 0, 0, GROUND);
  g.addColorStop(0, "#0d1020");
  g.addColorStop(1, "#1a2340");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, GROUND);
  ctx.fillStyle = "#2a2430";
  ctx.fillRect(0, GROUND, canvas.width, canvas.height - GROUND);
  ctx.fillStyle = "#4d7354";
  ctx.fillRect(0, GROUND - 4, canvas.width, 6);
  ctx.fillStyle = "#c8b8d0";
  ctx.font = "14px ui-monospace, monospace";
  ctx.fillText(`${mode} gif  ·  A/D run  Space jump  hold E to cast and keep moving`, 16, 28);
}

function placeWitch() {
  const pre = clips[mode].img;
  if (!pre.naturalWidth) return;
  const scale = DISPLAY_H / pre.naturalHeight;
  const dw = pre.naturalWidth * scale;
  const dh = pre.naturalHeight * scale;
  const view = canvas.clientWidth / canvas.width;
  witch.style.width = `${dw * view}px`;
  witch.style.height = `${dh * view}px`;
  witch.style.left = `${(x - dw / 2) * view}px`;
  witch.style.top = `${(footY - dh) * view}px`;
  witch.style.transform = facing < 0 ? "scaleX(-1)" : "scaleX(1)";
}

let last = performance.now();
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  let dir = 0;
  if (wantsLeft()) dir -= 1;
  if (wantsRight()) dir += 1;
  if (dir !== 0) facing = dir;

  if (grounded && wantsJump()) {
    vy = JUMP_V;
    grounded = false;
  }

  if (!grounded) {
    vy += GRAV * dt;
    footY += vy * dt;
    if (footY >= GROUND) {
      footY = GROUND;
      vy = 0;
      grounded = true;
    } else {
      show("jump");
    }
  }

  if (grounded) {
    if (dir !== 0) {
      x += dir * RUN * dt;
      x = Math.max(70, Math.min(canvas.width - 70, x));
      show(wantsCast() ? "cast" : "run");
    } else if (wantsCast()) {
      show("cast");
    } else {
      show("idle");
    }
  }

  drawBg();
  placeWitch();
  requestAnimationFrame(tick);
}

show("idle");
requestAnimationFrame(tick);
