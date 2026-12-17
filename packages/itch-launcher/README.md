# itch.io launcher (link to live game)

itch.io **HTML** projects must include at least one **`index.html`** in the uploaded zip. You do **not** need to re-host the full game on itch.

Witch Hunt Online runs on **[https://witchhuntonline.duckdns.org/](https://witchhuntonline.duckdns.org/)** (droplet + WebSockets). This folder is a **tiny launcher page** itch serves; **Play now** sends players to the real site.

## Why not embed the game in an iframe?

Production sets **`X-Frame-Options: DENY`** (see `packages/server/src/security/http-security.ts`). Browsers will block `witchhuntonline.duckdns.org` inside itch’s iframe. A **link / new tab** is the correct approach unless you later add an explicit `Content-Security-Policy: frame-ancestors` allowlist for itch.io only.

You do **not** need a separate game package or itch-specific server build.

## Upload steps

1. Zip **only** `index.html` (or run `npm run pack` in this folder).
2. On [itch.io](https://itch.io) → **Create new project**.
3. **Kind of project:** **HTML**.
4. Upload the zip.
5. Check **This file will be played in the browser** (players see the launcher, then click through to the site).
6. In the project **description**, repeat the link: `https://witchhuntonline.duckdns.org/`.
7. Optional: set **External links** / community links to the same URL.

### itch.io fields that confuse people

| itch asks for | What to do |
| --- | --- |
| HTML file | Upload this zip’s `index.html` |
| “Play in browser” | Yes — launcher loads; game runs on DuckDNS after click |
| Executable / APK | Not used |

## Pack zip locally

```bash
cd packages/itch-launcher
npm run pack
```

Upload `dist/witch-hunt-online-itch.zip`.

## UTM tracking

The launcher appends `?utm_source=itch.io&utm_medium=launcher&utm_campaign=witch_hunt_online` so you can spot itch traffic in analytics later (if you add them on the web side).