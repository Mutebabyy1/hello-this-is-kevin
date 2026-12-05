DROP TABLE IF EXISTS entries;
--> statement-breakpoint
CREATE TABLE rooms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  host_player_id INTEGER,
  phase TEXT NOT NULL DEFAULT 'lobby',
  pace REAL NOT NULL DEFAULT 1,
  season_length INTEGER NOT NULL DEFAULT 7,
  world TEXT NOT NULL,
  event_seq INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE players (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id INTEGER NOT NULL,
  token TEXT NOT NULL UNIQUE,
  is_host INTEGER NOT NULL DEFAULT 0,
  removed INTEGER NOT NULL DEFAULT 0,
  state TEXT NOT NULL,
  last_seen_seq INTEGER NOT NULL DEFAULT 0,
  last_seen_at INTEGER NOT NULL DEFAULT 0,
  joined_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id INTEGER NOT NULL,
  seq INTEGER NOT NULL,
  kind TEXT NOT NULL,
  actor_id INTEGER,
  text TEXT NOT NULL,
  data TEXT NOT NULL DEFAULT '{}',
  game_label TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id INTEGER NOT NULL,
  seq INTEGER NOT NULL,
  thread TEXT NOT NULL,
  sender_id INTEGER,
  sender_name TEXT NOT NULL,
  body TEXT NOT NULL,
  reactions TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX idx_events_room_seq ON events (room_id, seq);
--> statement-breakpoint
CREATE INDEX idx_messages_room_seq ON messages (room_id, seq);
--> statement-breakpoint
CREATE INDEX idx_players_room ON players (room_id);
