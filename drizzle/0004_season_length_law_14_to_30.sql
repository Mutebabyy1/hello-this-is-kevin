CREATE TABLE rooms_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  host_player_id INTEGER,
  phase TEXT NOT NULL DEFAULT 'lobby',
  pace REAL NOT NULL DEFAULT 1,
  season_length INTEGER NOT NULL DEFAULT 14,
  world TEXT NOT NULL,
  event_seq INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
INSERT INTO rooms_new (id, code, host_player_id, phase, pace, season_length, world, event_seq, created_at)
SELECT id, code, host_player_id, phase, pace,
  CASE WHEN season_length < 14 THEN 14 WHEN season_length > 30 THEN 30 ELSE season_length END,
  world, event_seq, created_at FROM rooms;
--> statement-breakpoint
DROP TABLE rooms;
--> statement-breakpoint
ALTER TABLE rooms_new RENAME TO rooms;
