-- Run this SQL in Supabase SQL editor to create required tables

-- Enable uuid generation extension (if not enabled)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- admins table
CREATE TABLE IF NOT EXISTS admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- ads table
CREATE TABLE IF NOT EXISTS ads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  power numeric NULL,
  realm text NULL,
  price numeric NULL,
  commission text NULL,
  category text NULL,
  treasures jsonb NULL,
  heroes_11k int NULL,
  mythic_pieces int NULL,
  baron_jewels int NULL,
  p2p_heroes int NULL,
  army_jewels int NULL,
  guild_info jsonb NULL,
  frame_event text NULL,
  vinculations text[] NULL,
  images text[] NULL,
  created_by uuid NULL REFERENCES admins(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);
