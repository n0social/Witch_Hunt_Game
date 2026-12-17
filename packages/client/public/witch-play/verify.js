const ASSETS = [
  {
    key: "idle",
    path: "./gifs/witch_idle.gif",
    img: document.getElementById("prev-idle"),
    meta: document.getElementById("meta-idle"),
    dupOf: "./gifs/witch_walking_slow.gif",
  },
  {
    key: "walk",
    path: "./gifs/witch_walking_slightly_faster.gif",
    img: document.getElementById("prev-walk"),
    meta: document.getElementById("meta-walk"),
  },
  {
    key: "jump",
    path: "./gifs/witch_jumping.gif",
    img: document.getElementById("prev-jump"),
    meta: document.getElementById("meta-jump"),
  },
];

async function sha256(buf) {
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function loadGif(entry) {
  const bust = `v=${Date.now()}`;
  const url = `${entry.path}?${bust}`;
  entry.img.src = url;
  const res = await fetch(url);
  const buf = await res.arrayBuffer();
  const hash = await sha256(buf);
  const sizeKb = (buf.byteLength / 1024).toFixed(1);
  entry.meta.textContent = `Loaded ${sizeKb} KiB · sha256 ${hash.slice(0, 16)}…`;
  return { buf, hash, url };
}

const loaded = {};
for (const entry of ASSETS) {
  try {
    loaded[entry.key] = await loadGif(entry);
  } catch (e) {
    entry.meta.textContent = `Failed to load: ${entry.path}`;
    entry.meta.classList.add("warn");
  }
}

const idleEntry = ASSETS[0];
if (idleEntry.dupOf) {
  try {
    const res = await fetch(idleEntry.dupOf);
    if (res.ok) {
      const b = await res.arrayBuffer();
      const same =
        loaded.idle?.buf &&
        b.byteLength === loaded.idle.buf.byteLength &&
        new Uint8Array(loaded.idle.buf).every((v, i) => v === new Uint8Array(b)[i]);
      if (same) {
        const el = document.getElementById("dup-warn");
        el.hidden = false;
        el.textContent =
          "Warning: witch_idle.gif is byte-identical to witch_walking_slow.gif. Upload a zip where idle is its own standing animation.";
      }
    }
  } catch {
    /* optional file not shipped */
  }
}

const scene = document.getElementById("scene");
const sctx = scene.getContext("2d");
sctx.fillStyle = "#1a1424";
sctx.fillRect(0, 0, scene.width, scene.height);
const groundY = Math.round(scene.height * 0.62);
const g = sctx.createLinearGradient(0, 0, 0, groundY);
g.addColorStop(0, "#0d1020");
g.addColorStop(1, "#1a2340");
sctx.fillStyle = g;
sctx.fillRect(0, 0, scene.width, groundY);
sctx.fillStyle = "#2a2430";
sctx.fillRect(0, groundY, scene.width, scene.height - groundY);
sctx.fillStyle = "#4d7354";
sctx.fillRect(0, groundY - 3, scene.width, 5);
sctx.fillStyle = "#c8b8d0";
sctx.font = "14px ui-monospace, monospace";
sctx.fillText("Character removed — verify GIFs above, then send a new .7z", 16, groundY - 12);