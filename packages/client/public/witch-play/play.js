const canvas = document.getElementById("view");
const ctx = canvas.getContext("2d");

const GROUND = 430;
const DISPLAY_H = 132;
const MOVE = 96;

const keys = new Set();
let facing = 1;
let x = 220;
let y = GROUND;
let mode = "idle";
let frame = 0;
let acc = 0;
let jumpLeft = 0;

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

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(src));
    img.src = src;
  });
}

const meta = await (await fetch("./clips/clips.json?v=stand")).json();
const sheets = {};
for (const key of Object.keys(meta)) {
  sheets[key] = await loadImage("./clips/" + meta[key].file + "?v=stand");
}

function hop(index) {
  const airStart = 3;
  const airEnd = 15;
  if (index < airStart || index > airEnd) return 0;
  const t = (index - airStart) / (airEnd - airStart);
  return Math.sin(t * Math.PI) * 110;
}

function draw(which, index, footY) {
  const clip = meta[which];
  const img = sheets[which];
  const i = index % clip.count;
  const info = clip.frames[i];
  const scale = DISPLAY_H / clip.frameH;
  const dw = clip.frameW * scale;
  const dh = clip.frameH * scale;
  const top = footY - info.foot * scale;
  const left = x - info.cx * scale;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(left + dw / 2), 0);
  ctx.scale(facing, 1);
  ctx.drawImage(
    img,
    i * clip.frameW,
    0,
    clip.frameW,
    clip.frameH,
    Math.round(-dw / 2),
    Math.round(top),
    Math.round(dw),
    Math.round(dh)
  );
  ctx.restore();
}

let last = performance.now();
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  let dir = 0;
  if (wantsLeft()) dir -= 1;
  if (wantsRight()) dir += 1;

  if (dir !== 0) facing = dir;
  if (mode !== "jump") {
    if (wantsJump()) {
      mode = "jump";
      frame = 0;
      acc = 0;
    } else if (dir !== 0) {
      if (mode !== "walk") {
        mode = "walk";
        frame = 0;
        acc = 0;
      }
    } else {
      if (mode !== "idle") {
        mode = "idle";
        frame = 0;
        acc = 0;
      }
    }
  }

  if (dir !== 0) {
    x += dir * MOVE * dt;
    x = Math.max(70, Math.min(canvas.width - 70, x));
  }

  if (mode === "idle") frame = 0;
  const clip = meta[mode];
  acc += mode === "idle" ? 0 : dt * 1000;
  while (mode !== "idle" && acc >= clip.ms) {
    acc -= clip.ms;
    frame += 1;
    if (mode === "jump" && frame >= clip.count) {
      mode = "idle";
      frame = 0;
      acc = 0;
      break;
    }
    if (mode !== "jump") frame %= clip.count;
  }

  const foot = mode === "jump" ? GROUND - hop(frame) : GROUND;

  ctx.fillStyle = "#1a1424";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#2a2430";
  ctx.fillRect(0, GROUND, canvas.width, canvas.height - GROUND);
  ctx.fillStyle = "#4d7354";
  ctx.fillRect(0, GROUND - 4, canvas.width, 6);

  draw(mode, Math.min(frame, meta[mode].count - 1), foot);

  ctx.fillStyle = "#c8b8d0";
  ctx.font = "14px ui-monospace, monospace";
  const label = mode === "jump" ? "jump" : mode === "walk" ? (facing < 0 ? "walk back" : "walk") : "idle";
  ctx.fillText(label + "  ·  frame " + (frame + 1), 16, 28);
  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
