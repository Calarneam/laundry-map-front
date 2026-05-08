-- Users
CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username    TEXT NOT NULL UNIQUE,
  email       TEXT NOT NULL UNIQUE,
  password    TEXT NOT NULL,
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tracks (catalogue local caché)
CREATE TABLE IF NOT EXISTS tracks (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  yt_id        TEXT NOT NULL UNIQUE,
  title        TEXT NOT NULL,
  artist       TEXT NOT NULL,
  album        TEXT,
  genre        TEXT,
  duration_ms  INTEGER NOT NULL,
  cover_url    TEXT,
  cached_path  TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Playlists
CREATE TABLE IF NOT EXISTS playlists (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  cover_url   TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Playlist tracks (ordered)
CREATE TABLE IF NOT EXISTS playlist_tracks (
  playlist_id  UUID NOT NULL REFERENCES playlists(id) ON DELETE CASCADE,
  track_id     UUID NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
  position     INTEGER NOT NULL,
  added_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (playlist_id, track_id)
);

-- Library (liked tracks)
CREATE TABLE IF NOT EXISTS library (
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  track_id    UUID NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
  added_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, track_id)
);

-- Play events (analytics)
CREATE TABLE IF NOT EXISTS play_events (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  track_id              UUID NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
  started_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  duration_listened_ms  INTEGER NOT NULL DEFAULT 0,
  track_duration_ms     INTEGER NOT NULL,
  skipped               BOOLEAN NOT NULL DEFAULT false,
  skip_at_ms            INTEGER,
  source                TEXT NOT NULL,
  device                TEXT NOT NULL
) PARTITION BY RANGE (started_at);

-- Partitions par année (ajouter chaque année)
CREATE TABLE IF NOT EXISTS play_events_2025
  PARTITION OF play_events
  FOR VALUES FROM ('2025-01-01') TO ('2026-01-01');

CREATE TABLE IF NOT EXISTS play_events_2026
  PARTITION OF play_events
  FOR VALUES FROM ('2026-01-01') TO ('2027-01-01');

-- Refresh tokens
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token       TEXT NOT NULL UNIQUE,
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_play_events_user_started ON play_events (user_id, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_play_events_track ON play_events (track_id);
CREATE INDEX IF NOT EXISTS idx_playlist_tracks_playlist ON playlist_tracks (playlist_id, position);
CREATE INDEX IF NOT EXISTS idx_library_user ON library (user_id, added_at DESC);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token ON refresh_tokens (token);
