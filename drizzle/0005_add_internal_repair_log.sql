CREATE TABLE repair_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id INTEGER,
  player_id INTEGER,
  scope TEXT NOT NULL,
  path TEXT NOT NULL,
  code TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX idx_repair_log_room_created ON repair_log (room_id, created_at);
