# Minigame level preview (Graveyard Run)

Interactive **placeholder pixel** view of the reference graveyard level (`level-01.json`). Use this to see pits, platforms, zones, enemy markers, and boss arena before final art lands.

## View locally

```bash
cd packages/minigame-preview
npx --yes serve -p 5199 .
```

Open http://localhost:5199/

## View on production (after client deploy)

https://witchhuntonline.duckdns.org/minigame-preview/

## Controls

- **Slider** or **A/D** / **←/→** — scroll along the level  
- **Minimap** click — jump camera  
- **Auto-scroll** — tour the full ~360-tile width  

## Regenerate placeholder tiles

```bash
python3 assets/minigame/render_graveyard_tileset.py
```

Outputs sheet + `tile_grass_left_cap.png` (first-map tile) — see [docs/minigame/TILESET.md](../../docs/minigame/TILESET.md).

## Sync into web client build

From the top-level clone:

```bash
npm run copy:minigame-preview -w @witch-hunt/client
```

This copies into `packages/client/public/minigame-preview/` for Vite `vite build`.