# Hello, This Is Kevin — standalone deploy package

The complete game (the unified multiplayer edition: 112 personas, 3,136
dialogue lines, 4-player shared-world rooms, the emotions engine, the
bigot personas, the KEVIN1 save bridge — everything the Muse build
runs), exported from Muse as a self-contained package for a generic
host: built client, the game's own unmodified server code, and a small
standalone host (SQLite persistence, `PORT`/`0.0.0.0`, environment-only
config). **No API keys, no accounts system, no external services** — the
game's free-text judging is a deterministic rules engine, so the full
game runs with zero credentials. One optional owner feature: set
`STATS_PASSWORD` (a password you pick) and a private player counter
appears at `/stats` — counts only, linked from nowhere in the game;
leave it unset and the page does not exist.

**To deploy, follow [DEPLOY.md](./DEPLOY.md)** — the exact sequence:
GitHub repo → push → Railway → env vars → public domain → smoke test.
Two games on one GitHub account and one Railway account is fine: this
game and Consequences are simply two repos and two services; neither
knows or cares about the other.

Quick local run (Bun): `bun install && bun run server.ts` →
http://localhost:3000
