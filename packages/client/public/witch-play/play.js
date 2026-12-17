const canvas = document.getElementById("view");
if (!canvas) throw new Error("missing #view");

const ctx = canvas.getContext("2d");

const GROUND = 430;
const DISPLAY_H = 132;
const MOVE = 96;
const GRAV = 520;
const JUMP_V = -280;

const keys = new Set();
let facing = 1;
let x = 220;
let footY = GROUND;
let vy = 0;
let grounded = true;
let mode = "idle";
let locked = false;
let lockTimer = 0;
let idleHashLabel = "";

window.addEventListener("keydown", (e) => {
  if ([" ", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) e.preventDefault();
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

async function sha256(buf) {
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function loadVerifiedGif(spec) {
  const url = `./gifs/${spec.file}?h=${spec.sha256.slice(0, 12)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${spec.file}`);
  const buf = await res.arrayBuffer();
  const got = await sha256(buf);
  if (got !== spec.sha256) {
    throw new Error(
      `${spec.file} hash mismatch (got ${got.slice(0, 16)}…, expected v2 idle from 7z). Wrong or cached file.`
    );
  }
  if (spec.bytes && buf.byteLength !== spec.bytes) {
    throw new Error(`${spec.file} size ${buf.byteLength} != expected ${spec.bytes}`);
  }
  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = () => reject(new Error(`decode ${spec.file}`));
    img.src = URL.createObjectURL(new Blob([buf], { type: "image/gif" }));
  });
  return { img, spec };
}

let manifest;
let imgs = {};
try {
  manifest = await (await fetch("./gifs/manifest.json?v=2")).json();
  for (const [key, spec] of Object.entries(manifest.animations)) {
    const loaded = await loadVerifiedGif(spec);
    imgs[key] = loaded.img;
    if (key === "idle") idleHashLabel = spec.sha256.slice(0, 12);
  }
  const bad = manifest.forbiddenAsIdle;
  const badRes = await fetch(`./gifs/${bad.file}`);
  if (badRes.ok) {
    const badBuf = await badRes.arrayBuffer();
    const idleSpec = manifest.animations.idle;
    const idleGot = await sha256(await (await fetch(`./gifs/${idleSpec.file}?h=${idleSpec.sha256.slice(0, 12)}`)).arrayBuffer());
    if (idleGot === bad.sha256) {
      throw new Error("witch_idle.gif is still the old slow-walk bytes — replace with v2 zip idle.");
    }
  }
} catch (err) {
  ctx.fillStyle = "#1a1424";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#e8a0a0";
  ctx.font = "15px ui-monospace, monospace";
  ctx.fillText("Witch assets failed verification:", 16, 36);
  ctx.fillStyle = "#c8b8d0";
  ctx.fillText(String(err.message), 16, 64, canvas.width - 32);
  throw err;
}

let lastMode = "";

function setAnim(name) {
  if (lastMode === name) return;
  lastMode = name;
  const spec = manifest.animations[name];
  const img = imgs[name];
  img.src = `./gifs/${spec.file}?h=${spec.sha256.slice(0, 12)}&t=${performance.now()}`;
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
  const img = imgs[mode];
  if (!img?.naturalWidth) return;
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

const labels = {
  idle: "idle (v2 gif)",
  walk: "walk gif",
  jump: "jump gif",
  cast: "cast gif (F)",
  defeated: "defeated gif",
};

let last = performance.now();
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (locked) {
    lockTimer -= dt;
    if (lockTimer <= 0) {
      locked = false;
      lastMode = "";
      mode = grounded ? "idle" : "jump";
    }
  }

  if (!locked && mode !== "defeated") {
    if (keys.has("x")) {
      mode = "defeated";
      locked = true;
      lockTimer = 3;
      setAnim("defeated");
    } else if (keys.has("f") && grounded) {
      mode = "cast";
      locked = true;
      lockTimer = 3;
      setAnim("cast");
    } else if (grounded) {
      let dir = 0;
      if (wantsLeft()) dir -= 1;
      if (wantsRight()) dir += 1;
      if (dir !== 0) facing = dir;
      if (wantsJump()) {
        vy = JUMP_V;
        grounded = false;
        mode = "jump";
        setAnim("jump");
      } else if (dir !== 0) {
        mode = "walk";
        x += dir * MOVE * dt;
        x = Math.max(70, Math.min(canvas.width - 70, x));
        setAnim("walk");
      } else {
        mode = "idle";
        setAnim("idle");
      }
    }
  }

  if (!grounded) {
    vy += GRAV * dt;
    footY += vy * dt;
    if (footY >= GROUND) {
      footY = GROUND;
      vy = 0;
      grounded = true;
      if (!locked) {
        lastMode = "";
        mode = wantsLeft() || wantsRight() ? "walk" : "idle";
        setAnim(mode);
      }
    }
    if (!locked) {
      mode = "jump";
      setAnim("jump");
    }
  }

  drawBg();
  drawWitch();

  ctx.fillStyle = "#c8b8d0";
  ctx.font = "14px ui-monospace, monospace";
  ctx.fillText(
    `${labels[mode] || mode}  ·  idle sha ${idleHashLabel}  ·  A/D  Space  F  X`,
    16,
    28
  );

  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);