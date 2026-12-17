/** Graveyard Run — reference level pixel preview (placeholder art). */

const TILE = 32;
const VIEW_W = 640;
const VIEW_H = 360;

const PAL = {
  sky0: "#0d1020",
  sky1: "#1a2340",
  moon: "#e8e4d0",
  hill: "#141c18",
  hill2: "#1e2a24",
  fog: "rgba(80, 90, 110, 0.35)",
  grass: "#3d5c42",
  grassHi: "#4d7354",
  dirt: "#2a2430",
  dirtHi: "#3a3344",
  stone: "#4a4a58",
  pit: "#06040a",
  platform: "#5a5668",
  grave: "#45404f",
  tree: "#1a2818",
  fence: "#3a3530",
  witch: "#7b5cff",
  witchHat: "#2a1848",
  goblin: "#5cb85c",
  ghoul: "#8a7ab8",
  demon: "#6a1828",
  demonEye: "#ff3040",
  accent: "#c9a86c",
  label: "#c8b8d0",
};

let LEVEL;
let MANIFEST = null;
let TILESET_IMG = null;
let SEGMENTS = null;
const segmentImgs = new Map();
/** @type {"segments" | "tiles" | "blocks"} */
let artMode = "segments";

function inRange(x, a, b) {
  return x >= a && x <= b;
}

function surfaceRow(tileX) {
  if (tileX >= LEVEL.bossArenaStartTile) return LEVEL.groundRow;
  for (const [x0, x1] of LEVEL.pits) {
    if (inRange(tileX, x0, x1)) return null;
  }
  for (const p of LEVEL.platforms) {
    if (inRange(tileX, p.x0, p.x1)) return p.row;
  }
  for (const r of LEVEL.ramps) {
    if (inRange(tileX, r.x0, r.x1)) {
      const t = (tileX - r.x0) / Math.max(1, r.x1 - r.x0);
      return Math.round(r.rowStart + (r.rowEnd - r.rowStart) * t);
    }
  }
  return LEVEL.groundRow;
}

function pitAt(tileX) {
  for (const [x0, x1] of LEVEL.pits) {
    if (inRange(tileX, x0, x1)) return true;
  }
  return false;
}

/** Tile id in graveyard-tileset.png — see docs/minigame/TILESET.md */
function groundTileId(tileX) {
  if (tileX >= LEVEL.bossArenaStartTile) return 10;
  if (pitAt(tileX)) return 9;
  const row = surfaceRow(tileX);
  if (row == null) return 9;
  for (const p of LEVEL.platforms) {
    if (inRange(tileX, p.x0, p.x1)) return 6;
  }
  for (const [x0, x1] of LEVEL.pits) {
    if (tileX === x0 - 1) return 7;
    if (tileX === x1 + 1) return 8;
  }
  if (tileX === 0) return 0;
  if (tileX === LEVEL.widthTiles - 1) return 2;
  return 1;
}

function drawRect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
}

function drawTileColumn(ctx, tileX, cameraX) {
  const row = surfaceRow(tileX);
  const x = tileX * TILE - cameraX;
  if (x < -TILE || x > VIEW_W + TILE) return;

  if (useTileset && TILESET_IMG && MANIFEST) {
    const id = groundTileId(tileX);
    const meta = MANIFEST.tiles[id];
    if (meta) {
      const yOff = row != null ? (row - LEVEL.groundRow) * TILE : 0;
      ctx.drawImage(
        TILESET_IMG,
        meta.sheetX * TILE,
        meta.sheetY * TILE,
        TILE,
        TILE,
        x,
        yOff,
        TILE,
        TILE
      );
    }
    return;
  }

  const boss = tileX >= LEVEL.bossArenaStartTile;

  if (row == null) {
    drawRect(ctx, x, (LEVEL.groundRow - 2) * TILE, TILE, (LEVEL.heightTiles - LEVEL.groundRow + 2) * TILE, PAL.pit);
    return;
  }

  for (let ry = row + 1; ry < LEVEL.heightTiles; ry++) {
    const c = boss ? PAL.stone : ry === row + 1 ? PAL.dirtHi : PAL.dirt;
    drawRect(ctx, x, ry * TILE, TILE, TILE, c);
  }
  const grass = boss ? PAL.stone : PAL.grass;
  const edge = boss ? PAL.dirtHi : PAL.grassHi;
  drawRect(ctx, x, row * TILE, TILE, 4, edge);
  drawRect(ctx, x, row * TILE + 4, TILE, TILE - 4, grass);
  if (!boss && row < LEVEL.groundRow) {
    drawRect(ctx, x, row * TILE, TILE, TILE, PAL.platform);
  }
}

function drawSegmentBackground(ctx, cameraX) {
  if (!SEGMENTS) return;
  const scaleY = VIEW_H / SEGMENTS.segmentHeight;
  for (const seg of SEGMENTS.background) {
    const img = segmentImgs.get(seg.src);
    if (!img) continue;
    const x = seg.worldX - cameraX;
    const dw = seg.width ?? img.width;
    const dh = (seg.height ?? img.height) * scaleY;
    if (x + dw < 0 || x > VIEW_W) continue;
    ctx.drawImage(img, 0, 0, img.width, img.height, x, 0, dw, dh);
  }
}

function drawSegmentForeground(ctx, cameraX) {
  if (!SEGMENTS) return;
  const scaleY = VIEW_H / SEGMENTS.segmentHeight;
  const groundScreenY = SEGMENTS.groundLineY * scaleY;
  for (const fg of SEGMENTS.foreground) {
    const img = segmentImgs.get(fg.src);
    if (!img) continue;
    const x = fg.worldX - cameraX;
    let y = groundScreenY;
    if (fg.anchor === "bottom-left") y = groundScreenY - img.height * scaleY;
    const dh = img.height * scaleY;
    const dw = img.width * scaleY;
    ctx.drawImage(img, 0, 0, img.width, img.height, x, y, dw, dh);
  }
}

function drawParallax(ctx, cameraX) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, PAL.sky0);
  g.addColorStop(1, PAL.sky1);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.fillStyle = PAL.moon;
  ctx.beginPath();
  ctx.arc(VIEW_W - 72, 52, 22, 0, Math.PI * 2);
  ctx.fill();

  const scroll = cameraX * 0.25;
  ctx.fillStyle = PAL.hill;
  for (let i = -1; i < 8; i++) {
    const bx = i * 180 - (scroll % 180);
    ctx.beginPath();
    ctx.moveTo(bx, VIEW_H);
    ctx.lineTo(bx + 90, VIEW_H * 0.55);
    ctx.lineTo(bx + 180, VIEW_H);
    ctx.fill();
  }
  ctx.fillStyle = PAL.hill2;
  for (let i = -1; i < 10; i++) {
    const bx = i * 140 - (scroll * 0.5) % 140;
    ctx.fillRect(bx, VIEW_H * 0.62, 100, VIEW_H);
  }

  const wx = LEVEL.widthTiles * TILE;
  if (cameraX > wx * 0.55) {
    ctx.fillStyle = "rgba(60, 20, 30, 0.25)";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

function drawDecor(ctx, cameraX) {
  for (const d of LEVEL.decor) {
    const x = d.tileX * TILE - cameraX;
    const row = surfaceRow(d.tileX) ?? LEVEL.groundRow;
    const baseY = row * TILE;
    if (d.type === "grave") {
      drawRect(ctx, x + 8, baseY - 20, 16, 20, PAL.grave);
      drawRect(ctx, x + 6, baseY - 24, 20, 4, PAL.grave);
    } else if (d.type === "tree") {
      drawRect(ctx, x + 12, baseY - 36, 8, 36, PAL.tree);
      drawRect(ctx, x + 4, baseY - 44, 24, 12, "#243820");
    } else if (d.type === "fence") {
      for (let i = 0; i < 3; i++) {
        drawRect(ctx, x + i * 10, baseY - 28, 4, 28, PAL.fence);
      }
    } else if (d.type === "mausoleum") {
      drawRect(ctx, x - 8, baseY - 48, 48, 48, PAL.stone);
      drawRect(ctx, x + 4, baseY - 32, 24, 32, "#1a1824");
    }
  }
}

function drawEnemy(ctx, tileX, type, cameraX) {
  const row = surfaceRow(tileX);
  if (row == null) return;
  const x = tileX * TILE - cameraX + 8;
  const y = row * TILE - 24;
  const c = type === "ghoul" ? PAL.ghoul : PAL.goblin;
  drawRect(ctx, x, y, 16, 24, c);
  drawRect(ctx, x + 4, y - 6, 8, 6, c);
  if (type === "ghoul") {
    drawRect(ctx, x + 2, y + 8, 4, 4, "#1a1020");
    drawRect(ctx, x + 10, y + 8, 4, 4, "#1a1020");
  }
}

function drawWitch(ctx, tileX, cameraX) {
  const row = surfaceRow(tileX) ?? LEVEL.groundRow;
  const x = tileX * TILE - cameraX + 6;
  const y = row * TILE - 28;
  drawRect(ctx, x, y + 10, 20, 18, PAL.witch);
  drawRect(ctx, x + 2, y, 16, 12, PAL.witchHat);
  drawRect(ctx, x + 14, y + 14, 10, 4, PAL.witch);
}

function drawDemon(ctx, cameraX) {
  const cx = 310 * TILE - cameraX;
  if (cx < -200 || cx > VIEW_W + 200) return;
  const cy = 40;
  drawRect(ctx, cx - 80, cy, 160, 120, PAL.demon);
  drawRect(ctx, cx - 60, cy + 30, 36, 20, PAL.demonEye);
  drawRect(ctx, cx + 24, cy + 30, 36, 20, PAL.demonEye);
  drawRect(ctx, cx - 40, cy + 80, 80, 12, "#2a0810");
}

function drawZoneLabels(ctx, cameraX) {
  ctx.font = "10px ui-monospace, monospace";
  ctx.fillStyle = PAL.label;
  for (const z of LEVEL.zones) {
    const x = ((z.x0 + z.x1) / 2) * TILE - cameraX;
    if (x < -80 || x > VIEW_W + 80) continue;
    ctx.fillText(z.label, x - 28, 18);
  }
}

function drawCheckpoint(ctx, tileX, cameraX) {
  const x = tileX * TILE - cameraX;
  ctx.strokeStyle = "rgba(201, 168, 108, 0.45)";
  ctx.beginPath();
  ctx.moveTo(x, 24);
  ctx.lineTo(x, VIEW_H - 8);
  ctx.stroke();
}

function renderScene(ctx, cameraX, playerTileX) {
  ctx.imageSmoothingEnabled = false;

  if (artMode === "segments" && SEGMENTS) {
    drawSegmentBackground(ctx, cameraX);
    for (const cp of LEVEL.checkpoints) drawCheckpoint(ctx, cp, cameraX);
    for (const s of LEVEL.spawns) drawEnemy(ctx, s.tileX, s.type, cameraX);
    drawDemon(ctx, cameraX);
    drawWitch(ctx, playerTileX, cameraX);
    drawSegmentForeground(ctx, cameraX);
    drawZoneLabels(ctx, cameraX);
    return;
  }

  drawParallax(ctx, cameraX);
  const useTiles = artMode === "tiles";
  const prev = useTileset;
  useTileset = useTiles;
  for (let tx = 0; tx < LEVEL.widthTiles; tx++) {
    drawTileColumn(ctx, tx, cameraX);
  }
  useTileset = prev;
  for (const cp of LEVEL.checkpoints) drawCheckpoint(ctx, cp, cameraX);
  drawDecor(ctx, cameraX);
  for (const s of LEVEL.spawns) drawEnemy(ctx, s.tileX, s.type, cameraX);
  drawDemon(ctx, cameraX);
  drawWitch(ctx, playerTileX, cameraX);
  drawZoneLabels(ctx, cameraX);

  const fogStart = 90 * TILE;
  if (cameraX > fogStart - VIEW_W) {
    const a = Math.min(0.4, ((cameraX - fogStart + VIEW_W) / VIEW_W) * 0.35);
    ctx.fillStyle = `rgba(70, 80, 95, ${a})`;
    ctx.fillRect(0, VIEW_H * 0.35, VIEW_W, VIEW_H);
  }
}

function drawMinimap(mctx, cameraX, playerTileX) {
  const w = LEVEL.widthTiles;
  const h = LEVEL.heightTiles;
  const mw = mctx.canvas.width;
  const mh = mctx.canvas.height;
  const sx = mw / w;
  const sy = mh / h;
  mctx.fillStyle = PAL.sky1;
  mctx.fillRect(0, 0, mw, mh);
  for (let tx = 0; tx < w; tx++) {
    const row = surfaceRow(tx);
    const y = row ?? LEVEL.groundRow;
    mctx.fillStyle = tx >= LEVEL.bossArenaStartTile ? PAL.demon : row == null ? PAL.pit : PAL.grass;
    mctx.fillRect(tx * sx, y * sy, sx + 0.5, (h - y) * sy);
  }
  mctx.fillStyle = PAL.witch;
  mctx.fillRect(playerTileX * sx, (surfaceRow(playerTileX) ?? LEVEL.groundRow) * sy - 2, 3, 3);
  mctx.strokeStyle = PAL.accent;
  const vx0 = (cameraX / TILE) * sx;
  const vw = (VIEW_W / TILE) * sx;
  mctx.strokeRect(vx0, 0, vw, mh);
}

async function loadImage(url) {
  const img = new Image();
  img.src = url;
  await new Promise((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error(`failed ${url}`));
  });
  return img;
}

async function loadTileset() {
  try {
    const manRes = await fetch(new URL("./assets/tileset-manifest.json", import.meta.url));
    MANIFEST = await manRes.json();
    TILESET_IMG = await loadImage(new URL("./assets/graveyard-tileset.png", import.meta.url).href);
  } catch {
    MANIFEST = null;
    TILESET_IMG = null;
  }
}

async function loadSegments() {
  try {
    const res = await fetch(new URL("./assets/level-01-segments.json", import.meta.url));
    SEGMENTS = await res.json();
    const urls = new Set();
    for (const s of SEGMENTS.background) urls.add(s.src);
    for (const f of SEGMENTS.foreground) urls.add(f.src);
    for (const src of urls) {
      segmentImgs.set(src, await loadImage(new URL(`./assets/${src}`, import.meta.url).href));
    }
  } catch {
    SEGMENTS = null;
    segmentImgs.clear();
    artMode = "blocks";
  }
}

export async function mountLevelPreview(mountNode) {
  const res = await fetch(new URL("./level-01.json", import.meta.url));
  LEVEL = await res.json();
  await Promise.all([loadTileset(), loadSegments()]);

  mountNode.innerHTML = `
    <div class="mgpv-shell">
      <header class="mgpv-header pixel-text">
        <strong>Graveyard Run</strong> — stitched segment images (BG + FG) over layout data
      </header>
      <canvas class="mgpv-canvas" width="${VIEW_W}" height="${VIEW_H}" aria-label="Level preview"></canvas>
      <canvas class="mgpv-minimap" width="360" height="24" aria-label="Minimap"></canvas>
      <div class="mgpv-controls pixel-text">
        <label>Scroll <input type="range" class="mgpv-slider" min="0" max="${LEVEL.widthTiles * TILE - VIEW_W}" value="0" /></label>
        <span class="mgpv-hint">A/D or ←/→ · tile <span class="mgpv-tile">0</span></span>
        <button type="button" class="mgpv-btn">Auto-scroll</button>
        <label>Art
          <select class="mgpv-art-mode">
            <option value="segments" selected>Segment images (BG + FG)</option>
            <option value="tiles">32px tileset</option>
            <option value="blocks">Layout blocks only</option>
          </select>
        </label>
      </div>
    </div>
  `;

  const canvas = mountNode.querySelector(".mgpv-canvas");
  const mcanvas = mountNode.querySelector(".mgpv-minimap");
  const ctx = canvas.getContext("2d");
  const mctx = mcanvas.getContext("2d");
  const slider = mountNode.querySelector(".mgpv-slider");
  const tileEl = mountNode.querySelector(".mgpv-tile");
  const autoBtn = mountNode.querySelector(".mgpv-btn");
  const artSelect = mountNode.querySelector(".mgpv-art-mode");
  if (!SEGMENTS) {
    artMode = TILESET_IMG ? "tiles" : "blocks";
    artSelect.value = artMode;
    const segOpt = artSelect.querySelector('option[value="segments"]');
    if (segOpt) segOpt.disabled = true;
  }
  artSelect?.addEventListener("change", () => {
    artMode = artSelect.value;
  });

  let cameraX = 0;
  let playerTileX = LEVEL.playerSpawnTileX;
  let autoScroll = false;

  function frame() {
    const maxCam = LEVEL.widthTiles * TILE - VIEW_W;
    if (autoScroll) {
      cameraX = Math.min(maxCam, cameraX + 1.2);
      if (cameraX >= maxCam) cameraX = 0;
      slider.value = String(cameraX);
    }
    playerTileX = Math.round((cameraX + VIEW_W * 0.25) / TILE);
    renderScene(ctx, cameraX, playerTileX);
    drawMinimap(mctx, cameraX, playerTileX);
    tileEl.textContent = String(playerTileX);
    requestAnimationFrame(frame);
  }

  slider.addEventListener("input", () => {
    cameraX = Number(slider.value);
  });

  autoBtn.addEventListener("click", () => {
    autoScroll = !autoScroll;
    autoBtn.textContent = autoScroll ? "Stop scroll" : "Auto-scroll";
  });

  window.addEventListener("keydown", (e) => {
    const maxCam = LEVEL.widthTiles * TILE - VIEW_W;
    if (e.key === "a" || e.key === "A" || e.key === "ArrowLeft") cameraX = Math.max(0, cameraX - TILE * 2);
    if (e.key === "d" || e.key === "D" || e.key === "ArrowRight") cameraX = Math.min(maxCam, cameraX + TILE * 2);
    slider.value = String(cameraX);
  });

  mcanvas.addEventListener("click", (e) => {
    const r = mcanvas.getBoundingClientRect();
    const tx = ((e.clientX - r.left) / r.width) * LEVEL.widthTiles;
    cameraX = Math.max(0, Math.min(LEVEL.widthTiles * TILE - VIEW_W, tx * TILE - VIEW_W / 2));
    slider.value = String(cameraX);
  });

  requestAnimationFrame(frame);
}