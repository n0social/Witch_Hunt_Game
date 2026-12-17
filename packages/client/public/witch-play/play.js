const canvas = document.getElementById("view");
if (canvas) {
  const ctx = canvas.getContext("2d");

  const GROUND = 430;
  const DISPLAY_H = 132;
  const MOVE = 96;
  const GRAV = 520;
  const JUMP_V = -280;

  const ANIM = {
    idle: "witch_idle.gif",
    walk: "witch_walking_slightly_faster.gif",
    jump: "witch_jumping.gif",
    cast: "witch_casting.gif",
    defeated: "witch_defeated.gif",
  };

  const keys = new Set();
  let facing = 1;
  let x = 220;
  let footY = GROUND;
  let vy = 0;
  let grounded = true;
  let mode = "idle";
  let locked = false;
  let lockTimer = 0;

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

  function loadGif(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(file));
      img.src = `./gifs/${file}?v=v2`;
    });
  }

  const imgs = {};
  try {
    await Promise.all(
      Object.entries(ANIM).map(async ([key, file]) => {
        imgs[key] = await loadGif(file);
      })
    );
  } catch (err) {
    ctx.fillStyle = "#e8a0a0";
    ctx.font = "16px ui-monospace, monospace";
    ctx.fillText("Failed to load GIF: " + err.message, 16, 40);
    throw err;
  }

  let lastMode = "";
  function restartGifIfNeeded(name) {
    if (lastMode === name) return;
    lastMode = name;
    const file = ANIM[name];
    const img = imgs[name];
    img.src = `./gifs/${file}?t=${performance.now()}`;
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
    idle: "idle gif",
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
        mode = grounded ? "idle" : "jump";
        lastMode = "";
      }
    }

    if (!locked && mode !== "defeated") {
      if (keys.has("x")) {
        mode = "defeated";
        locked = true;
        lockTimer = 3;
        restartGifIfNeeded("defeated");
      } else if (keys.has("f") && grounded) {
        mode = "cast";
        locked = true;
        lockTimer = 3;
        restartGifIfNeeded("cast");
      } else if (grounded) {
        let dir = 0;
        if (wantsLeft()) dir -= 1;
        if (wantsRight()) dir += 1;
        if (dir !== 0) facing = dir;
        if (wantsJump()) {
          vy = JUMP_V;
          grounded = false;
          mode = "jump";
          restartGifIfNeeded("jump");
        } else if (dir !== 0) {
          mode = "walk";
          x += dir * MOVE * dt;
          x = Math.max(70, Math.min(canvas.width - 70, x));
        } else {
          mode = "idle";
        }
        if (mode === "idle" || mode === "walk") restartGifIfNeeded(mode);
      }
    }

    if (!grounded) {
      vy += GRAV * dt;
      footY += vy * dt;
      if (footY >= GROUND) {
        footY = GROUND;
        vy = 0;
        grounded = true;
        if (!locked && mode === "jump") {
          mode = wantsLeft() || wantsRight() ? "walk" : "idle";
          lastMode = "";
          restartGifIfNeeded(mode);
        }
      }
      if (!locked) mode = "jump";
    }

    drawBg();
    drawWitch();

    ctx.fillStyle = "#c8b8d0";
    ctx.font = "14px ui-monospace, monospace";
    ctx.fillText(`${labels[mode] || mode}  ·  A/D move  Space jump  F cast  X defeated`, 16, 28);

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}