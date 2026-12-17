# Fun-sized client (Reddit Devvit)

**Product idea:** Ship a complete Witch Hunt experience **inside a Reddit post**, not a port of every pixel of witchhunt.duckdns.org. Same **game** (`@witch-hunt/shared`); a dedicated **client** tuned for Devvit’s WebView, identity, and bundle limits.

Think **full game, smaller shell** — not a demo that hides rules.

---

## Two clients, one rules engine

```mermaid
flowchart LR
  shared["@witch-hunt/shared\nMatchEngine + protocol"]
  web["Full web client\npackages/client"]
  fun["Fun-sized client\npackages/devvit-app"]
  droplet["Droplet server\nWebSocket"]
  devvit["Devvit server\nRedis + realtime"]

  shared --> web
  shared --> fun
  web --> droplet
  fun --> devvit
```

| Layer | Full web | Fun-sized (Reddit) |
| --- | --- | --- |
| Rules & messages | `@witch-hunt/shared` | Same |
| Transport | `MatchTransport` → WebSocket | `MatchTransport` → Devvit `/api` + realtime |
| UI | `main.ts` (stage, rails, music) | React: `splash.tsx`, `game.tsx` |
| Lobby scope | Site-wide lobbies / URLs | **One circle per post** |
| Identity | Session JWT | Reddit username + display name |

---

## What “fun-sized” includes (target)

Everything a Reddit table needs to finish a match:

- Splash → join circle → ready → full day/night loop, votes, abilities, match chat
- Win overlay, leave match, settings (name, mute)
- Optional **global chat bridge** to the website’s universal room (server-side HTTP; not iframe)
- Teen seat sprites (already synced into `public/assets/teens`)

## What we intentionally trim or simplify

| Full web | Fun-sized |
| --- | --- |
| Full-width stage, side rails, lobby music UX | Compact vertical layout, inline embed height |
| Multi-tab guard, deep URL/session flows | Single post context |
| Site navigation, account pages | Mod menu create-post only |
| Cross-match site features | Per-post Redis engine |
| Largest asset / audio surface | Menu/chat SFX; music optional later |

We can still **match the vibe** (colors, typography, sprite circle, vote rail) without copying every layout breakpoint from `main.ts`.

---

## How we build it (no wrapping)

1. Keep **`packages/devvit-app`** as the fun-sized app — its own React UI, Devvit server, build pipeline (IIFE WebView bundle).
2. When the web client gains a feature that changes **rules**, add it to **`@witch-hunt/shared`** once; wire both transports.
3. When the web client gains a **visual** feature, reimplement the fun-sized equivalent in Devvit (or later extract `@witch-hunt/ui` if both need the same component).
4. Use the web client as a **reference**, not a dependency.

---

## Current status

- **Working:** playtest, splash, join/ready, match loop, simplified UI, global chat bridge (with `http.domains`).
- **Next (fun-sized polish):** lobby/circle layout closer to web, night/hint polish, ability affordances — still within embed constraints.

See also [REDDIT_UI_PARITY.md](./REDDIT_UI_PARITY.md) for technical constraints (WebView, HTTP, WebSocket).