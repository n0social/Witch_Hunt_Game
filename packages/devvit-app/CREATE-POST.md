# Create the game post on Reddit (playtest)

Playtest (`npm run dev`) **does not** drop a post on the sub feed by itself. You need a **custom post** created by the app.

## Prerequisites

- **Playtest ready** in CMD (leave the window open).
- Logged-in Reddit user is a **moderator** of **r/PlayWitchHuntOnline**.
- App **witch-hunt-online** is **installed** on that sub (playtest does this on success).

## Create or restore the post (moderator)

1. Open **https://www.reddit.com/r/PlayWitchHuntOnline** (new Reddit).
2. Open **Mod Tools** (or the sub header **⋯** menu).
3. Find **Apps** / **Installed apps** → **Witch Hunt Online** (or scroll mod menu items).
4. Tap **Create Witch Hunt Online post**.
5. Reddit should toast **Witch Hunt Online post created** and open the new post.

If you see a red toast with `Could not create post: …`, copy that text — it is the server error.

## First install

When the app is installed fresh on the sub, **onAppInstall** also tries to create the welcome post. If you removed the only post, use the mod menu step above (menu always creates a **new** post).

## Not the game

- **https://www.reddit.com/r/PlayWitchHuntOnline/?playtest=witch-hunt-online** — sub + playtest tunnel only; not a game post.
- Normal **Create Post** in Reddit creates a text/link post, **not** the Devvit custom post.

## Reinstall app on the sub

[developers.reddit.com](https://developers.reddit.com) → **witch-hunt-online** → uninstall from **PlayWitchHuntOnline**, then run `npm run dev` again and use the mod menu once install finishes.

## After uninstall or archiving the sub

**Archived subreddit:** Reddit limits posting and mod tools on archived communities. **Unarchive** first: r/PlayWitchHuntOnline → **Mod Tools** → **Community settings** → turn off **Archive posts** (wording may vary), or use a different playtest sub (&lt;200 members, you are mod) and set `dev.subreddit` in `devvit.json` / `npm run dev -- YourSubName`.

**App uninstalled:** Playtest alone does not always re-add the app after a manual uninstall.

1. [developers.reddit.com](https://developers.reddit.com) → your apps → **witch-hunt-online** → **Install** → choose **r/PlayWitchHuntOnline** (playtest / development install).
2. On Windows, from `packages\devvit-app`: `npm run dev` (wait for **Playtest ready**).
3. As mod on the **unarchived** sub: **Mod Tools** → **Create Witch Hunt Online post**.

You do not need the old post; install + mod menu creates a fresh one.