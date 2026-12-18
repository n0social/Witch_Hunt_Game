# Witch Hunt — what you are testing (plain language)

There are **two different clients**:

| Where | What | How you test |
| --- | --- | --- |
| **Website** | Full game at [witchhunt.duckdns.org](https://witchhunt.duckdns.org/) | Open in a browser. **No CMD, no Devvit.** |
| **Reddit** | Game **inside a post** on **r/PlayWitchHuntOnline** | Needs `npm run dev` (Devvit playtest) + Reddit login. **This is what CMD is for.** |

CMD does **not** launch a local game window. It **uploads a dev build to Reddit** and prints a URL. You play in the **Reddit website/app**.

If Reddit playtest keeps failing, you can still ship and verify the **website** while we fix Reddit setup.

---

## Reddit playtest — one-time setup (Windows CMD)

Run each block **in order**. Stop when something errors and read the message.

### 1. Folder and dependencies

See **[DEBUG_CMD.md](./DEBUG_CMD.md)** for the full copy-paste CMD list and how to read **`[WH-DEBUG-BUILD]`** / **`[WH-DEBUG]`** lines.

```cmd
cd C:\path\to\Witch_Hunt_Game
git fetch origin
git checkout cursor/witch-hunt-docs-4676
git pull origin cursor/witch-hunt-docs-4676
git log -1 --oneline
git rev-parse --short HEAD
npm install
```

### 2. Logged in as Reddit dev?

```cmd
cd packages\devvit-app
npx devvit whoami
```

Must show your Reddit user (e.g. `TSocialNomad`). If not:

```cmd
npx devvit login
```

If prompted to finish **developer account** setup, open the link in the browser and accept terms, then run `whoami` again.

### 3. Register app + build (fixes “app doesn't exist” and missing splash.html)

```cmd
npm run register-app
```

This runs `npm run build` then `devvit init --force`.  
**Success:** no error; may open browser once.

Registered app slug is **`witch-hunt-online`** (Reddit may rename from `witch-hunt` if taken).

### 4. Subreddit

Create **r/PlayWitchHuntOnline** if needed. You must be a **moderator**. Stay **under 200 members** for playtest.

### 5. Start playtest

```cmd
npm run dev
```

**Success looks like:**

- Terminal says playtest is running (not exit code 2).
- A URL like `https://www.reddit.com/r/PlayWitchHuntOnline/?playtest=witch-hunt-online`

**Make the game post:** see [CREATE-POST.md](./CREATE-POST.md). Short version: on **r/PlayWitchHuntOnline** open **Mod Tools** → **Create Witch Hunt Online post** (not Reddit’s normal “Create Post”).

**`Updating... Error` / `Failed to prepare deployment for upgrade check`:** stop playtest (Ctrl+C), `npx devvit login`, then `npm run dev` again. If it repeats, remove the app from **r/PlayWitchHuntOnline** in [developers.reddit.com](https://developers.reddit.com) (app **witch-hunt-online**) and run `npm run dev` for a clean install.

Leave the CMD window **open** while testing.

If CMD prints **`disconnected`** right after **`connected`**, Reddit will often show a **blank grey** game area until playtest is running again. Fix:

1. Run `npm run dev` and wait for **`Playtest ready`** (do not close CMD).
2. Hard-refresh the sub or post in the browser.
3. Open a **Witch Hunt Online** custom post (mod menu → **Create Witch Hunt Online post**), not only the sub feed URL.

After `git pull`, run `npm run build` then `npm run dev` so v0.0.1.x includes the latest splash fallback (you should at least see **WITCH HUNT ONLINE / Loading…** on dark purple, not flat grey).

---

## Helper script

From `packages\devvit-app`:

```cmd
scripts\devvit-playtest-windows.cmd
```

Runs checks above and pauses on failure.

---

## Still stuck?

Copy the **exact last 15 lines** from CMD (including the error) and send them. Common cases:

- `init` / missing HTML → run `npm run register-app`, not bare `devvit init`
- `app doesn't exist` → `register-app` not run or failed
- Subreddit errors → not mod, wrong name, or sub too large
- Developer account → finish at [developers.reddit.com](https://developers.reddit.com)
- **Grey blank post** → playtest CMD closed/disconnected; or old post before latest upload — create a **new** post after a successful upload