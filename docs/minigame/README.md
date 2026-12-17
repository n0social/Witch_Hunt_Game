# Graveyard Run — Reddit mini-game (design reference)

Sidescroller teaser for **Witch Hunt Online**: one graveyard level, skill-based combat, scripted loss to the demon, possession stinger, then credits CTA to the full web game.

**Canonical web URL (credits + CTA):** [https://witchhuntonline.duckdns.org/](https://witchhuntonline.duckdns.org/)

**Devvit implementation context:** [devvit-research-implementation/](../devvit-research-implementation/) (build/upload) · [LADDER_CLIENT.md](../../packages/devvit-app/LADDER_CLIENT.md) (Reddit → web ladder)

---

## Documents

| Doc | Purpose |
| --- | --- |
| [GAME_DESIGN.md](./GAME_DESIGN.md) | Controls, fantasy, enemies, boss, ending, credits copy, audio mood |
| [LEVEL_DESIGN.md](./LEVEL_DESIGN.md) | One-level layout, zones, spawn tables, boss arena, pacing (implementable numbers) |
| [ART_AND_LEVEL_IMAGES.md](./ART_AND_LEVEL_IMAGES.md) | How to produce graveyard art: **one long image vs tiles vs hybrid** (recommended) |
| [LAYER_CONCEPTS.md](./LAYER_CONCEPTS.md) | Painted **sky / background / dirt** concept stills |
| [LEVEL_SEGMENTS.md](./LEVEL_SEGMENTS.md) | How full images stitch along the level |
| [TILESET.md](./TILESET.md) | Optional **32×32** collision / prototype sheet |
| [ASSET_CHECKLIST.md](./ASSET_CHECKLIST.md) | Witch **idle / walk / jump** GIFs before gameplay wiring |

## Example level (view in browser)

Placeholder **32×32 tile** layout from [LEVEL_DESIGN.md](./LEVEL_DESIGN.md):

- **Live:** [https://witchhuntonline.duckdns.org/minigame-preview/](https://witchhuntonline.duckdns.org/minigame-preview/) (after deploy)
- **Source:** [`packages/minigame-preview/`](../../packages/minigame-preview/)

---

## Working title

**Graveyard Run** (internal name; marketing can change)

---

## Asset ownership

| Asset class | Owner | Notes |
| --- | --- | --- |
| Witch, goblin, ghoul, demon face, VFX (fireball, beams) | **Sky / art pipeline** | Spritesheets + animation frames |
| Level environment | **Hybrid** | Tileset + parallax chunks (see ART doc); layout from [LEVEL_DESIGN.md](./LEVEL_DESIGN.md) |
| UI / credits typography | **Brand** | Same 8-bit / pixel font as Witch Hunt Online UI (ship as `.woff2` / bitmap font in mini-game bundle) |