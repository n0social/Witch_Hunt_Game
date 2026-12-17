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
  {
    key: "cast",
    path: "./gifs/witch_casting.gif",
    img: document.getElementById("prev-cast"),
    meta: document.getElementById("meta-cast"),
  },
  {
    key: "defeated",
    path: "./gifs/witch_defeated.gif",
    img: document.getElementById("prev-defeated"),
    meta: document.getElementById("meta-defeated"),
  },
];

async function sha256(buf) {
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function loadGif(entry) {
  const bust = `v=v2`;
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
if (idleEntry.dupOf && loaded.idle) {
  try {
    const res = await fetch(idleEntry.dupOf);
    if (res.ok) {
      const b = await res.arrayBuffer();
      const same =
        b.byteLength === loaded.idle.buf.byteLength &&
        new Uint8Array(loaded.idle.buf).every((v, i) => v === new Uint8Array(b)[i]);
      const el = document.getElementById("dup-warn");
      if (same) {
        el.hidden = false;
        el.textContent =
          "Warning: witch_idle.gif still matches witch_walking_slow.gif — idle should be standing still.";
      } else {
        el.hidden = false;
        el.classList.remove("warn");
        el.style.color = "#9ad89a";
        el.textContent = "Idle and slow-walk files differ (good). Use the play test below for movement.";
      }
    }
  } catch {
    /* optional */
  }
}