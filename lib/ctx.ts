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
import { privilegedHandlers } from "../game/privileged";

const DATA_DIR = process.env.DATA_DIR || "./data";
mkdirSync(DATA_DIR, { recursive: true });
const DB_PATH = join(DATA_DIR, "kevin.db");

const sqlite = new Database(DB_PATH, { create: true });
sqlite.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
sqlite.exec("PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 5000;");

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

const rawDb = drizzle(sqlite, { schema });
// The game code calls db.batch([...]) — a D1-shaped API the Muse host
// provides and drizzle's bun-sqlite driver does not. Provide it here as one
// synchronous transaction, so a multi-statement save still lands whole.
const runBatch = sqlite.transaction((stmts: any[]) => stmts.map((st) => st.run()));
const db: any = new Proxy(rawDb, {
  get(target: any, prop: string | symbol) {
    if (prop === "batch") return async (stmts: any[]) => runBatch(stmts);
    const v = target[prop];
    return typeof v === "function" ? v.bind(target) : v;
  },
});

// ---------------------------------------------------------------------

export function makeCtx() {
  return {
    // game/actions.ts calls ctx.db<typeof schema>() — a generic call in
    // TypeScript; at runtime it is just ctx.db().
    db: () => db,
    // In Muse this busts the client's query cache. Standalone clients
    // refetch on their own after each action, so this is a no-op.
    invalidateQueries: () => {},
    // In Muse the privileged handlers in game/privileged.ts run
    // out-of-process on the host. Standalone there is no separate host,
    // so dispatch straight to them in-process: same handlers, same
    // environment, same answers (this is where STATS_PASSWORD is read).
    //
    // The dispatch is deliberately shape-tolerant. The handler registry
    // has existed in more than one shape across package versions
    // (an `entries` list of {contract, handler}, a `byName` record, a
    // plain name->handler record), and the contract descriptor has been
    // both an object carrying `name` and a bare name string. Matching by
    // NAME across all of those shapes means one stale support file in a
    // partial re-upload degrades to a clear boot-log diagnosis (see the
    // startup self-check in server.ts) instead of a request-time 500.
    executePrivileged: async (contract: { name: string } | string, args: unknown) => {
      const wanted = typeof contract === "string" ? contract : contract?.name;
      const reg = privilegedHandlers as unknown as {
        entries?: { contract?: { name?: string } | string; handler?: unknown }[];
        byName?: Record<string, unknown>;
      } & Record<string, unknown>;
      let handler: unknown;
      if (Array.isArray(reg.entries)) {
        const entry = reg.entries.find((e) => {
          const n = typeof e.contract === "string" ? e.contract : e.contract?.name;
          return n === wanted;
        });
        handler = entry?.handler;
      }
      if (typeof handler !== "function" && reg.byName) handler = reg.byName[wanted ?? ""];
      if (typeof handler !== "function" && wanted && typeof reg[wanted] === "function") {
        handler = reg[wanted];
      }
      if (typeof handler !== "function") {
        throw new Error(`privileged implementation not found: ${wanted ?? "(unnamed contract)"}`);
      }
      return (handler as (a: never) => unknown)(args as never);
    },
  };
}

export { DB_PATH };
