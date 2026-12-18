import {
  DISPLAY_NAME_MAX,
  type PublicEnvelope,
  type TeenId,
  displaySeatIndex,
  stageBackgroundCoverRect,
  stageSeatPixel,
  teenSilhouetteKey,
  teenSpriteKey,
  validateDisplayName,
} from "@witch-hunt/shared";

export type MatchCircleHost = {
  canvas: HTMLCanvasElement;
  background: HTMLImageElement;
  teenColors: Record<TeenId, string>;
  getPublic: () => PublicEnvelope | null;
  getMySeatIndex: () => number | null | undefined;
};

function defaultDisplayNameForSeat(pid: string): string {
  const parsed = validateDisplayName(`Pilgrim ${pid.slice(-4)}`);
  return parsed.ok ? parsed.name : "Pilgrim";
}

function drawCanvasNametag(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  alive: boolean
): void {
  ctx.font = `bold 11px "Courier New", ui-monospace, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#120c18";
  ctx.fillStyle = alive ? "#f5ebe0" : "#7a7380";
  ctx.strokeText(text, x, y);
  ctx.fillText(text, x, y);
}

/** Circle drawing for the match screen. The socket stays in main.ts. */
export function createMatchCircle(host: MatchCircleHost) {
  const cache = new Map<string, HTMLImageElement>();

  function renderCircle(): void {
    const ctx = host.canvas.getContext("2d");
    const publicState = host.getPublic();
    if (!ctx || !publicState) return;
    const w = host.canvas.width;
    const h = host.canvas.height;
    const bgImage = host.background;
    if (bgImage.complete && bgImage.naturalWidth > 0) {
      const bg = stageBackgroundCoverRect(w, h, bgImage.naturalWidth, bgImage.naturalHeight);
      ctx.drawImage(bgImage, bg.sx, bg.sy, bg.sw, bg.sh, bg.dx, bg.dy, bg.dw, bg.dh);
    } else {
      ctx.fillStyle = "#0f0c14";
      ctx.fillRect(0, 0, w, h);
    }
    const isNight = publicState.phase === "night";
    const iw = bgImage.naturalWidth > 0 ? bgImage.naturalWidth : w;
    const ih = bgImage.naturalHeight > 0 ? bgImage.naturalHeight : h;
    const spriteH = Math.round(h * 0.132);
    let drewSprites = false;
    const inLobby = publicState.phase === "lobby";
    const mySeat = host.getMySeatIndex();

    for (let i = 0; i < publicState.seats.length; i++) {
      const seat = publicState.seats[i];
      if (!seat) continue;
      if (inLobby) {
        if (!seat.teenId && !seat.playerId) continue;
      } else if (!seat.playerId) {
        continue;
      }
      if (!seat.alive) continue;
      const engineSeat = seat.seatIndex ?? i;
      const { x, y, displaySeat } = stageSeatPixel(engineSeat, w, h, iw, ih);
      const teenId = (seat.teenId ?? "T01") as TeenId;
      const isMe = seat.seatIndex === mySeat;
      const sprite = spriteForSeatDraw(teenId, displaySeat, isNight, isMe);
      const spriteReady = teenSpriteDrawable(sprite);
      let spriteTopY = y - spriteH;
      if (spriteReady) {
        drewSprites = true;
        const ratio = spriteH / sprite.naturalHeight;
        const sw = Math.round(sprite.naturalWidth * ratio);
        spriteTopY = y - spriteH;
        ctx.drawImage(sprite, x - sw / 2, spriteTopY, sw, spriteH);
      } else {
        let fill = host.teenColors[teenId] ?? "#888";
        if (isNight && !isMe) fill = "#1a1a1a";
        ctx.beginPath();
        ctx.arc(x, y - spriteH * 0.45, 22, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.fillStyle = "#eee";
        ctx.font = "10px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(seat.teenId ?? "", x, y - spriteH * 0.45 + 4);
      }
      const nametag =
        seat.displayName?.trim() || (seat.playerId ? defaultDisplayNameForSeat(seat.playerId) : "");
      if (nametag) {
        drawCanvasNametag(ctx, nametag.slice(0, DISPLAY_NAME_MAX), x, spriteTopY - 6, true);
      }
    }

    if (!drewSprites) {
      ctx.fillStyle = "#9a8fa8";
      ctx.font = "12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Stub room — Pixel Lab sprites replace circles", w / 2, h - 12);
    }
  }

  function loadTeenSpriteAsset(path: string): HTMLImageElement {
    let img = cache.get(path);
    if (!img) {
      const el = new Image();
      el.decoding = "async";
      el.src = `/${path}`;
      el.onload = () => {
        void el.decode().then(() => renderCircle()).catch(() => renderCircle());
      };
      el.onerror = () => {
        el.dataset.loadFailed = "1";
        renderCircle();
      };
      cache.set(path, el);
      img = el;
    }
    return img;
  }

  function teenSpriteDrawable(img: HTMLImageElement): boolean {
    return img.dataset.loadFailed !== "1" && img.complete && img.naturalWidth > 0;
  }

  function spriteForSeatDraw(
    teenId: TeenId,
    displaySeat: number,
    isNight: boolean,
    isMe: boolean
  ): HTMLImageElement {
    const day = loadTeenSpriteAsset(teenSpriteKey(teenId, displaySeat));
    if (!isNight || isMe) return day;
    const silhouette = loadTeenSpriteAsset(teenSilhouetteKey(teenId, displaySeat));
    if (teenSpriteDrawable(silhouette)) return silhouette;
    return day;
  }

  function preloadDefaultCircleSprites(): void {
    for (let displaySeat = 1; displaySeat <= 8; displaySeat++) {
      loadTeenSpriteAsset(teenSpriteKey("T01", displaySeat));
    }
  }

  function preloadSpritesForSnapshot(seats: PublicEnvelope["seats"]): void {
    for (const seat of seats) {
      if (!seat.playerId) continue;
      const teenId = (seat.teenId ?? "T01") as TeenId;
      const displaySeat = displaySeatIndex(seat.seatIndex);
      loadTeenSpriteAsset(teenSpriteKey(teenId, displaySeat));
      loadTeenSpriteAsset(teenSilhouetteKey(teenId, displaySeat));
    }
  }

  return { renderCircle, preloadDefaultCircleSprites, preloadSpritesForSnapshot };
}
