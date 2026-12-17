# Minigame witch GIF checklist

Before wiring gameplay again, confirm these three files in your `.7z`:

| Role | Expected filename | Must look like |
| --- | --- | --- |
| **Idle** | `witch_idle.gif` | Feet planted; little or no leg travel (breath/hair only is fine). |
| **Move** | `witch_walking_slightly_faster.gif` | Clear walk cycle when played as a GIF. |
| **Jump** | `witch_jumping.gif` | Crouch → air → land. |

Do **not** ship `witch_walking_slow.gif` as idle if it is the same bytes as idle (previous upload was duplicate).

Optional later:

- `witch_casting.gif` — fireball cast (not movement)
- Boss / props under `assets/minigame/`

## Verify in browser

https://witchhuntonline.duckdns.org/witch-play/

Shows each GIF playing natively (no sprite sheet). Character code is removed until files are confirmed.

## Repo paths after upload

```
assets/minigame/player/gifs/witch_idle.gif
assets/minigame/player/gifs/witch_walking_slightly_faster.gif
assets/minigame/player/gifs/witch_jumping.gif
```

Copied to `packages/client/public/witch-play/gifs/` on build.