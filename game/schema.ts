import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

// One row per room. `world` is a versioned JSON document holding the shared
// world simulation (clock, markets, corporations, federal pressure, persona
// pool, floor state). Per-player operator state lives in players.state as a
// JSON document. Chat and the ordered world-event log (news wire + catch-up)
// are real tables so every client reads a consistently ordered feed.
export const rooms = sqliteTable("rooms", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  code: text("code").notNull().unique(),
  hostPlayerId: integer("host_player_id"),
  phase: text("phase", { enum: ["lobby", "live", "paused", "ended"] })
    .notNull()
    .default("lobby"),
  pace: real("pace").notNull().default(1),
  seasonLength: integer("season_length").notNull().default(14),
  world: text("world").notNull(),
  eventSeq: integer("event_seq").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const players = sqliteTable("players", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  roomId: integer("room_id").notNull(),
  token: text("token").notNull().unique(),
  isHost: integer("is_host").notNull().default(0),
  removed: integer("removed").notNull().default(0),
  state: text("state").notNull(),
  lastSeenSeq: integer("last_seen_seq").notNull().default(0),
  lastSeenAt: integer("last_seen_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  joinedAt: integer("joined_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const events = sqliteTable("events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  roomId: integer("room_id").notNull(),
  seq: integer("seq").notNull(),
  kind: text("kind").notNull(),
  actorId: integer("actor_id"),
  text: text("text").notNull(),
  data: text("data").notNull().default("{}"),
  gameLabel: text("game_label").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const messages = sqliteTable("messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  roomId: integer("room_id").notNull(),
  seq: integer("seq").notNull(),
  thread: text("thread").notNull(),
  senderId: integer("sender_id"),
  senderName: text("sender_name").notNull(),
  body: text("body").notNull(),
  reactions: text("reactions").notNull().default("{}"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Internal diagnostics only. Rows record that a provably invalid stored
// value was normalized (scope/path/code, never the value itself); no action
// exposes this table to players.
export const repairLog = sqliteTable("repair_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  roomId: integer("room_id"),
  playerId: integer("player_id"),
  scope: text("scope").notNull(),
  path: text("path").notNull(),
  code: text("code").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One-redemption lineage registry (SP adaptation): an SP import code or a
// first-timer bonus identity can be claimed exactly once, ever, server-wide.
// SP keyed this per device; a server has no device identity, so imports key
// on the code's hash and bonuses key on the operator identity hash.
export const lineage = sqliteTable("lineage", {
  key: text("key").primaryKey(),
  claimedAt: integer("claimed_at").notNull(),
});
