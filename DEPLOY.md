# Deploying Hello, This Is Kevin — GitHub → Railway

This folder is the complete game packaged to run on a normal web host.
One process serves the game page **and** runs the multiplayer server —
shared rooms (up to 4 operators per world), the shared news wire, chat,
markets, the federal investigation, all of it. Nothing about the game
changes.

You do **not** need to edit any code. Railway reads the settings
straight from this folder (`Dockerfile`, `railway.json`, `package.json`).

**Before you start, know these three things:**

1. **The game needs a persistent disk, or rooms reset.** Every room,
   operator, chat and news wire lives in one database file. Railway
   deletes a service's files when it restarts *unless* you attach a
   volume in the steps below. Do that step — it's the one people skip
   and regret. (What survives a restart is stated plainly at the
   bottom of this file.)
2. **No API keys.** Unlike most games there is nothing to configure
   beyond the storage path: the game's free-text judging is a built-in
   rules engine, not an AI service. If a step below ever asks you for
   an API key, you're on the wrong screen. (One *optional* password of
   your own choosing — `STATS_PASSWORD`, for your private player
   counter — is covered in Step 2 and at the bottom of this file.)
3. **Two games, one account — yes.** A GitHub account holds as many
   repos as you like, and a Railway account holds as many services as
   you like. Consequences and Kevin deploy as two repos → two Railway
   services → two public links, side by side, no interference. The
   steps below are per game; repeat them for the other folder when
   you're ready.

---

## Step 1 — Create the GitHub repo

1. Sign in at **github.com** (the free account is enough).
2. Click **+ → New repository**. Name it `hello-this-is-kevin`.
   Public or private both work; leave every other setting at its
   default and click **Create repository**.
3. On the new repo page, click **uploading an existing file** and drag
   in **the contents of this folder** — everything: `server.ts`,
   `package.json`, `bun.lock`, `Dockerfile`, `railway.json`,
   `render.yaml`, `.env.example`, and the folders `game/`, `lib/`,
   `shim-sdk/`, `shim-privileged/`, `public/`, `drizzle/`,
   `client-src/`.
   - Skip `node_modules/` if it's present — the host installs its own.
   - GitHub's web uploader refuses more than 100 files at once in some
     browsers; if it complains, upload in two or three batches (folders
     keep their names) and commit each batch.
4. Click **Commit changes**. The repo is now the game's home — every
   future update is just re-uploading the changed files here.

## Step 2 — Connect the repo in Railway

1. Go to **railway.com** and sign in (GitHub login is fine).
2. Click **New Project → Deploy from GitHub repo** and pick
   `hello-this-is-kevin`.
3. Railway detects the `Dockerfile` in the repo automatically. The
   build and start commands come from it — you don't type either.
4. **Attach storage (don't skip):** open the service → **Settings →
   Volumes → New Volume**, mount path: `/data`.
5. **Set variables:** service → **Variables** tab → add:
   - `DATA_DIR` = `/data` (required)
   - `STATS_PASSWORD` = a password **you pick** (optional — this turns
     on your private player counter at `https://<your-domain>/stats`;
     see "Owner stats page" at the bottom of this file. Leave it out
     entirely if you don't want the page — it won't exist.)
   - Do **not** set `PORT` — Railway provides it, and the server reads it.
6. Wait for the deploy to go green.

## Step 3 — Generate the public domain

1. Service → **Settings → Networking → Generate Domain**.
2. That `*.up.railway.app` address is your public game link — the one
   you hand to testers.

## Step 4 — Smoke-test the public URL

Open the link on your phone, then check each of these before inviting
anyone:

1. The lobby loads. Create your operator and **create a room** — you
   get a 5-letter room code.
2. On a **second device or a private/incognito window**, open the same
   link, create a different operator, and **join with the code**. Both
   devices should show 2 operators on the floor.
3. Host taps **Start season**. On the host device, open **Phone**,
   pick any lead, and **place a call** — pick lines until it resolves.
4. Send a message in the **group chat** from the second device; it
   should appear on the host device within a few seconds.
5. Optional but worth it: restart the service (Railway → service →
   **⋯ → Restart**) and reopen the link — your room and operators
   should still be there. That's the volume doing its job.

If all five pass, the deployment is live. Send testers the link and
the room code; they make their own operators.

---

## Host requirements (what this build actually needs)

| Requirement | Value |
|---|---|
| Runtime | Bun 1.x (the Dockerfile uses `oven/bun:1`; there is no Node build step — Bun runs the TypeScript source directly) |
| Build step | `bun install --production`, then the Dockerfile copies the folder as-is. The client in `public/` is already built — hosts never rebuild it |
| Port | Binds `0.0.0.0:$PORT` (host-provided; 3000 locally) |
| Health check | `GET /healthz` → `{"ok":true}` (already wired in `railway.json`) |
| Env vars | `DATA_DIR` (plus host-set `PORT`, and optional `STATS_PASSWORD`). Full list in `.env.example` |
| Storage | One SQLite file, `kevin.db`, in `DATA_DIR`. 1 GB volume is generous |

## Storage model — what survives a host restart

- **With the volume attached and `DATA_DIR` pointing at it:
  everything survives** — rooms, operators and their saves, chat, the
  news wire, the KEVIN1 one-redemption registry. A restart, redeploy
  or crash loses nothing; the game clock is lazy (it advances from
  elapsed real time when someone next opens the room), so a world
  that sat through a restart simply catches up, capped at 3 game days
  per catch-up.
- **Without a volume (or with `DATA_DIR` pointing anywhere else): the
  database lives in the container's throwaway filesystem and is wiped
  on every restart/redeploy** — all rooms and operators vanish and the
  game starts empty. Testers *will* hit restarts; attach the volume.
- Each player's session (their room code + operator token) lives in
  their own browser's local storage, not on the server — a tester who
  clears their browser data needs the room code again and rejoins as a
  new operator.

## Environment variables (the whole list)

| Variable | Required | What it does |
|---|---|---|
| `PORT` | set by host | The port the server listens on. Never set it yourself on Railway/Render. |
| `DATA_DIR` | yes, on a volume | Folder holding `kevin.db` — every room and save. Must match the attached volume's mount path. Default `./data`. |
| `STATS_PASSWORD` | no | A password **you** pick. Set it and the owner-only player counter exists at `/stats`; leave it unset and that page does not exist at all. |

No other configuration exists. There are no secrets baked into this
package — the stats password lives only in the host's variables, never
in any file here.

## Owner stats page (the player counter)

Only you, the owner, can see this. It is **not linked anywhere in the
game** — players will never find it; you reach it by typing the address
yourself: `https://<your-domain>/stats`.

- **Off by default.** If `STATS_PASSWORD` is not set, `/stats` returns
  404 — the page simply does not exist.
- **To turn it on:** set `STATS_PASSWORD` in the service's Variables
  tab to a password you pick, then redeploy/restart. Open `/stats`,
  enter the password, and you'll see plain counts pulled from the
  game's own saved data: operators ever created, rooms ever created,
  new operators today (Eastern), new operators in the last 7 days, and
  operators active in the last 24 hours — plus the date/time the
  numbers were pulled. Counts only: no operator names, no room codes,
  nothing personal.
- **A wrong password shows "Wrong password." and nothing else** — no
  counts, no hints.
- The totals reach back to the first room ever created on that server:
  they are counted from the saved operators and rooms themselves, so
  players who joined before this feature existed are included.

## Running it on your own machine first (optional)

With [Bun](https://bun.sh) installed, from this folder:

```
bun install
bun run server.ts
```

Then open http://localhost:3000. The server prints its address and
creates `./data/kevin.db` on first boot.

## What's in this folder

- `public/` — the built game (the exact production build players get).
- `game/` — the game's server code, byte-for-byte the files the Muse
  version runs (`actions.ts`, `act.ts`, `engine.ts`, `tick.ts`,
  `content.ts`, `personas_sp.ts`, `schema.ts`, …).
- `server.ts` — the standalone host: serves `public/`, answers the
  game's action calls at `POST /actions`, serves the owner-only
  `/stats` page when `STATS_PASSWORD` is set, binds `0.0.0.0:$PORT`,
  and serializes action calls so two operators in one room can never
  interleave a read-modify-write of the shared world.
- `lib/ctx.ts` — the standalone database (SQLite via the game's own
  migrations in `drizzle/`).
- `shim-sdk/` — a tiny stand-in for the Muse platform package the game
  imports, so the unmodified game code runs anywhere.
- `shim-privileged/` — the stand-in for the generated `@space/privileged`
  descriptors (the STATS_PASSWORD check), wired to the same handlers in
  `game/privileged.ts`.
- `client-src/` — the game's full client source, kept for reference.
  To change how the game *plays or looks*, edit it in Muse and
  re-export; this package deploys the build, it doesn't rebuild it.
- `Dockerfile`, `render.yaml`, `railway.json` — host settings, ready.

## Render instead (optional)

This folder also carries a `render.yaml` blueprint: **New → Blueprint**
at render.com, pick the repo, and Render sets up the service *and* its
disk (`/var/data`, with `DATA_DIR` preset) for you. Use a Starter plan
or higher — the free instance spins down when idle and cannot keep a
disk, which means rooms would reset: fine for a one-night test, wrong
for real testers.

## If something's wrong

- **Game loads but rooms/operators vanished after a redeploy:**
  `DATA_DIR` isn't on the attached volume, or the volume's mount path
  doesn't match the variable. Fix those two to match exactly.
- **Host says the build failed:** make sure the *whole folder* was
  uploaded, including `shim-sdk/`, `shim-privileged/`, `drizzle/`, and
  `bun.lock`.
- **`/stats` loads but every password submit fails:** the stats page
  depends on the support files agreeing with each other — re-upload
  `server.ts`, `lib/`, `shim-sdk/`, `shim-privileged/`, and `game/` as
  ONE set from the same package (a folder-by-folder upload that mixes
  versions is the known cause), then check the host's deploy logs for
  the boot line `[stats] owner stats enabled — privileged dispatch
  verified at boot.` If instead the logs show `owner stats self-check
  FAILED`, the error printed there is the real cause.
- **A tester "lost" their operator:** their session lives in their
  browser — a cleared cache or a different browser means rejoining the
  room as a new operator. The room itself is still on the server.
