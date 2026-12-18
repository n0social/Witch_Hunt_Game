const canvas = document.getElementById("view");
const fx = document.getElementById("fx");
const boss = document.getElementById("boss");
const ui = document.getElementById("ui");
const witch = document.getElementById("witch");
if (!canvas || !fx || !boss || !ui || !witch) throw new Error("missing stage");

const ctx = canvas.getContext("2d");
const fxCtx = fx.getContext("2d");
const bossCtx = boss.getContext("2d");
const uiCtx = ui.getContext("2d");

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

const FOOT_ROW = { idle: 582, run: 582, cast: 542, jump: 555 };
const PATH_ROW = 468;
const GRASS_ROW = 298;
const MINISTER_X = 170;

function loadLayer(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(src));
    img.src = src;
  });
}

function keyNearBlack(img, threshold = 16) {
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const x = c.getContext("2d");
  x.drawImage(img, 0, 0);
  const data = x.getImageData(0, 0, c.width, c.height);
  const d = data.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i] <= threshold && d[i + 1] <= threshold && d[i + 2] <= threshold) d[i + 3] = 0;
  }
  x.putImageData(data, 0, 0);
  return c;
}

const sky = await loadLayer("./layers/sky.jpg?v=1");
const background = keyNearBlack(await loadLayer("./layers/background.jpg?v=1"));
const ground = keyNearBlack(await loadLayer("./layers/ground.jpg?v=1"), 8);
const ministerClosed = keyNearBlack(await loadLayer("./boss/minister-closed.png?v=1"), 12);
const ministerOpen = keyNearBlack(await loadLayer("./boss/minister-open.png?v=1"), 12);
const fireballImg = keyNearBlack(await loadLayer("./fx/fireball.png?v=1"), 12);

const FONT = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  3: ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
};

const COUNTDOWN = [
  { text: "READY", hold: 0.8, gap: 0.34 },
  { text: "3", hold: 0.62, gap: 0.28 },
  { text: "2", hold: 0.62, gap: 0.28 },
  { text: "1", hold: 0.62, gap: 0.28 },
];

let phase = "countdown";
let stepI = 0;
let stepT = 0;
let showing = true;
let fade = 0;
const FADE_DUR = 1.15;
let mouth = "closed";
let mouthT = 0.85;
let bob = 0;
let hp = 5;
let iframe = 0;
let castCd = 0;
let ministerFlash = 0;
const fireballs = [];
const beams = [];

function drawPixelText(text, cx, top, scale) {
  uiCtx.fillStyle = "#f3ecdf";
  const gap = Math.round(scale * 0.7);
  const glyphW = 5 * scale;
  const total = text.length * glyphW + (text.length - 1) * gap;
  let left = Math.round(cx - total / 2);
  for (const ch of text) {
    const rows = FONT[ch];
    if (!rows) continue;
    for (let gy = 0; gy < rows.length; gy++) {
      for (let gx = 0; gx < 5; gx++) {
        if (rows[gy][gx] === "1") uiCtx.fillRect(left + gx * scale, top + gy * scale, scale, scale);
      }
    }
    left += glyphW + gap;
  }
}

function ministerAlpha() {
  if (phase === "fade") return Math.min(1, fade / FADE_DUR);
  if (phase === "fight" || phase === "down") return 1;
  return 0;
}

function ministerFaceLeft() {
  return 693 * (canvas.width / 1280) + MINISTER_X;
}

function spawnBeams() {
  const count = 1 + (Math.random() < 0.55 ? 1 : 0);
  const maxX = Math.max(140, ministerFaceLeft() - 50);
  for (let i = 0; i < count; i++) {
    beams.push({
      x: 70 + Math.random() * (maxX - 70),
      w: 28 + Math.random() * 16,
      t: 0,
      life: 0.78,
      hit: false,
    });
  }
}

function spawnFireball() {
  fireballs.push({ x: x + 36, y: footY - 78, vx: 540 });
}

function drawBg() {
  ctx.fillStyle = "#070b18";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sky, 0, 0, canvas.width, canvas.height);
  const scale = canvas.width / background.width;
  const top = GROUND - PATH_ROW * scale;
  ctx.drawImage(background, 0, top, background.width * scale, background.height * scale);
  const groundTop = GROUND - GRASS_ROW * scale;
  ctx.drawImage(ground, 0, groundTop, ground.width * scale, ground.height * scale);

  fxCtx.clearRect(0, 0, fx.width, fx.height);
  fxCtx.imageSmoothingEnabled = false;
  for (const beam of beams) {
    const striking = beam.t > 0.4;
    const auraW = beam.w;
    const coreW = beam.w * 0.42;
    fxCtx.fillStyle = striking ? "rgba(92, 28, 150, 0.42)" : "rgba(64, 18, 110, 0.22)";
    fxCtx.fillRect(beam.x - auraW / 2, 0, auraW, GROUND);
    if (striking) {
      fxCtx.fillStyle = "#241038";
      fxCtx.fillRect(beam.x - coreW / 2, 0, coreW, GROUND);
      fxCtx.fillStyle = "#6b2d96";
      fxCtx.fillRect(beam.x - coreW * 0.28, 0, coreW * 0.56, GROUND);
    }
  }
  for (const ball of fireballs) {
    const bh = 36;
    const bw = bh * (fireballImg.width / fireballImg.height);
    fxCtx.drawImage(fireballImg, ball.x - bw * 0.7, ball.y - bh / 2, bw, bh);
  }

  bossCtx.clearRect(0, 0, boss.width, boss.height);
  bossCtx.imageSmoothingEnabled = false;
  const alpha = ministerAlpha();
  if (alpha > 0) {
    const face = mouth === "open" ? ministerOpen : ministerClosed;
    const mScale = canvas.width / face.width;
    const bobY = Math.sin(bob * 1.7) * 12 + (mouth === "open" ? -6 : 0);
    bossCtx.save();
    bossCtx.globalAlpha = alpha;
    bossCtx.drawImage(face, MINISTER_X, bobY, face.width * mScale, face.height * mScale);
    if (ministerFlash > 0) {
      bossCtx.globalCompositeOperation = "lighter";
      bossCtx.globalAlpha = alpha * Math.min(1, ministerFlash * 5);
      bossCtx.drawImage(face, MINISTER_X, bobY, face.width * mScale, face.height * mScale);
    }
    bossCtx.restore();
  }

  uiCtx.clearRect(0, 0, ui.width, ui.height);
  if (phase === "countdown" && showing) {
    const label = COUNTDOWN[stepI].text;
    const textScale = label.length > 1 ? 14 : 22;
    const blockH = 7 * textScale;
    drawPixelText(label, canvas.width / 2, canvas.height * 0.34 - blockH / 2, textScale);
  }
  if (phase === "fight" || phase === "down") {
    for (let i = 0; i < 5; i++) {
      uiCtx.fillStyle = i < hp ? "#c44040" : "#3a2428";
      uiCtx.fillRect(18 + i * 22, 18, 16, 16);
    }
  }
}

function placeWitch() {
  const pre = clips[mode].img;
  if (!pre.naturalWidth) return;
  const scale = DISPLAY_H / pre.naturalHeight;
  const dw = pre.naturalWidth * scale;
  const dh = pre.naturalHeight * scale;
  const footRow = FOOT_ROW[mode] ?? 582;
  const inset = dh * (1 - footRow / pre.naturalHeight);
  const view = canvas.clientWidth / canvas.width;
  witch.style.width = `${dw * view}px`;
  witch.style.height = `${dh * view}px`;
  witch.style.left = `${(x - dw / 2) * view}px`;
  witch.style.top = `${(footY - dh + inset) * view}px`;
  witch.style.filter = iframe > 0 && Math.floor(iframe * 16) % 2 === 0 ? "brightness(2.4)" : "none";
  witch.style.transform = facing < 0 ? "scaleX(-1)" : "scaleX(1)";
}

let last = performance.now();
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  bob += dt;
  iframe = Math.max(0, iframe - dt);
  castCd = Math.max(0, castCd - dt);
  ministerFlash = Math.max(0, ministerFlash - dt);

  if (phase === "countdown") {
    const step = COUNTDOWN[stepI];
    stepT += dt;
    if (showing && stepT >= step.hold) {
      showing = false;
      stepT = 0;
    } else if (!showing && stepT >= step.gap) {
      stepI += 1;
      stepT = 0;
      showing = true;
      if (stepI >= COUNTDOWN.length) phase = "fade";
    }
  } else if (phase === "fade") {
    fade += dt;
    if (fade >= FADE_DUR) {
      phase = "fight";
      mouth = "closed";
      mouthT = 0.7 + Math.random() * 0.4;
    }
  } else if (phase === "fight") {
    mouthT -= dt;
    if (mouthT <= 0) {
      if (mouth === "closed") {
        mouth = "open";
        mouthT = 0.38 + Math.random() * 0.22;
        spawnBeams();
      } else {
        mouth = "closed";
        mouthT = 0.62 + Math.random() * 0.55;
      }
    }
  }

  const alive = phase !== "down";
  let dir = 0;
  if (alive && wantsLeft()) dir -= 1;
  if (alive && wantsRight()) dir += 1;
  if (dir !== 0) facing = dir;

  if (alive && grounded && wantsJump()) {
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
    } else if (alive) {
      show("jump");
    }
  }

  if (alive && wantsCast() && castCd <= 0) {
    castCd = 0.42;
    spawnFireball();
  }

  const rightLimit = phase === "fight" || phase === "fade" ? ministerFaceLeft() - 24 : canvas.width - 70;
  if (grounded && alive) {
    if (dir !== 0) {
      x += dir * RUN * dt;
      show(wantsCast() ? "cast" : "run");
    } else if (wantsCast()) {
      show("cast");
    } else {
      show("idle");
    }
  }
  x = Math.max(70, Math.min(rightLimit, x));

  for (const ball of fireballs) ball.x += ball.vx * dt;
  for (let i = fireballs.length - 1; i >= 0; i--) {
    const ball = fireballs[i];
    if (ball.x > canvas.width + 40) fireballs.splice(i, 1);
    else if (ministerAlpha() > 0.85 && ball.x > ministerFaceLeft() && ball.y < GROUND - 30) {
      ministerFlash = 0.15;
      fireballs.splice(i, 1);
    }
  }

  for (let i = beams.length - 1; i >= 0; i--) {
    const beam = beams[i];
    beam.t += dt;
    const striking = beam.t > 0.4 && beam.t < beam.life;
    if (striking && !beam.hit && iframe <= 0 && Math.abs(beam.x - x) < beam.w / 2 + 26) {
      beam.hit = true;
      hp -= 1;
      iframe = 0.7;
      if (hp <= 0) {
        phase = "down";
        mouth = "open";
        witch.src = "./gifs/witch_defeated.gif?v=1";
        lastMode = "defeated";
      }
    }
    if (beam.t >= beam.life) beams.splice(i, 1);
  }

  drawBg();
  placeWitch();
  requestAnimationFrame(tick);
}

show("idle");
requestAnimationFrame(tick);
