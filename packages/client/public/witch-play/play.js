const canvas = document.getElementById("view");
if (!canvas) throw new Error("missing #view");

const ctx = canvas.getContext("2d");

const GROUND = 430;
const DISPLAY_H = 132;
const RUN = 150;
const GRAV = 520;
const JUMP_V = -280;
const CAST_SEC = 3;

const PLAY = ["idle", "run", "jump", "cast"];

const keys = new Set();
let facing = 1;
let x = 220;
let footY = GROUND;
let vy = 0;
let grounded = true;
let mode = "idle";
let casting = false;
let castLeft = 0;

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

let manifest;
const clips = {};
try {
  manifest = await (await fetch("./gifs/manifest.json?v=3")).json();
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
  if (lastMode === name) return;
  lastMode = name;
  const clip = clips[name];
  clip.img.src = "";
  clip.img.src = clip.url;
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
}

function drawWitch() {
  const img = clips[mode].img;
  if (!img.naturalWidth) return;
  const scale = DISPLAY_H / img.naturalHeight;
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  const top = footY - dh;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), 0);
  ctx.scale(facing, 1);
  ctx.drawImage(img, Math.round(-dw / 2), Math.round(top), Math.round(dw), Math.round(dh));
  ctx.restore();
}

let last = performance.now();
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (casting) {
    castLeft -= dt;
    if (castLeft <= 0) {
      casting = false;
      lastMode = "";
      mode = grounded ? (wantsLeft() || wantsRight() ? "run" : "idle") : "jump";
    }
  }

  if (!casting) {
    if (wantsCast() && grounded) {
      casting = true;
      castLeft = CAST_SEC;
      mode = "cast";
      show("cast");
    } else if (grounded) {
      let dir = 0;
      if (wantsLeft()) dir -= 1;
      if (wantsRight()) dir += 1;
      if (dir !== 0) facing = dir;
      if (wantsJump()) {
        vy = JUMP_V;
        grounded = false;
        mode = "jump";
        show("jump");
      } else if (dir !== 0) {
        mode = "run";
        x += dir * RUN * dt;
        x = Math.max(70, Math.min(canvas.width - 70, x));
        show("run");
      } else {
        mode = "idle";
        show("idle");
      }
    }
  }

  if (!grounded && !casting) {
    vy += GRAV * dt;
    footY += vy * dt;
    if (footY >= GROUND) {
      footY = GROUND;
      vy = 0;
      grounded = true;
      lastMode = "";
      mode = wantsLeft() || wantsRight() ? "run" : "idle";
      show(mode);
    } else {
      mode = "jump";
      show("jump");
    }
  }

  drawBg();
  drawWitch();

  ctx.fillStyle = "#c8b8d0";
  ctx.font = "14px ui-monospace, monospace";
  ctx.fillText(`${mode}  ·  A/D run  Space jump  E cast`, 16, 28);

  requestAnimationFrame(tick);
}

show("idle");
requestAnimationFrame(tick);
