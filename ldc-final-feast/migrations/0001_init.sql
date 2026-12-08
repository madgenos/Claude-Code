-- One row per guest device (voter_id is a random UUID kept in the guest's browser).
CREATE TABLE IF NOT EXISTS manifests (
  voter_id   TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  attend     TEXT NOT NULL CHECK (attend IN ('yes','maybe','no')),
  dates      TEXT NOT NULL DEFAULT '[]',            -- JSON array of '14','15','16'
  karaoke    TEXT CHECK (karaoke IN ('no','yes','acap','food') OR karaoke IS NULL OR karaoke = ''),
  dest       TEXT CHECK (dest IN ('copa','tori','hotpot') OR dest IS NULL OR dest = ''),
  diet       TEXT,
  notes      TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Fixed-window request counters for light abuse protection (keys are hashed IPs).
CREATE TABLE IF NOT EXISTS rate_limits (
  key        TEXT PRIMARY KEY,
  count      INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS rate_limits_expires ON rate_limits (expires_at);
