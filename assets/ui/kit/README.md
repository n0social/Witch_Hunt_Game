# Sky Pixel Lab — Witch Hunt v2 UI kit (v1 export)

Canonical paths for the **open shell** (intro / pre-lobby) and shared chrome. Room background reference lives at [`../../reference/witch-lair-room.jpg`](../../reference/witch-lair-room.jpg); `intro-room-bg.jpg` is a copy for kit bundling, `intro-room-bg-ref.jpg` symlinks the reference.

## Inventory

| File | Size (px) | Usage |
| --- | --- | --- |
| `intro-room-bg.jpg` | 552×362 | Full-bleed intro shell background (`#shell-intro`) |
| `title-plaque.png` | 166×22 | Center-top title bar; scale ~2–3× with `image-rendering: pixelated`; overlay **WITCH HUNT** text |
| `btn-play.png` | 86×30 | Intro center stack — opens lobby flow |
| `btn-settings.png` | 86×30 | Intro — stub / future settings sheet |
| `btn-quit.png` | 86×30 | Intro — stub leave |
| `btn-chat.png` | 86×30 | Chat stack toggle — sits **under** the compact chat panel |
| `wireframe-lobby-select.png` | — | Lobby browser layout reference (`#shell-lobby`) |
| `portrait-frame-circle.png` | 64×64 | **Top-left self portrait** (wireframe default); day = teen sprite inside inset |
| `portrait-frame.png` | 128×176 | Rectangular variant for lists / vote rows (optional) |
| `wireframe-play-shell.png` | 1024×683 | Layout reference (not shipped in player build) |

Client dev server serves this folder at `/ui-kit/*` via [`packages/client/public/ui-kit`](../../../packages/client/public/ui-kit) symlink.

## 9-slice / scaling notes

- **Buttons:** Capsule shape with fixed end caps; prefer **uniform scale** (2× → 172×60 logical) rather than horizontal stretch so rivets stay round.
- **Title plaque:** Horizontal bar with decorative ends; center band is visually tileable — if wider titles are needed, stretch **only** the middle ~60% or use CSS `border-image-slice` on a future sliced export.
- **Portrait circle:** Fixed aspect; inset art should be ~70% of inner diameter with `object-fit: cover`.
- **Room BG:** JPEG scales with `object-fit: cover` on viewport; native res is reference — Sky may ship 1080p+ later.

## Portrait day / night (product rules)

From [`docs/rules.md`](../../../docs/rules.md) § Online — day & night:

| Phase | Top-left portrait (`portrait-frame-circle`) |
| --- | --- |
| **Day / dawn / lobby** | Full-color **teen** sprite (placeholder tint until `assets/teens/`) |
| **Night (not your wake)** | Silhouette / darkened teen (same frame) |
| **Night (your wake window)** | **Role art** for owner only (`role_id` / `night_skin`) |
| **Eliminated** | Greyed teen; frame unchanged |

Others never see your role transform in the portrait — only silhouettes on the circle.

## Chat log panel (gap)

Sky provided **`btn-chat.png`** only. The **right-rail chat log** is composited in client CSS:

- `rgba(10, 8, 14, 0.28)` panel fill, 1px `#4a3d55` border, optional medieval **corner brackets** from legacy [`ui-medieval-kit.png`](../../reference/ui-medieval-kit.png) when a dedicated chat window export exists.

See [facebook-mafia-ui.md](../../../docs/design/references/facebook-mafia-ui.md) § right rail.

## Usage map

```text
#shell-intro
├── background: intro-room-bg.jpg (cover)
├── .intro-title → title-plaque.png + "WITCH HUNT"
├── .intro-menu → btn-play | btn-settings | btn-quit
├── .intro-portrait → portrait-frame-circle + sprite layer
#shell-lobby (lobby browser — no portrait)
├── background: intro-room-bg.jpg (cover)
├── .lobby-list → title-plaque.png rows + pixel fill text
└── .lobby-actions → Create | Play | Cancel

#shell-chat-stack (intro + lobby browser)
├── .chat-panel — title-plaque header + Global/Lobby label
└── .chat-stack-toggle → btn-chat.png

#shell-match (in-match)
├── canvas#room (sanctum)
└── .right-rail → Cantor | .chat-stack (Lobby) | Vote
```

**Chat:** `GET /ws?channel=universal` before join; match `GET /ws?lobbyId=` after join — see [implementation.md](../../../docs/implementation.md).