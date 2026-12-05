// The standalone ctx: everything the game's actions expect from their host.
//
// In Muse, ctx.db is a platform-managed SQLite database. Here:
//
//   - ctx.db is Drizzle over a local SQLite file (bun:sqlite), using the
//     game's own schema (game/schema.ts) and its own migration files
//     (drizzle/*.sql). Same tables, same data model, no feature changes.
//     The file lives at $DATA_DIR/kevin.db (default ./data) — put
//     DATA_DIR on a persistent disk/volume or every room, operator, chat
//     and news wire resets when the host recycles the container.
//
//   - The game uses NO model inference, NO blob storage and NO external
//     APIs (its free-text judging is a deterministic rules engine), so
//     this ctx is deliberately all there is: a database and a no-op
//     cache invalidation. The game needs zero API keys to run in full.

import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import * as schema from "../game/schema";

const DATA_DIR = process.env.DATA_DIR || "./data";
mkdirSync(DATA_DIR, { recursive: true });
const DB_PATH = join(DATA_DIR, "kevin.db");

const sqlite = new Database(DB_PATH, { create: true });
sqlite.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");

// Apply the game's own migrations, in order. Each statement is run on its
// own and "already applied" errors (existing table / duplicate column)
// are ignored, so booting against an existing database is a no-op.
{
  const dir = join(import.meta.dir, "..", "drizzle");
  const files = existsSync(dir)
    ? readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()
    : [];
  for (const file of files) {
    const sql = readFileSync(join(dir, file), "utf8");
    for (const stmt of sql.split("--> statement-breakpoint")) {
      const s = stmt.trim();
      if (!s) continue;
      try {
        sqlite.exec(s);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        if (/already exists|duplicate column/i.test(msg)) {
          continue;
        }
        throw e;
      }
    }
  }
}

const db = drizzle(sqlite, { schema });

// ---------------------------------------------------------------------

export function makeCtx() {
  return {
    // game/actions.ts calls ctx.db<typeof schema>() — a generic call in
    // TypeScript; at runtime it is just ctx.db().
    db: () => db,
    // In Muse this busts the client's query cache. Standalone clients
    // refetch on their own after each action, so this is a no-op.
    invalidateQueries: () => {},
  };
}

export { DB_PATH };
