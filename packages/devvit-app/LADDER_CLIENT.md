# Ladder client (Reddit → full game on the web)

**Decision:** Devvit is **not** chasing pixel-parity with `packages/client` (canvas stage, attic background, full vote rail at all times). It is a **ladder**: a short, polished **post-sized experience** that makes people want **Witch Hunt Online** at [witchhunt.duckdns.org](https://witchhunt.duckdns.org).

Same rules engine (`@witch-hunt/shared`) can still power a **light** table in-post when we want it; the **primary job** of the Reddit shell is discovery and handoff, not replacing the web client.

## Why not full web parity in Devvit?

| Web client | Devvit WebView |
| --- | --- |
| Wide canvas + `attic-sanctum-play.jpg` | Narrow embed, bundle/IIFE limits |
| `VoteAbilityRail` + seat grid always in match | `VoteAbilityRail` hidden when `voteAbility.panelVisible` is false (e.g. day **discussion**) |
| Site lobbies, deep URLs | One circle per post |

Trying to clone every web layout in Devvit fights the platform and duplicates maintenance. The UI lab match tab looked “chat only” during **discussion** because that is how the current Devvit match screen behaves—not because the lab was broken.

## Ladder flow (target)

```mermaid
flowchart TD
  splash[Splash in post]
  teaser[Teaser: circle + one hook]
  choice{Play here or full game?}
  light[Optional light match / demo seats]
  cta[CTA: Play Witch Hunt Online]
  web[witchhunt.duckdns.org]

  splash --> teaser
  teaser --> choice
  choice --> light
  choice --> cta
  light --> cta
  cta --> web
```

**Copy tone:** “Eight pilgrims. One circle.” → show **one** strong visual (seat ring or sprite row) → **Play full game** (opens web with UTM/subreddit context when we add it).

## What we keep building in `packages/devvit-app`

1. **UI lab** (`preview/`, `/devvit-ui-lab/` on the droplet) — compose screens at Devvit widths; **not** wired to Redis.
2. **Ladder screens** (new React routes over time) — teaser, CTA, optional trimmed loop.
3. **Shared chrome** — colors, `SeatRing`, typography from `witch-hunt.css`; pull **ideas** from web kit assets, not `main.ts` wholesale.

## What stays on the web only

- Full match stage, music, lobby browser, account/session depth.
- Long-running tables you’d run on a desktop session.

## UI lab → customizable composer (next)

- Per-page **frame width** (phone / expanded Reddit).
- **Match phase** fixtures: discussion vs vote vs night (see lab tabs).
- **Ladder teaser** mock page for CTA layout.
- Later: optional “import” of web kit images into lab presets (paths under `packages/client/public/ui-kit/`).

Deploy lab-only changes with `bash scripts/deploy/push-devvit-ui-lab.sh` — does **not** restart the droplet game server.