-- Simple schema for Screen Play app

-- Drop old tables if they exist (optional; safe for first run)
DROP TABLE IF EXISTS video_assignments CASCADE;
DROP TABLE IF EXISTS screens CASCADE;

-- Screens table
CREATE TABLE screens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'offline', -- 'online' | 'offline'
  last_seen TIMESTAMPTZ DEFAULT now(),
  is_live BOOLEAN DEFAULT false,
  live_url TEXT,
  video_url TEXT
);

-- Indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_screens_status ON screens(status);
CREATE INDEX IF NOT EXISTS idx_screens_last_seen ON screens(last_seen);

-- Video assignments history (simple tracking; stores YouTube ID or URL)
CREATE TABLE video_assignments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  video_id TEXT NOT NULL,            -- could be YouTube ID or URL
  screen_id UUID NOT NULL REFERENCES screens(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ DEFAULT now(),
  assigned_by TEXT                   -- store user id/email/name as text for simplicity
);

CREATE INDEX IF NOT EXISTS idx_video_assignments_screen_id ON video_assignments(screen_id);