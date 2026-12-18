# Playtest debug lines (copy to agent)

Use **post URL** with `?playtest=witch-hunt-online` and keep `npm run dev` open.  
Copy **every line** starting with `[WH-DEBUG]` or `[WH-DEBUG-SERVER]` when something breaks.

## Checklist → events

| # | What you test | Client events | Server events |
| --- | --- | --- | --- |
| 1 | **Sprites** | `sprite.probe.*`, `sprite.img.ok` / `sprite.img.fail` | — |
| 2 | **Global chat** | `global_chat.poll.*`, `global_chat.send.*` | `global_chat.history`, `global_chat.post` |
| 3 | **Match chat** | `match_chat.send.*`, `match_chat.line` | `match_chat.history`, `match_chat.post` |
| 4 | **Full match** | `match.phase`, `match.ready.*`, `match.action.*`, `match.win` | `match.ready`, `match.action`, `lobby.join` |
| 5 | **Screens** | `flow.screen`, `expanded.request` | — |

## Common failures

| Symptom | Look for |
| --- | --- |
| Broken seat images | `sprite.img.fail` or `sprite.probe.http_fail` (note `url`) |
| Global chat empty / error | `global_chat.bridge.*`, `global_chat.post` `ok:false`, or `PERMISSION_DENIED` in message |
| No match chat after deal | `match_chat.send.fail`, `match.phase` stuck `lobby` |
| Stuck before game | `flow.screen` never reaches `match`; `match.ready.fail` |
| Blank expanded | No `boot` with `surface:game`; `expanded.request` missing |

## One-liner for agent

Paste: all `[WH-DEBUG]*` lines from one reproduction + what you clicked (splash → enter → take seat → ready → …).