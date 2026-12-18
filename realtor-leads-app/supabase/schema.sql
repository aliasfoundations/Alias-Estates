-- ALIAS Estates Client CRM, Admin CRM & Strategy Boards — Supabase PostgreSQL Schema
-- Run this once in your Supabase Dashboard -> SQL Editor.

-- 1. Realtors / Clients & Admins
CREATE TABLE IF NOT EXISTS realtors (
  id                  TEXT PRIMARY KEY,
  email               TEXT UNIQUE NOT NULL,
  password_hash       TEXT NOT NULL,
  full_name           TEXT NOT NULL,
  phone               TEXT,
  contact_email       TEXT,
  brokerage           TEXT,
  city_market         TEXT,
  instagram_handle    TEXT,
  facebook_url        TEXT,
  website_url         TEXT,
  avatar_url          TEXT,
  role                TEXT NOT NULL DEFAULT 'REALTOR',
  webhook_key         TEXT UNIQUE NOT NULL,
  notify_hot_email    INTEGER NOT NULL DEFAULT 1,
  notify_hot_sms      INTEGER NOT NULL DEFAULT 0,
  is_active           INTEGER NOT NULL DEFAULT 1,
  created_at          TEXT NOT NULL DEFAULT (NOW()::TEXT),
  updated_at          TEXT NOT NULL DEFAULT (NOW()::TEXT)
);

-- 2. Content Calendar Posts
CREATE TABLE IF NOT EXISTS crm_calendar_posts (
  id                  TEXT PRIMARY KEY,
  client_id           TEXT NOT NULL REFERENCES realtors(id) ON DELETE CASCADE,
  day                 INTEGER NOT NULL,
  month_label         TEXT NOT NULL DEFAULT 'October 2026',
  title               TEXT NOT NULL,
  type                TEXT NOT NULL DEFAULT 'Reel',
  platform            TEXT NOT NULL DEFAULT 'Instagram',
  status              TEXT NOT NULL DEFAULT 'Scheduled',
  image               TEXT,
  caption             TEXT,
  created_at          TEXT NOT NULL DEFAULT (NOW()::TEXT),
  updated_at          TEXT NOT NULL DEFAULT (NOW()::TEXT)
);

-- 3. Content For You Items
CREATE TABLE IF NOT EXISTS crm_content_items (
  id                  TEXT PRIMARY KEY,
  client_id           TEXT NOT NULL REFERENCES realtors(id) ON DELETE CASCADE,
  format              TEXT NOT NULL DEFAULT 'Reel',
  title               TEXT NOT NULL,
  hook                TEXT,
  caption             TEXT,
  duration            TEXT,
  target_date         TEXT,
  status              TEXT NOT NULL DEFAULT 'Ready to Post',
  created_at          TEXT NOT NULL DEFAULT (NOW()::TEXT),
  updated_at          TEXT NOT NULL DEFAULT (NOW()::TEXT)
);

-- 4. Client Documents (Proposal, Contract, Invoice)
CREATE TABLE IF NOT EXISTS crm_documents (
  id                  TEXT PRIMARY KEY,
  client_id           TEXT NOT NULL REFERENCES realtors(id) ON DELETE CASCADE,
  doc_type            TEXT NOT NULL,
  title               TEXT NOT NULL,
  status              TEXT NOT NULL DEFAULT 'Pending',
  amount              TEXT,
  due_date            TEXT,
  summary             TEXT,
  details_json        TEXT,
  updated_at          TEXT NOT NULL DEFAULT (NOW()::TEXT),
  UNIQUE(client_id, doc_type)
);

-- 5. 2-Way Message Inbox
CREATE TABLE IF NOT EXISTS crm_messages (
  id                  TEXT PRIMARY KEY,
  client_id           TEXT NOT NULL REFERENCES realtors(id) ON DELETE CASCADE,
  sender_role         TEXT NOT NULL,
  sender_name         TEXT NOT NULL,
  body                TEXT NOT NULL,
  is_read             INTEGER NOT NULL DEFAULT 0,
  created_at          TEXT NOT NULL DEFAULT (NOW()::TEXT)
);

-- 6. Admin Strategy Boards (Miro-style Whiteboards)
CREATE TABLE IF NOT EXISTS crm_boards (
  id                  TEXT PRIMARY KEY,
  title               TEXT NOT NULL,
  strokes_json        TEXT NOT NULL DEFAULT '[]',
  items_json          TEXT NOT NULL DEFAULT '[]',
  is_editable         INTEGER NOT NULL DEFAULT 1,
  created_at          TEXT NOT NULL DEFAULT (NOW()::TEXT),
  updated_at          TEXT NOT NULL DEFAULT (NOW()::TEXT)
);

-- 7. Password Reset Tokens
CREATE TABLE IF NOT EXISTS password_resets (
  id                  TEXT PRIMARY KEY,
  realtor_id          TEXT NOT NULL REFERENCES realtors(id) ON DELETE CASCADE,
  token_hash          TEXT NOT NULL,
  expires_at          TIMESTAMPTZ NOT NULL,
  used_at             TEXT
);

-- Grant full access to Supabase service_role / Secret API key
GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
